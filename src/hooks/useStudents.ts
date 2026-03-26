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
  admission_number?: string;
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

      const [profilesRes, enrollmentsRes, attendanceRes, admissionsRes] = await Promise.all([
        supabase.from('profiles').select('*').in('id', studentUserIds),
        supabase.from('course_enrollments').select('user_id').in('user_id', studentUserIds),
        supabase.from('attendance_records').select('student_id, status').in('student_id', studentUserIds),
        supabase.from('student_admissions').select('user_id, grade, section, admission_number, status').in('user_id', studentUserIds),
      ]);

      if (profilesRes.error) throw profilesRes.error;

      const enrichedStudents: Student[] = (profilesRes.data || []).map(profile => {
        const studentEnrollments = enrollmentsRes.data?.filter(e => e.user_id === profile.id) || [];
        const studentAttendance = attendanceRes.data?.filter(a => a.student_id === profile.id) || [];
        const presentCount = studentAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
        const attendanceRate = studentAttendance.length > 0
          ? Math.round((presentCount / studentAttendance.length) * 100)
          : 0;
        const admission = admissionsRes.data?.find(a => a.user_id === profile.id);

        return {
          id: profile.id,
          user_id: profile.id,
          full_name: profile.full_name || 'Unknown',
          email: profile.email,
          avatar_url: profile.avatar_url,
          grade: admission?.grade || undefined,
          section: admission?.section || undefined,
          admission_number: admission?.admission_number || undefined,
          status: (admission?.status === 'inactive' ? 'inactive' : 'active') as 'active' | 'inactive',
          attendance_rate: attendanceRate,
          enrollments_count: studentEnrollments.length,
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

  useEffect(() => {
    fetchStudents();

    const channel = supabase
      .channel('students-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => fetchStudents())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_roles' }, () => fetchStudents())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'student_admissions' }, () => fetchStudents())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return { students, loading, refetch: fetchStudents };
}
