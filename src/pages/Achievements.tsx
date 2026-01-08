import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Award, Trophy, Target, Calendar, TrendingUp, Loader2, Star } from 'lucide-react';
import { format } from 'date-fns';

interface AchievementBadge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
  requirement_type: string;
  requirement_value: number;
}

interface UserBadge {
  id: string;
  badge_id: string;
  earned_at: string;
  achievement_badges: AchievementBadge;
}

interface BadgeProgress {
  badge: AchievementBadge;
  currentValue: number;
  percentage: number;
}

interface UserStats {
  completedCourses: number;
  completedLessons: number;
  completedQuizzes: number;
  perfectQuizzes: number;
  avgQuizScore: number;
  avgAssignmentScore: number;
}

export default function Achievements() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [earnedBadges, setEarnedBadges] = useState<UserBadge[]>([]);
  const [allBadges, setAllBadges] = useState<AchievementBadge[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [badgeProgress, setBadgeProgress] = useState<BadgeProgress[]>([]);

  useEffect(() => {
    if (user) {
      fetchAchievementsData();
    }
  }, [user]);

  const fetchAchievementsData = async () => {
    if (!user) return;

    try {
      // Fetch all data in parallel
      const [
        { data: userBadgesData },
        { data: allBadgesData },
        { data: enrollments },
        { data: lessonProgress },
        { data: quizAttempts },
        { data: submissions }
      ] = await Promise.all([
        supabase
          .from('user_badges')
          .select('*, achievement_badges(*)')
          .eq('user_id', user.id)
          .order('earned_at', { ascending: false }),
        supabase.from('achievement_badges').select('*'),
        supabase.from('course_enrollments').select('*').eq('user_id', user.id),
        supabase.from('lesson_progress').select('*').eq('user_id', user.id).eq('completed', true),
        supabase.from('quiz_attempts').select('*').eq('user_id', user.id).eq('status', 'completed'),
        supabase.from('assignment_submissions').select('*, assignments(max_score)').eq('user_id', user.id).not('score', 'is', null)
      ]);

      setEarnedBadges(userBadgesData as UserBadge[] || []);
      setAllBadges(allBadgesData || []);

      // Calculate stats
      const completedCourses = (enrollments || []).filter(e => e.completed_at).length;
      const completedLessons = (lessonProgress || []).length;
      const completedQuizzes = (quizAttempts || []).length;
      const perfectQuizzes = (quizAttempts || []).filter(q => q.score === 100).length;

      const quizScores = (quizAttempts || []).map(q => q.score || 0);
      const avgQuizScore = quizScores.length > 0 ? quizScores.reduce((a, b) => a + b, 0) / quizScores.length : 0;

      const assignmentScores = (submissions || []).map(s => {
        const maxScore = (s.assignments as { max_score: number })?.max_score || 100;
        return ((s.score || 0) / maxScore) * 100;
      });
      const avgAssignmentScore = assignmentScores.length > 0 ? assignmentScores.reduce((a, b) => a + b, 0) / assignmentScores.length : 0;

      const stats: UserStats = {
        completedCourses,
        completedLessons,
        completedQuizzes,
        perfectQuizzes,
        avgQuizScore,
        avgAssignmentScore
      };
      setUserStats(stats);

      // Calculate progress toward unearned badges
      const earnedIds = new Set((userBadgesData || []).map((ub: UserBadge) => ub.badge_id));
      const progress: BadgeProgress[] = [];

      for (const badge of allBadgesData || []) {
        if (earnedIds.has(badge.id) || badge.requirement_type === 'manual') continue;

        let currentValue = 0;
        switch (badge.requirement_type) {
          case 'courses_completed':
            currentValue = completedCourses;
            break;
          case 'lessons_completed':
            currentValue = completedLessons;
            break;
          case 'quizzes_completed':
            currentValue = completedQuizzes;
            break;
          case 'perfect_quizzes':
            currentValue = perfectQuizzes;
            break;
          case 'quiz_avg_score':
            currentValue = avgQuizScore;
            break;
          case 'assignment_avg_score':
            currentValue = avgAssignmentScore;
            break;
        }

        const percentage = Math.min((currentValue / badge.requirement_value) * 100, 100);
        progress.push({ badge, currentValue, percentage });
      }

      // Sort by closest to completion
      progress.sort((a, b) => b.percentage - a.percentage);
      setBadgeProgress(progress);
    } catch (error) {
      console.error('Error fetching achievements:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRequirementLabel = (type: string) => {
    const labels: Record<string, string> = {
      courses_completed: 'Courses Completed',
      lessons_completed: 'Lessons Completed',
      quizzes_completed: 'Quizzes Completed',
      perfect_quizzes: 'Perfect Quiz Scores',
      quiz_avg_score: 'Quiz Average Score',
      assignment_avg_score: 'Assignment Average Score',
      manual: 'Manually Awarded'
    };
    return labels[type] || type;
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      completion: 'bg-green-500/10 text-green-700 border-green-500/20',
      excellence: 'bg-yellow-500/10 text-yellow-700 border-yellow-500/20',
      consistency: 'bg-blue-500/10 text-blue-700 border-blue-500/20',
      special: 'bg-purple-500/10 text-purple-700 border-purple-500/20',
      milestone: 'bg-orange-500/10 text-orange-700 border-orange-500/20'
    };
    return colors[category] || 'bg-muted text-muted-foreground';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Trophy className="h-8 w-8 text-yellow-500" />
          My Achievements
        </h1>
        <p className="text-muted-foreground mt-1">
          Track your progress and earn badges for your accomplishments
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{earnedBadges.length}</p>
                <p className="text-sm text-muted-foreground">Badges Earned</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Target className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{userStats?.completedCourses || 0}</p>
                <p className="text-sm text-muted-foreground">Courses Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Math.round(userStats?.avgQuizScore || 0)}%</p>
                <p className="text-sm text-muted-foreground">Quiz Average</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/10 rounded-lg">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{userStats?.perfectQuizzes || 0}</p>
                <p className="text-sm text-muted-foreground">Perfect Scores</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="earned" className="space-y-4">
        <TabsList>
          <TabsTrigger value="earned" className="flex items-center gap-2">
            <Trophy className="h-4 w-4" />
            Earned ({earnedBadges.length})
          </TabsTrigger>
          <TabsTrigger value="progress" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            In Progress ({badgeProgress.length})
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* Earned Badges */}
        <TabsContent value="earned">
          <Card>
            <CardHeader>
              <CardTitle>Earned Badges</CardTitle>
              <CardDescription>Badges you've earned through your achievements</CardDescription>
            </CardHeader>
            <CardContent>
              {earnedBadges.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No badges earned yet</p>
                  <p className="text-sm">Complete courses and quizzes to earn badges!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {earnedBadges.map((ub) => (
                    <div
                      key={ub.id}
                      className="p-4 border rounded-lg bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 border-yellow-200 dark:border-yellow-800"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-4xl">{ub.achievement_badges.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold">{ub.achievement_badges.name}</p>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {ub.achievement_badges.description}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge className={getCategoryColor(ub.achievement_badges.category)}>
                              {ub.achievement_badges.category}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(ub.earned_at), 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Progress */}
        <TabsContent value="progress">
          <Card>
            <CardHeader>
              <CardTitle>Badges In Progress</CardTitle>
              <CardDescription>Keep going to unlock these badges!</CardDescription>
            </CardHeader>
            <CardContent>
              {badgeProgress.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No badges to unlock</p>
                  <p className="text-sm">You've earned all available badges!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {badgeProgress.map((bp) => (
                    <div
                      key={bp.badge.id}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl opacity-50">{bp.badge.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <p className="font-semibold">{bp.badge.name}</p>
                            <span className="text-sm font-medium text-primary">
                              {Math.round(bp.percentage)}%
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {bp.badge.description}
                          </p>
                          <Progress value={bp.percentage} className="h-2 mb-2" />
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>{getRequirementLabel(bp.badge.requirement_type)}</span>
                            <span>
                              {Math.round(bp.currentValue)} / {bp.badge.requirement_value}
                              {bp.badge.requirement_type.includes('score') ? '%' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* History */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Achievement History</CardTitle>
              <CardDescription>Timeline of your accomplishments</CardDescription>
            </CardHeader>
            <CardContent>
              {earnedBadges.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No achievements yet</p>
                  <p className="text-sm">Your achievement history will appear here</p>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                  <div className="space-y-6">
                    {earnedBadges.map((ub) => (
                      <div key={ub.id} className="relative pl-10">
                        <div className="absolute left-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border-2 border-background">
                          <Award className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-muted/50 rounded-lg p-4">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="text-2xl">{ub.achievement_badges.icon}</span>
                            <div>
                              <p className="font-semibold">{ub.achievement_badges.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(ub.earned_at), 'MMMM d, yyyy \'at\' h:mm a')}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2">
                            {ub.achievement_badges.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
