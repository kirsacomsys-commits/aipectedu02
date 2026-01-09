import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Student {
  id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  grade?: string;
  section?: string;
  status: 'active' | 'inactive';
  attendance_rate?: number;
  enrollments_count?: number;
}

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchStudents = async () => {
    try {
      setLoading(true);

      // Get all student user IDs
      const { data: studentRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'student');

      if (rolesError) throw rolesError;

      const studentUserIds = studentRoles?.map(r => r.user_id) || [];

      if (studentUserIds.length === 0) {
        setStudents([]);
        return;
      }

      // Get profiles for students
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .in('id', studentUserIds);

      if (profilesError) throw profilesError;

      // Get enrollment counts
      const { data: enrollments } = await supabase
        .from('course_enrollments')
        .select('user_id')
        .in('user_id', studentUserIds);

      // Get attendance data (using student_id column)
      const { data: attendance } = await supabase
        .from('attendance_records')
        .select('student_id, status')
        .in('student_id', studentUserIds);

      // Calculate stats for each student
      const enrichedStudents: Student[] = (profiles || []).map(profile => {
        const studentEnrollments = enrollments?.filter(e => e.user_id === profile.id) || [];
        const studentAttendance = attendance?.filter(a => a.student_id === profile.id) || [];
        const presentCount = studentAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
        const attendanceRate = studentAttendance.length > 0 
          ? Math.round((presentCount / studentAttendance.length) * 100) 
          : 0;

        return {
          id: profile.id,
          user_id: profile.id,
          full_name: profile.full_name || 'Unknown',
          email: profile.email,
          avatar_url: profile.avatar_url,
          status: 'active' as const,
          attendance_rate: attendanceRate,
          enrollments_count: studentEnrollments.length
        };
      });

      setStudents(enrichedStudents);
    } catch (error: any) {
      console.error('Error fetching students:', error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Real-time subscription
  useEffect(() => {
    fetchStudents();

    const channel = supabase
      .channel('students-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => fetchStudents()
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'user_roles' },
        () => fetchStudents()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return { students, loading, refetch: fetchStudents };
}
