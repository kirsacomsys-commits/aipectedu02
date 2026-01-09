import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface DashboardStats {
  totalStudents: number;
  todayAttendance: number;
  attendanceRate: number;
  activeCourses: number;
  totalEnrollments: number;
  upcomingEvents: number;
}

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    todayAttendance: 0,
    attendanceRate: 0,
    activeCourses: 0,
    totalEnrollments: 0,
    upcomingEvents: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Fetch total students (profiles with student role)
      const { count: studentCount } = await supabase
        .from('user_roles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      // Fetch today's attendance
      const today = new Date().toISOString().split('T')[0];
      const { data: todayAttendance } = await supabase
        .from('attendance_records')
        .select('status')
        .gte('created_at', today);

      const presentCount = todayAttendance?.filter(a => a.status === 'present' || a.status === 'late').length || 0;
      const totalAttendance = todayAttendance?.length || 0;
      const attendanceRate = totalAttendance > 0 ? (presentCount / totalAttendance) * 100 : 0;

      // Fetch active courses
      const { count: courseCount } = await supabase
        .from('courses')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true);

      // Fetch total enrollments
      const { count: enrollmentCount } = await supabase
        .from('course_enrollments')
        .select('*', { count: 'exact', head: true });

      // Fetch upcoming events
      const { count: eventCount } = await supabase
        .from('events')
        .select('*', { count: 'exact', head: true })
        .eq('is_published', true)
        .gte('date', today);

      setStats({
        totalStudents: studentCount || 0,
        todayAttendance: presentCount,
        attendanceRate: Math.round(attendanceRate * 10) / 10,
        activeCourses: courseCount || 0,
        totalEnrollments: enrollmentCount || 0,
        upcomingEvents: eventCount || 0
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Real-time subscription
  useEffect(() => {
    fetchStats();

    const channels = [
      supabase
        .channel('stats-profiles')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, fetchStats)
        .subscribe(),
      supabase
        .channel('stats-attendance')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance_records' }, fetchStats)
        .subscribe(),
      supabase
        .channel('stats-courses')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, fetchStats)
        .subscribe(),
      supabase
        .channel('stats-enrollments')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'course_enrollments' }, fetchStats)
        .subscribe(),
      supabase
        .channel('stats-events')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, fetchStats)
        .subscribe()
    ];

    return () => {
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [user]);

  return { stats, loading, refetch: fetchStats };
}
