import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Award, Trophy, Target, Calendar, TrendingUp, Loader2, Star, Share2, Users } from 'lucide-react';
import { format } from 'date-fns';
import { BadgeShareCard } from '@/components/achievements/BadgeShareCard';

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
  earnedCount: number;
}

interface UserStats {
  completedCourses: number;
  completedLessons: number;
  completedQuizzes: number;
  perfectQuizzes: number;
  avgQuizScore: number;
  avgAssignmentScore: number;
}

interface BadgeRarity {
  [badgeId: string]: {
    count: number;
    rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
    percentage: number;
  };
}

export default function Achievements() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [earnedBadges, setEarnedBadges] = useState<UserBadge[]>([]);
  const [allBadges, setAllBadges] = useState<AchievementBadge[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [badgeProgress, setBadgeProgress] = useState<BadgeProgress[]>([]);
  const [badgeRarity, setBadgeRarity] = useState<BadgeRarity>({});
  const [totalUsers, setTotalUsers] = useState(0);
  const [userName, setUserName] = useState('');
  
  // Share dialog state
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedBadgeForShare, setSelectedBadgeForShare] = useState<UserBadge | null>(null);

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
        { data: submissions },
        { data: allUserBadges },
        { count: userCount },
        { data: profile }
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
        supabase.from('assignment_submissions').select('*, assignments(max_score)').eq('user_id', user.id).not('score', 'is', null),
        supabase.from('user_badges').select('badge_id'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('full_name').eq('user_id', user.id).single()
      ]);

      setEarnedBadges(userBadgesData as UserBadge[] || []);
      setAllBadges(allBadgesData || []);
      setTotalUsers(userCount || 1);
      setUserName(profile?.full_name || 'Student');

      // Calculate badge rarity
      const badgeCounts: Record<string, number> = {};
      (allUserBadges || []).forEach(ub => {
        badgeCounts[ub.badge_id] = (badgeCounts[ub.badge_id] || 0) + 1;
      });

      const rarityMap: BadgeRarity = {};
      (allBadgesData || []).forEach(badge => {
        const count = badgeCounts[badge.id] || 0;
        const percentage = userCount ? (count / userCount) * 100 : 0;
        
        let rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
        if (percentage > 50) rarity = 'common';
        else if (percentage > 25) rarity = 'uncommon';
        else if (percentage > 10) rarity = 'rare';
        else if (percentage > 1) rarity = 'epic';
        else rarity = 'legendary';

        rarityMap[badge.id] = { count, rarity, percentage };
      });
      setBadgeRarity(rarityMap);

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
        const earnedCount = badgeCounts[badge.id] || 0;
        progress.push({ badge, currentValue, percentage, earnedCount });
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

  const getRarityStyles = (rarity: string) => {
    const styles: Record<string, { bg: string; text: string; border: string; glow: string }> = {
      common: { bg: 'bg-slate-100 dark:bg-slate-800', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-300 dark:border-slate-600', glow: '' },
      uncommon: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400', border: 'border-green-400', glow: '' },
      rare: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-400', glow: 'shadow-blue-200 dark:shadow-blue-900/50 shadow-md' },
      epic: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-400', glow: 'shadow-purple-300 dark:shadow-purple-800/50 shadow-lg' },
      legendary: { bg: 'bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-400', glow: 'shadow-amber-300 dark:shadow-amber-800/50 shadow-xl animate-pulse' }
    };
    return styles[rarity] || styles.common;
  };

  const getRarityLabel = (rarity: string) => {
    return rarity.charAt(0).toUpperCase() + rarity.slice(1);
  };

  const handleShareBadge = (userBadge: UserBadge) => {
    setSelectedBadgeForShare(userBadge);
    setShareDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider>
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
                    {earnedBadges.map((ub) => {
                      const rarity = badgeRarity[ub.badge_id];
                      const rarityStyle = rarity ? getRarityStyles(rarity.rarity) : getRarityStyles('common');
                      
                      return (
                        <div
                          key={ub.id}
                          className={`relative p-4 border-2 rounded-lg ${rarityStyle.bg} ${rarityStyle.border} ${rarityStyle.glow} transition-all hover:scale-[1.02]`}
                        >
                          {/* Rarity indicator */}
                          {rarity && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-medium ${rarityStyle.text} ${rarityStyle.bg} border ${rarityStyle.border}`}>
                                  {getRarityLabel(rarity.rarity)}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <div className="text-center">
                                  <p className="font-medium">{rarity.count} student{rarity.count !== 1 ? 's' : ''} earned this</p>
                                  <p className="text-xs text-muted-foreground">
                                    {rarity.percentage.toFixed(1)}% of all students
                                  </p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          )}
                          
                          <div className="flex items-start gap-3">
                            <span className="text-4xl">{ub.achievement_badges.icon}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold">{ub.achievement_badges.name}</p>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {ub.achievement_badges.description}
                              </p>
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <Badge className={getCategoryColor(ub.achievement_badges.category)}>
                                  {ub.achievement_badges.category}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(ub.earned_at), 'MMM d, yyyy')}
                                </span>
                              </div>
                              
                              {/* Rarity stats */}
                              {rarity && (
                                <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                  <Users className="h-3 w-3" />
                                  <span>{rarity.count} earned</span>
                                </div>
                              )}
                              
                              {/* Share button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="mt-2 h-8 px-2"
                                onClick={() => handleShareBadge(ub)}
                              >
                                <Share2 className="h-4 w-4 mr-1" />
                                Share
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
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
                    {badgeProgress.map((bp) => {
                      const rarity = badgeRarity[bp.badge.id];
                      const rarityStyle = rarity ? getRarityStyles(rarity.rarity) : getRarityStyles('common');
                      
                      return (
                        <div
                          key={bp.badge.id}
                          className="p-4 border rounded-lg"
                        >
                          <div className="flex items-start gap-4">
                            <span className="text-3xl opacity-50">{bp.badge.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold">{bp.badge.name}</p>
                                  {rarity && (
                                    <Tooltip>
                                      <TooltipTrigger>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${rarityStyle.text} ${rarityStyle.bg} border ${rarityStyle.border}`}>
                                          {getRarityLabel(rarity.rarity)}
                                        </span>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>{bp.earnedCount} student{bp.earnedCount !== 1 ? 's' : ''} have this badge</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  )}
                                </div>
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
                      );
                    })}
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
                      {earnedBadges.map((ub) => {
                        const rarity = badgeRarity[ub.badge_id];
                        
                        return (
                          <div key={ub.id} className="relative pl-10">
                            <div className="absolute left-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center border-2 border-background">
                              <Award className="h-4 w-4 text-primary" />
                            </div>
                            <div className="bg-muted/50 rounded-lg p-4">
                              <div className="flex items-center justify-between gap-3 mb-1 flex-wrap">
                                <div className="flex items-center gap-3">
                                  <span className="text-2xl">{ub.achievement_badges.icon}</span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="font-semibold">{ub.achievement_badges.name}</p>
                                      {rarity && (
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRarityStyles(rarity.rarity).text}`}>
                                          {getRarityLabel(rarity.rarity)}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                      {format(new Date(ub.earned_at), 'MMMM d, yyyy \'at\' h:mm a')}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleShareBadge(ub)}
                                >
                                  <Share2 className="h-4 w-4 mr-1" />
                                  Share
                                </Button>
                              </div>
                              <p className="text-sm text-muted-foreground mt-2">
                                {ub.achievement_badges.description}
                              </p>
                              {rarity && (
                                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                  <Users className="h-3 w-3" />
                                  {rarity.count} student{rarity.count !== 1 ? 's' : ''} have earned this badge
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Share Dialog */}
        {selectedBadgeForShare && (
          <BadgeShareCard
            badge={selectedBadgeForShare.achievement_badges}
            earnedAt={selectedBadgeForShare.earned_at}
            studentName={userName}
            open={shareDialogOpen}
            onOpenChange={setShareDialogOpen}
          />
        )}
      </div>
    </TooltipProvider>
  );
}
