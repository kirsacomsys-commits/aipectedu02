import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ChildEnrollment {
  id: string;
  course_id: string;
  progress_percentage: number;
  enrolled_at: string;
  completed_at: string | null;
  course: {
    id: string;
    title: string;
    description: string;
    category: string;
    difficulty_level: string;
    duration_hours: number;
  };
}

interface ChildSubmission {
  id: string;
  assignment_id: string;
  submitted_at: string;
  graded_at: string | null;
  score: number | null;
  feedback: string | null;
  assignment: {
    id: string;
    title: string;
    max_score: number;
    due_date: string;
    course: {
      title: string;
    };
  };
}

interface LessonProgress {
  id: string;
  lesson_id: string;
  completed: boolean;
  completed_at: string | null;
  lesson: {
    id: string;
    title: string;
    course_id: string;
  };
}

export function useParentPortalData() {
  const [enrollments, setEnrollments] = useState<ChildEnrollment[]>([]);
  const [submissions, setSubmissions] = useState<ChildSubmission[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchAllData();
      setupRealtimeSubscriptions();
    }
  }, [user]);

  const fetchAllData = async () => {
    if (!user) return;
    
    setLoading(true);
    await Promise.all([
      fetchEnrollments(),
      fetchSubmissions(),
      fetchLessonProgress()
    ]);
    setLoading(false);
  };

  const fetchEnrollments = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('course_enrollments')
      .select(`
        id,
        course_id,
        progress_percentage,
        enrolled_at,
        completed_at,
        courses:course_id (
          id,
          title,
          description,
          category,
          difficulty_level,
          duration_hours
        )
      `)
      .eq('user_id', user.id);

    if (!error && data) {
      const transformed = data.map(item => ({
        ...item,
        course: item.courses as any
      }));
      setEnrollments(transformed);
    }
  };

  const fetchSubmissions = async () => {
    if (!user) return;

    const { data: submissionsData, error } = await supabase
      .from('assignment_submissions')
      .select('*')
      .eq('user_id', user.id)
      .order('submitted_at', { ascending: false });

    if (error || !submissionsData) return;

    // Fetch assignment details separately
    const assignmentIds = [...new Set(submissionsData.map(s => s.assignment_id))];
    const { data: assignmentsData } = await supabase
      .from('assignments')
      .select(`
        id,
        title,
        max_score,
        due_date,
        course_id
      `)
      .in('id', assignmentIds);

    // Fetch course titles
    const courseIds = [...new Set((assignmentsData || []).map(a => a.course_id))];
    const { data: coursesData } = await supabase
      .from('courses')
      .select('id, title')
      .in('id', courseIds);

    const courseMap = Object.fromEntries((coursesData || []).map(c => [c.id, c.title]));
    const assignmentMap = Object.fromEntries(
      (assignmentsData || []).map(a => [a.id, { ...a, course: { title: courseMap[a.course_id] || '' } }])
    );

    const transformed: ChildSubmission[] = submissionsData.map(s => ({
      ...s,
      assignment: assignmentMap[s.assignment_id] || { id: '', title: '', max_score: 100, due_date: '', course: { title: '' } }
    }));

    setSubmissions(transformed);
  };

  const fetchLessonProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('lesson_progress')
      .select(`
        id,
        lesson_id,
        completed,
        completed_at,
        lessons:lesson_id (
          id,
          title,
          course_id
        )
      `)
      .eq('user_id', user.id);

    if (!error && data) {
      const transformed = data.map(item => ({
        ...item,
        lesson: item.lessons as any
      }));
      setLessonProgress(transformed);
    }
  };

  const setupRealtimeSubscriptions = () => {
    // Subscribe to enrollment changes
    const enrollmentChannel = supabase
      .channel('parent-enrollments')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'course_enrollments',
          filter: `user_id=eq.${user?.id}`
        },
        () => fetchEnrollments()
      )
      .subscribe();

    // Subscribe to submission changes (especially grades)
    const submissionChannel = supabase
      .channel('parent-submissions')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assignment_submissions',
          filter: `user_id=eq.${user?.id}`
        },
        () => fetchSubmissions()
      )
      .subscribe();

    // Subscribe to lesson progress changes
    const progressChannel = supabase
      .channel('parent-progress')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lesson_progress',
          filter: `user_id=eq.${user?.id}`
        },
        () => fetchLessonProgress()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(enrollmentChannel);
      supabase.removeChannel(submissionChannel);
      supabase.removeChannel(progressChannel);
    };
  };

  // Computed values
  const stats = {
    totalCourses: enrollments.length,
    completedCourses: enrollments.filter(e => e.completed_at).length,
    averageProgress: enrollments.length > 0 
      ? Math.round(enrollments.reduce((acc, e) => acc + (e.progress_percentage || 0), 0) / enrollments.length)
      : 0,
    totalSubmissions: submissions.length,
    gradedSubmissions: submissions.filter(s => s.score !== null).length,
    averageScore: submissions.filter(s => s.score !== null).length > 0
      ? Math.round(
          submissions.filter(s => s.score !== null).reduce((acc, s) => acc + (s.score || 0), 0) / 
          submissions.filter(s => s.score !== null).length
        )
      : 0,
    completedLessons: lessonProgress.filter(l => l.completed).length,
    totalLessons: lessonProgress.length
  };

  return {
    enrollments,
    submissions,
    lessonProgress,
    stats,
    loading,
    refetch: fetchAllData
  };
}
