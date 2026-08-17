import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AchievementBadge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  requirement_type: string;
  requirement_value: number;
}

export function useAchievements() {
  const { toast } = useToast();

  const checkAndAwardBadges = useCallback(async (userId: string) => {
    try {
      // Fetch all badges and user's current badges
      const [{ data: allBadges }, { data: userBadges }, { data: profile }] = await Promise.all([
        supabase.from('achievement_badges').select('*'),
        supabase.from('user_badges').select('badge_id').eq('user_id', userId),
        supabase.from('profiles').select('full_name, email').eq('user_id', userId).single()
      ]);

      if (!allBadges) return [];

      const earnedBadgeIds = new Set((userBadges || []).map(ub => ub.badge_id));
      const newBadges: AchievementBadge[] = [];

      // Fetch user stats
      const [
        { data: enrollments },
        { data: lessonProgress },
        { data: quizAttempts },
        { data: submissions }
      ] = await Promise.all([
        supabase.from('course_enrollments').select('*').eq('user_id', userId),
        supabase.from('lesson_progress').select('*').eq('user_id', userId).eq('completed', true),
        supabase.from('quiz_attempts').select('*').eq('user_id', userId).eq('status', 'completed'),
        supabase.from('assignment_submissions').select('*, assignments(max_score)').eq('user_id', userId).not('score', 'is', null)
      ]);

      const completedCourses = (enrollments || []).filter(e => e.completed_at).length;
      const completedLessons = (lessonProgress || []).length;
      const completedQuizzes = (quizAttempts || []).length;
      const perfectQuizzes = (quizAttempts || []).filter(q => q.score === 100).length;
      
      // Calculate average quiz score
      const quizScores = (quizAttempts || []).map(q => q.score || 0);
      const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b, 0) / quizScores.length : 0;

      // Calculate assignment average
      const assignmentScores = (submissions || []).map(s => {
        const maxScore = (s.assignments as { max_score: number })?.max_score || 100;
        return ((s.score || 0) / maxScore) * 100;
      });
      const avgAssignmentScore = assignmentScores.length > 0 ? assignmentScores.reduce((a, b) => a + b, 0) / assignmentScores.length : 0;

      // Check each badge requirement
      for (const badge of allBadges) {
        if (earnedBadgeIds.has(badge.id)) continue;

        let qualifies = false;

        switch (badge.requirement_type) {
          case 'courses_completed':
            qualifies = completedCourses >= badge.requirement_value;
            break;
          case 'lessons_completed':
            qualifies = completedLessons >= badge.requirement_value;
            break;
          case 'quizzes_completed':
            qualifies = completedQuizzes >= badge.requirement_value;
            break;
          case 'perfect_quizzes':
            qualifies = perfectQuizzes >= badge.requirement_value;
            break;
          case 'quiz_avg_score':
            qualifies = avgQuizScore >= badge.requirement_value;
            break;
          case 'assignment_avg_score':
            qualifies = avgAssignmentScore >= badge.requirement_value;
            break;
        }

        if (qualifies) {
          // Award the badge via a server-side verified function
          const { data: awarded, error } = await supabase.rpc('award_badge_if_earned', {
            p_badge_id: badge.id
          });

        if (!error && awarded) {
            newBadges.push(badge);
            
            // Show toast notification
            toast({
              title: `🏅 Badge Earned: ${badge.name}`,
              description: badge.description || 'Congratulations on your achievement!'
            });

            // Show browser push notification
            if ('serviceWorker' in navigator && Notification.permission === 'granted') {
              navigator.serviceWorker.ready.then(registration => {
                registration.showNotification(`🏅 Badge Earned: ${badge.name}`, {
                  body: badge.description || 'Congratulations on your achievement!',
                  icon: '/favicon.ico',
                  badge: '/favicon.ico',
                  data: { url: '/lms/leaderboard' }
                });
              });
            }
            try {
              await supabase.functions.invoke('send-notification', {
                body: {
                  type: 'badge_earned',
                  user_id: userId,
                  user_email: profile?.email,
                  data: {
                    student_name: profile?.full_name,
                    badge_name: badge.name,
                    badge_description: badge.description,
                    badge_icon: badge.icon
                  }
                }
              });
            } catch (emailError) {
              console.error('Failed to send badge notification email:', emailError);
            }
          }
        }
      }

      return newBadges;
    } catch (error) {
      console.error('Error checking achievements:', error);
      return [];
    }
  }, [toast]);

  const sendCourseCompletionNotification = useCallback(async (
    userId: string,
    courseTitle: string
  ) => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('user_id', userId)
        .single();

      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'course_completed',
          user_id: userId,
          user_email: profile?.email,
          data: {
            student_name: profile?.full_name,
            course_title: courseTitle,
            completion_date: new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })
          }
        }
      });
    } catch (error) {
      console.error('Failed to send course completion notification:', error);
    }
  }, []);

  const sendLeaderboardNotification = useCallback(async (
    userId: string,
    rank: number,
    score: number,
    previousRank?: number
  ) => {
    // Only notify for top 3 positions
    if (rank > 3) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email')
        .eq('user_id', userId)
        .single();

      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'leaderboard_top',
          user_id: userId,
          user_email: profile?.email,
          data: {
            student_name: profile?.full_name,
            rank,
            score,
            previous_rank: previousRank
          }
        }
      });
    } catch (error) {
      console.error('Failed to send leaderboard notification:', error);
    }
  }, []);

  return {
    checkAndAwardBadges,
    sendCourseCompletionNotification,
    sendLeaderboardNotification
  };
}
