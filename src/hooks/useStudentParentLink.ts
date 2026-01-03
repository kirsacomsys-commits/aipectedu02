import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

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

export function useStudentParentLink() {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [links, setLinks] = useState<StudentParentLink[]>([]);
  const [pendingRequests, setPendingRequests] = useState<StudentParentLink[]>([]);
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

  useEffect(() => {
    fetchLinks();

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
    loading,
    requestLink,
    respondToRequest,
    getLinkedStudents,
    refetch: fetchLinks,
  };
}
