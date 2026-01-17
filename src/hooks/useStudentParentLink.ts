import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useEmailNotifications } from '@/hooks/useEmailNotifications';

export interface StudentParentLink {
  id: string;
  parent_id: string;
  student_id: string;
  relationship: string;
  status: string;
  linked_at: string | null;
  created_at: string;
  parent_profile?: {
    full_name: string | null;
    email: string;
  };
  student_profile?: {
    full_name: string | null;
    email: string;
  };
}

export interface LinkCode {
  id: string;
  student_id: string;
  code: string;
  expires_at: string;
  used_at: string | null;
  used_by: string | null;
  created_at: string;
  max_uses: number | null;
  use_count: number;
  sent_to_email: string | null;
  used_by_profile?: {
    full_name: string | null;
    email: string;
  } | null;
}

// Generate a random 6-character alphanumeric code
function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing characters like 0, O, I, 1
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function useStudentParentLink() {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const { sendLinkCodeGenerated } = useEmailNotifications();
  const [links, setLinks] = useState<StudentParentLink[]>([]);
  const [pendingRequests, setPendingRequests] = useState<StudentParentLink[]>([]);
  const [activeLinkCode, setActiveLinkCode] = useState<LinkCode | null>(null);
  const [linkCodeHistory, setLinkCodeHistory] = useState<LinkCode[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLinks = async () => {
    if (!user) return;

    try {
      // Fetch links based on role
      let query = supabase.from('student_parent_links').select('*');

      if (userRole === 'parent') {
        query = query.eq('parent_id', user.id);
      } else if (userRole === 'student') {
        query = query.eq('student_id', user.id);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Fetch profile data for each link
      const linksWithProfiles = await Promise.all(
        (data || []).map(async (link) => {
          const [parentProfile, studentProfile] = await Promise.all([
            supabase
              .from('profiles')
              .select('full_name, email')
              .eq('user_id', link.parent_id)
              .single(),
            supabase
              .from('profiles')
              .select('full_name, email')
              .eq('user_id', link.student_id)
              .single(),
          ]);

          return {
            ...link,
            parent_profile: parentProfile.data,
            student_profile: studentProfile.data,
          };
        })
      );

      setLinks(linksWithProfiles.filter(l => l.status === 'approved'));
      setPendingRequests(linksWithProfiles.filter(l => l.status === 'pending'));
    } catch (error) {
      console.error('Error fetching links:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveLinkCode = async () => {
    if (!user || userRole !== 'student') return;

    try {
      const { data, error } = await supabase
        .from('student_link_codes')
        .select('*')
        .eq('student_id', user.id)
        .is('used_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      
      // Check if max uses has been reached
      if (data && data.max_uses !== null && data.use_count >= data.max_uses) {
        setActiveLinkCode(null);
      } else {
        setActiveLinkCode(data as LinkCode | null);
      }
    } catch (error) {
      console.error('Error fetching link code:', error);
    }
  };

  const fetchLinkCodeHistory = async () => {
    if (!user || userRole !== 'student') return;

    try {
      const { data, error } = await supabase
        .from('student_link_codes')
        .select('*')
        .eq('student_id', user.id)
        .not('used_at', 'is', null)
        .order('used_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Fetch profile data for each used code
      const codesWithProfiles = await Promise.all(
        (data || []).map(async (code) => {
          if (code.used_by) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name, email')
              .eq('user_id', code.used_by)
              .single();
            return { ...code, used_by_profile: profile };
          }
          return code;
        })
      );

      setLinkCodeHistory(codesWithProfiles as LinkCode[]);
    } catch (error) {
      console.error('Error fetching link code history:', error);
    }
  };

  const generateLinkCode = async (expirationHours: number = 24, maxUses: number | null = null, parentEmail?: string) => {
    if (!user || userRole !== 'student') {
      toast({
        title: 'Error',
        description: 'Only students can generate link codes',
        variant: 'destructive',
      });
      return { error: 'Unauthorized' };
    }

    try {
      const code = generateCode();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + expirationHours);

      const { data, error } = await supabase
        .from('student_link_codes')
        .insert({
          student_id: user.id,
          code,
          expires_at: expiresAt.toISOString(),
          max_uses: maxUses,
          use_count: 0,
          sent_to_email: parentEmail || null,
        })
        .select()
        .single();

      if (error) throw error;

      setActiveLinkCode(data as LinkCode);
      
      const expirationText = expirationHours === 1 
        ? '1 hour' 
        : expirationHours === 24 
          ? '24 hours' 
          : `${expirationHours / 24} days`;

      const usesText = maxUses ? ` It can be used ${maxUses} time${maxUses > 1 ? 's' : ''}.` : '';
      
      toast({
        title: 'Link Code Generated',
        description: `Your code is ${code}. Share it with your parent. It expires in ${expirationText}.${usesText}`,
      });

      // Send email notification to parent if email provided
      if (parentEmail) {
        // Get student's name from profile
        const { data: studentProfile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('user_id', user.id)
          .single();

        const studentName = studentProfile?.full_name || 'Your child';
        
        await sendLinkCodeGenerated({
          student_name: studentName,
          link_code: code,
          expires_at: expiresAt.toLocaleString(),
          max_uses: maxUses,
        }, undefined, parentEmail);

        toast({
          title: 'Email Sent',
          description: `Link code sent to ${parentEmail}`,
        });
      }

      return { data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return { error };
    }
  };

  const useLinkCode = async (code: string) => {
    if (!user || userRole !== 'parent') {
      toast({
        title: 'Error',
        description: 'Only parents can use link codes',
        variant: 'destructive',
      });
      return { error: 'Unauthorized' };
    }

    try {
      // Find the valid code
      const { data: linkCode, error: codeError } = await supabase
        .from('student_link_codes')
        .select('*')
        .eq('code', code.toUpperCase())
        .is('used_at', null)
        .gt('expires_at', new Date().toISOString())
        .single();

      if (codeError || !linkCode) {
        throw new Error('Invalid or expired link code');
      }

      // Check if max uses has been reached
      if (linkCode.max_uses !== null && linkCode.use_count >= linkCode.max_uses) {
        throw new Error('This link code has reached its maximum number of uses');
      }

      // Check if link already exists
      const { data: existingLink } = await supabase
        .from('student_parent_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('student_id', linkCode.student_id)
        .single();

      if (existingLink) {
        throw new Error('You are already linked or have a pending request with this student');
      }

      // Create the approved link directly (since student generated the code)
      const { error: linkError } = await supabase
        .from('student_parent_links')
        .insert({
          parent_id: user.id,
          student_id: linkCode.student_id,
          relationship: 'parent',
          status: 'approved',
          linked_at: new Date().toISOString(),
        });

      if (linkError) throw linkError;

      // Increment use count and potentially mark as fully used
      const newUseCount = (linkCode.use_count || 0) + 1;
      const isFullyUsed = linkCode.max_uses !== null && newUseCount >= linkCode.max_uses;

      await supabase
        .from('student_link_codes')
        .update({
          use_count: newUseCount,
          used_at: isFullyUsed ? new Date().toISOString() : null,
          used_by: isFullyUsed ? user.id : null,
        })
        .eq('id', linkCode.id);

      toast({
        title: 'Link Successful',
        description: 'You are now connected to your child\'s account',
      });

      fetchLinks();
      return { data: linkCode };
    } catch (error: any) {
      toast({
        title: 'Link Failed',
        description: error.message,
        variant: 'destructive',
      });
      return { error };
    }
  };

  const requestLink = async (studentEmail: string) => {
    if (!user || userRole !== 'parent') {
      toast({
        title: 'Error',
        description: 'Only parents can request links',
        variant: 'destructive',
      });
      return { error: 'Unauthorized' };
    }

    try {
      // Find student by email
      const { data: studentProfile, error: profileError } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('email', studentEmail)
        .single();

      if (profileError || !studentProfile) {
        throw new Error('Student not found with that email');
      }

      // Check if link already exists
      const { data: existingLink } = await supabase
        .from('student_parent_links')
        .select('id')
        .eq('parent_id', user.id)
        .eq('student_id', studentProfile.user_id)
        .single();

      if (existingLink) {
        throw new Error('A link request already exists for this student');
      }

      const { data, error } = await supabase
        .from('student_parent_links')
        .insert({
          parent_id: user.id,
          student_id: studentProfile.user_id,
          relationship: 'parent',
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Link Request Sent',
        description: 'The student will receive a notification to approve your request',
      });

      fetchLinks();
      return { data };
    } catch (error: any) {
      toast({
        title: 'Request Failed',
        description: error.message,
        variant: 'destructive',
      });
      return { error };
    }
  };

  const respondToRequest = async (linkId: string, approve: boolean) => {
    try {
      const { error } = await supabase
        .from('student_parent_links')
        .update({
          status: approve ? 'approved' : 'rejected',
          linked_at: approve ? new Date().toISOString() : null,
        })
        .eq('id', linkId);

      if (error) throw error;

      toast({
        title: approve ? 'Request Approved' : 'Request Rejected',
        description: approve
          ? 'The parent can now view your progress'
          : 'The link request has been rejected',
      });

      fetchLinks();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const getLinkedStudents = async () => {
    if (!user || userRole !== 'parent') return [];

    const { data } = await supabase
      .from('student_parent_links')
      .select('student_id')
      .eq('parent_id', user.id)
      .eq('status', 'approved');

    return data?.map(l => l.student_id) || [];
  };

  const revokeLinkCode = async () => {
    if (!activeLinkCode) return;

    try {
      await supabase
        .from('student_link_codes')
        .delete()
        .eq('id', activeLinkCode.id);

      setActiveLinkCode(null);
      toast({
        title: 'Code Revoked',
        description: 'The link code has been revoked',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const extendLinkCode = async (additionalHours: number) => {
    if (!activeLinkCode) return;

    try {
      const currentExpiry = new Date(activeLinkCode.expires_at);
      const newExpiry = new Date(currentExpiry.getTime() + additionalHours * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from('student_link_codes')
        .update({ expires_at: newExpiry.toISOString() })
        .eq('id', activeLinkCode.id)
        .select()
        .single();

      if (error) throw error;

      setActiveLinkCode(data as LinkCode);

      const extensionText = additionalHours === 1 
        ? '1 hour' 
        : additionalHours === 24 
          ? '24 hours' 
          : `${additionalHours / 24} days`;

      toast({
        title: 'Expiration Extended',
        description: `Code expiration extended by ${extensionText}`,
      });

      return { data };
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return { error };
    }
  };

  useEffect(() => {
    fetchLinks();
    fetchActiveLinkCode();
    fetchLinkCodeHistory();

    const channel = supabase
      .channel('parent-link-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'student_parent_links',
        },
        () => {
          fetchLinks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, userRole]);

  return {
    links,
    pendingRequests,
    linkCodeHistory,
    activeLinkCode,
    loading,
    requestLink,
    respondToRequest,
    getLinkedStudents,
    generateLinkCode,
    useLinkCode,
    revokeLinkCode,
    extendLinkCode,
    refetch: fetchLinks,
  };
}
