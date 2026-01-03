import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface AttendanceRecord {
  id: string;
  student_id: string;
  course_id: string | null;
  check_in_time: string;
  check_out_time: string | null;
  check_in_method: string;
  status: string;
  location: string | null;
  device_info: string | null;
  notes: string | null;
  created_at: string;
  profiles?: {
    full_name: string | null;
    email: string;
  };
  courses?: {
    title: string;
  };
}

export function useAttendance() {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    present: 0,
    late: 0,
    absent: 0,
    total: 0,
    rate: 0,
  });

  const fetchAttendanceRecords = async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('attendance_records')
        .select('*')
        .order('check_in_time', { ascending: false });

      // Students only see their own records
      if (userRole === 'student') {
        query = query.eq('student_id', user.id);
      }

      const { data, error } = await query.limit(100);

      if (error) throw error;

      // Fetch profile and course data separately
      const recordsWithData = await Promise.all(
        (data || []).map(async (record) => {
          const [profileResult, courseResult] = await Promise.all([
            supabase.from('profiles').select('full_name, email').eq('user_id', record.student_id).single(),
            record.course_id 
              ? supabase.from('courses').select('title').eq('id', record.course_id).single()
              : Promise.resolve({ data: null }),
          ]);

          return {
            ...record,
            profiles: profileResult.data,
            courses: courseResult.data,
          } as AttendanceRecord;
        })
      );

      setRecords(recordsWithData);

      // Calculate stats
      const todayRecords = recordsWithData.filter(r => {
        const checkInDate = new Date(r.check_in_time).toDateString();
        return checkInDate === new Date().toDateString();
      });

      const present = todayRecords.filter(r => r.status === 'present').length;
      const late = todayRecords.filter(r => r.status === 'late').length;
      const absent = todayRecords.filter(r => r.status === 'absent').length;
      const total = todayRecords.length;
      const rate = total > 0 ? ((present + late) / total) * 100 : 0;

      setStats({ present, late, absent, total, rate });
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkIn = async (method: 'qr_code' | 'biometric' | 'manual', courseId?: string) => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      
      // Determine status based on time (e.g., late if after 8:30 AM)
      let status = 'present';
      if (hour > 8 || (hour === 8 && minute > 30)) {
        status = 'late';
      }

      const { data, error } = await supabase
        .from('attendance_records')
        .insert({
          student_id: user.id,
          course_id: courseId || null,
          check_in_method: method,
          status,
          device_info: navigator.userAgent,
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: 'Checked In Successfully',
        description: `You've been marked as ${status} via ${method.replace('_', ' ')}`,
      });

      fetchAttendanceRecords();
      return { data };
    } catch (error: any) {
      toast({
        title: 'Check-in Failed',
        description: error.message,
        variant: 'destructive',
      });
      return { error };
    }
  };

  const checkOut = async (recordId: string) => {
    try {
      const { error } = await supabase
        .from('attendance_records')
        .update({ check_out_time: new Date().toISOString() })
        .eq('id', recordId);

      if (error) throw error;

      toast({
        title: 'Checked Out',
        description: 'Your checkout time has been recorded',
      });

      fetchAttendanceRecords();
    } catch (error: any) {
      toast({
        title: 'Checkout Failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  // Set up realtime subscription
  useEffect(() => {
    fetchAttendanceRecords();

    const channel = supabase
      .channel('attendance-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'attendance_records',
        },
        () => {
          fetchAttendanceRecords();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, userRole]);

  return {
    records,
    stats,
    loading,
    checkIn,
    checkOut,
    refetch: fetchAttendanceRecords,
  };
}
