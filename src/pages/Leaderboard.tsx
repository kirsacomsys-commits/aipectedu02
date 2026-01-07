import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAchievements } from '@/hooks/useAchievements';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, Medal, Award, TrendingUp, TrendingDown, Minus, BookOpen, FileQuestion, GraduationCap, Calendar, History, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks, subMonths } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';

interface LeaderboardEntry {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  score: number;
  rank: number;
  previousRank?: number;
}

interface StudentStats {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  quiz_avg: number;
  completion_rate: number;
  assignment_avg: number;
  overall_score: number;
}

interface LeaderboardSnapshot {
  id: string;
  user_id: string;
  snapshot_type: string;
  period_start: string;
  period_end: string;
  overall_score: number;
  quiz_avg: number;
  completion_rate: number;
  assignment_avg: number;
  rank: number | null;
  created_at: string;
}

interface AchievementBadge {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  category: string;
}

interface UserBadge {
  id: string;
  user_id: string;
  badge_id: string;
  earned_at: string;
  achievement_badges: AchievementBadge;
}

export default function Leaderboard() {
  const [overallLeaderboard, setOverallLeaderboard] = useState<StudentStats[]>([]);
  const [quizLeaderboard, setQuizLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [completionLeaderboard, setCompletionLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [assignmentLeaderboard, setAssignmentLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [snapshots, setSnapshots] = useState<LeaderboardSnapshot[]>([]);
  const [badges, setBadges] = useState<AchievementBadge[]>([]);
  const [userBadges, setUserBadges] = useState<UserBadge[]>([]);
  const [historicalData, setHistoricalData] = useState<{ period: string; score: number }[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly'>('weekly');
  const [loading, setLoading] = useState(true);
  const [profileMap, setProfileMap] = useState<Map<string, { full_name: string; avatar_url: string | null }>>(new Map());
  
  const { sendLeaderboardNotification } = useAchievements();
  const { toast } = useToast();

  useEffect(() => {
    fetchLeaderboardData();
    fetchBadges();
    fetchSnapshots();
  }, []);

  useEffect(() => {
    if (snapshots.length > 0) {
      buildHistoricalData();
    }
  }, [snapshots, selectedPeriod]);

  const fetchBadges = async () => {
    const { data: allBadges } = await supabase
      .from('achievement_badges')
      .select('*');
    
    if (allBadges) {
      setBadges(allBadges);
    }

    const { data: earnedBadges } = await supabase
      .from('user_badges')
      .select('*, achievement_badges(*)');
    
    if (earnedBadges) {
      setUserBadges(earnedBadges as unknown as UserBadge[]);
    }
  };

  const fetchSnapshots = async () => {
    const { data } = await supabase
      .from('leaderboard_snapshots')
      .select('*')
      .order('period_start', { ascending: false })
      .limit(100);
    
    if (data) {
      setSnapshots(data);
    }
  };

  const buildHistoricalData = () => {
    const filteredSnapshots = snapshots.filter(s => s.snapshot_type === selectedPeriod);
    
    // Group by period and get top scorer for each period
    const periodData = new Map<string, number>();
    filteredSnapshots.forEach(s => {
      const key = s.period_start;
      const existing = periodData.get(key) || 0;
      if (s.overall_score > existing) {
        periodData.set(key, Number(s.overall_score));
      }
    });

    const chartData = Array.from(periodData.entries())
      .map(([period, score]) => ({
        period: format(new Date(period), selectedPeriod === 'weekly' ? 'MMM d' : 'MMM yyyy'),
        score
      }))
      .reverse()
      .slice(-8);

    setHistoricalData(chartData);
  };

  const saveSnapshot = async () => {
    const now = new Date();
    const periodStart = selectedPeriod === 'weekly' ? startOfWeek(now) : startOfMonth(now);
    const periodEnd = selectedPeriod === 'weekly' ? endOfWeek(now) : endOfMonth(now);

    // Get previous rankings for comparison
    const previousRankings = new Map<string, number>();
    const previousPeriodSnapshots = snapshots.filter(s => 
      s.snapshot_type === selectedPeriod && 
      s.period_start !== format(periodStart, 'yyyy-MM-dd')
    );
    previousPeriodSnapshots.forEach(s => {
      if (s.rank && !previousRankings.has(s.user_id)) {
        previousRankings.set(s.user_id, s.rank);
      }
    });

    const snapshotsToInsert = overallLeaderboard.map((student, idx) => ({
      user_id: student.user_id,
      snapshot_type: selectedPeriod,
      period_start: format(periodStart, 'yyyy-MM-dd'),
      period_end: format(periodEnd, 'yyyy-MM-dd'),
      overall_score: student.overall_score,
      quiz_avg: student.quiz_avg,
      completion_rate: student.completion_rate,
      assignment_avg: student.assignment_avg,
      rank: idx + 1
    }));

    const { error } = await supabase
      .from('leaderboard_snapshots')
      .insert(snapshotsToInsert);

    if (!error) {
      toast({
        title: 'Snapshot Saved',
        description: `${selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)} leaderboard snapshot has been saved.`
      });

      // Send notifications to top 3 students
      for (let i = 0; i < Math.min(3, overallLeaderboard.length); i++) {
        const student = overallLeaderboard[i];
        const previousRank = previousRankings.get(student.user_id);
        
        // Notify if new to top 3 or improved position
        if (!previousRank || previousRank > 3 || previousRank > i + 1) {
          sendLeaderboardNotification(
            student.user_id,
            i + 1,
            student.overall_score,
            previousRank
          );
        }
      }

      fetchSnapshots();
    }
  };

  const fetchLeaderboardData = async () => {
    setLoading(true);

    // Fetch all profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, avatar_url');

    const newProfileMap = new Map(
      (profiles || []).map(p => [p.user_id, { full_name: p.full_name || 'Anonymous', avatar_url: p.avatar_url }])
    );
    setProfileMap(newProfileMap);

    // Fetch quiz attempts with scores
    const { data: quizAttempts } = await supabase
      .from('quiz_attempts')
      .select('user_id, score')
      .eq('status', 'completed')
      .not('score', 'is', null);

    // Fetch course enrollments
    const { data: enrollments } = await supabase
      .from('course_enrollments')
      .select('user_id, progress_percentage, completed_at');

    // Fetch assignment submissions with grades
    const { data: submissions } = await supabase
      .from('assignment_submissions')
      .select('user_id, score, assignments(max_score)')
      .not('score', 'is', null);

    // Calculate quiz averages per user
    const quizScoresByUser = new Map<string, number[]>();
    (quizAttempts || []).forEach(attempt => {
      const scores = quizScoresByUser.get(attempt.user_id) || [];
      scores.push(attempt.score || 0);
      quizScoresByUser.set(attempt.user_id, scores);
    });

    const quizAvgByUser = new Map<string, number>();
    quizScoresByUser.forEach((scores, userId) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      quizAvgByUser.set(userId, avg);
    });

    // Calculate completion rates per user
    const enrollmentsByUser = new Map<string, { total: number; completed: number; progressSum: number }>();
    (enrollments || []).forEach(e => {
      const stats = enrollmentsByUser.get(e.user_id) || { total: 0, completed: 0, progressSum: 0 };
      stats.total++;
      stats.progressSum += e.progress_percentage || 0;
      if (e.completed_at) stats.completed++;
      enrollmentsByUser.set(e.user_id, stats);
    });

    const completionByUser = new Map<string, number>();
    enrollmentsByUser.forEach((stats, userId) => {
      const rate = stats.total > 0 ? (stats.progressSum / stats.total) : 0;
      completionByUser.set(userId, rate);
    });

    // Calculate assignment averages per user
    const assignmentScoresByUser = new Map<string, number[]>();
    (submissions || []).forEach(sub => {
      const assignment = sub.assignments as { max_score: number } | null;
      const maxScore = assignment?.max_score || 100;
      const percentage = ((sub.score || 0) / maxScore) * 100;
      const scores = assignmentScoresByUser.get(sub.user_id) || [];
      scores.push(percentage);
      assignmentScoresByUser.set(sub.user_id, scores);
    });

    const assignmentAvgByUser = new Map<string, number>();
    assignmentScoresByUser.forEach((scores, userId) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      assignmentAvgByUser.set(userId, avg);
    });

    // Get all unique users
    const allUsers = new Set([
      ...quizAvgByUser.keys(),
      ...completionByUser.keys(),
      ...assignmentAvgByUser.keys()
    ]);

    // Build overall stats
    const studentStats: StudentStats[] = [];
    allUsers.forEach(userId => {
      const profile = newProfileMap.get(userId);
      if (!profile) return;

      const quizAvg = quizAvgByUser.get(userId) || 0;
      const completionRate = completionByUser.get(userId) || 0;
      const assignmentAvg = assignmentAvgByUser.get(userId) || 0;

      // Weighted overall score: 40% quiz, 30% completion, 30% assignments
      const overall = (quizAvg * 0.4) + (completionRate * 0.3) + (assignmentAvg * 0.3);

      studentStats.push({
        user_id: userId,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        quiz_avg: quizAvg,
        completion_rate: completionRate,
        assignment_avg: assignmentAvg,
        overall_score: overall
      });
    });

    // Sort and rank
    const sortedOverall = studentStats.sort((a, b) => b.overall_score - a.overall_score).slice(0, 50);
    setOverallLeaderboard(sortedOverall);

    // Quiz leaderboard
    const quizEntries: LeaderboardEntry[] = [];
    quizAvgByUser.forEach((score, userId) => {
      const profile = newProfileMap.get(userId);
      if (profile) {
        quizEntries.push({
          user_id: userId,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          score,
          rank: 0
        });
      }
    });
    const sortedQuiz = quizEntries.sort((a, b) => b.score - a.score).slice(0, 50);
    sortedQuiz.forEach((entry, idx) => entry.rank = idx + 1);
    setQuizLeaderboard(sortedQuiz);

    // Completion leaderboard
    const completionEntries: LeaderboardEntry[] = [];
    completionByUser.forEach((score, userId) => {
      const profile = newProfileMap.get(userId);
      if (profile) {
        completionEntries.push({
          user_id: userId,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          score,
          rank: 0
        });
      }
    });
    const sortedCompletion = completionEntries.sort((a, b) => b.score - a.score).slice(0, 50);
    sortedCompletion.forEach((entry, idx) => entry.rank = idx + 1);
    setCompletionLeaderboard(sortedCompletion);

    // Assignment leaderboard
    const assignmentEntries: LeaderboardEntry[] = [];
    assignmentAvgByUser.forEach((score, userId) => {
      const profile = newProfileMap.get(userId);
      if (profile) {
        assignmentEntries.push({
          user_id: userId,
          full_name: profile.full_name,
          avatar_url: profile.avatar_url,
          score,
          rank: 0
        });
      }
    });
    const sortedAssignment = assignmentEntries.sort((a, b) => b.score - a.score).slice(0, 50);
    sortedAssignment.forEach((entry, idx) => entry.rank = idx + 1);
    setAssignmentLeaderboard(sortedAssignment);

    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
  };

  const getRankBgClass = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/30';
    if (rank === 2) return 'bg-gradient-to-r from-gray-400/20 to-gray-300/10 border-gray-400/30';
    if (rank === 3) return 'bg-gradient-to-r from-amber-600/20 to-orange-500/10 border-amber-600/30';
    return 'bg-card hover:bg-muted/50';
  };

  const getRankChangeIcon = (current: number, previous?: number) => {
    if (!previous) return null;
    if (current < previous) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (current > previous) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-muted-foreground" />;
  };

  const getUserBadges = (userId: string) => {
    return userBadges.filter(ub => ub.user_id === userId);
  };

  const LeaderboardList = ({ entries, valueLabel }: { entries: LeaderboardEntry[]; valueLabel: string }) => (
    <div className="space-y-2">
      {entries.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No data available yet</p>
        </div>
      ) : (
        entries.map((entry, idx) => (
          <motion.div
            key={entry.user_id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`flex items-center gap-4 p-4 rounded-lg border transition-all ${getRankBgClass(entry.rank)}`}
          >
            <div className="w-10 flex justify-center">
              {getRankIcon(entry.rank)}
            </div>
            <Avatar className="h-10 w-10">
              <AvatarImage src={entry.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {entry.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium">{entry.full_name}</p>
                {entry.previousRank && getRankChangeIcon(entry.rank, entry.previousRank)}
              </div>
              <div className="flex gap-1 mt-1">
                {getUserBadges(entry.user_id).slice(0, 3).map(ub => (
                  <span key={ub.id} className="text-sm" title={ub.achievement_badges.name}>
                    {ub.achievement_badges.icon}
                  </span>
                ))}
              </div>
            </div>
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {entry.score.toFixed(1)}% {valueLabel}
            </Badge>
          </motion.div>
        ))
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leaderboard</h1>
          <p className="text-muted-foreground">See who's leading the way in learning achievements</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedPeriod} onValueChange={(v) => setSelectedPeriod(v as 'weekly' | 'monthly')}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={saveSnapshot} variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Save Snapshot
          </Button>
        </div>
      </div>

      {/* Achievement Badges Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Achievement Badges
          </CardTitle>
          <CardDescription>Earn badges by achieving milestones and maintaining consistency</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {badges.map(badge => (
              <motion.div
                key={badge.id}
                whileHover={{ scale: 1.05 }}
                className="flex flex-col items-center p-4 rounded-lg bg-muted/50 border border-border/50"
              >
                <span className="text-3xl mb-2">{badge.icon}</span>
                <p className="font-medium text-sm text-center">{badge.name}</p>
                <p className="text-xs text-muted-foreground text-center mt-1">{badge.description}</p>
                <Badge variant="outline" className="mt-2 text-xs capitalize">{badge.category}</Badge>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Historical Trends */}
      {historicalData.length > 0 && (
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Historical Trends
            </CardTitle>
            <CardDescription>Top score progression over time ({selectedPeriod})</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{ score: { label: "Top Score", color: "hsl(var(--primary))" } }} className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="period" className="text-xs" />
                  <YAxis domain={[0, 100]} className="text-xs" />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* Top 3 Podium */}
      {overallLeaderboard.length >= 3 && (
        <Card className="border-border/50 overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-primary/10 to-accent/10">
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-500" />
              Top Performers
            </CardTitle>
            <CardDescription>Overall ranking based on quiz scores, course completion, and assignments</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex justify-center items-end gap-4 md:gap-8">
              {/* Second Place */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex flex-col items-center"
              >
                <Avatar className="h-16 w-16 border-4 border-gray-400">
                  <AvatarImage src={overallLeaderboard[1]?.avatar_url || undefined} />
                  <AvatarFallback className="bg-gray-100 text-gray-600 text-lg">
                    {overallLeaderboard[1]?.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="mt-2 text-center">
                  <Medal className="h-6 w-6 text-gray-400 mx-auto" />
                  <p className="font-medium text-sm truncate max-w-[100px]">{overallLeaderboard[1]?.full_name}</p>
                  <p className="text-lg font-bold text-muted-foreground">{overallLeaderboard[1]?.overall_score.toFixed(1)}%</p>
                  <div className="flex justify-center gap-1 mt-1">
                    {getUserBadges(overallLeaderboard[1]?.user_id).slice(0, 2).map(ub => (
                      <span key={ub.id} className="text-sm">{ub.achievement_badges.icon}</span>
                    ))}
                  </div>
                </div>
                <div className="w-20 h-24 bg-gray-400/20 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gray-500">2</span>
                </div>
              </motion.div>

              {/* First Place */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col items-center"
              >
                <Avatar className="h-20 w-20 border-4 border-yellow-500 ring-4 ring-yellow-500/30">
                  <AvatarImage src={overallLeaderboard[0]?.avatar_url || undefined} />
                  <AvatarFallback className="bg-yellow-100 text-yellow-700 text-xl">
                    {overallLeaderboard[0]?.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="mt-2 text-center">
                  <Trophy className="h-8 w-8 text-yellow-500 mx-auto" />
                  <p className="font-semibold truncate max-w-[120px]">{overallLeaderboard[0]?.full_name}</p>
                  <p className="text-xl font-bold text-yellow-600">{overallLeaderboard[0]?.overall_score.toFixed(1)}%</p>
                  <div className="flex justify-center gap-1 mt-1">
                    {getUserBadges(overallLeaderboard[0]?.user_id).slice(0, 3).map(ub => (
                      <span key={ub.id} className="text-sm">{ub.achievement_badges.icon}</span>
                    ))}
                  </div>
                </div>
                <div className="w-24 h-32 bg-yellow-500/20 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-3xl font-bold text-yellow-600">1</span>
                </div>
              </motion.div>

              {/* Third Place */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col items-center"
              >
                <Avatar className="h-14 w-14 border-4 border-amber-600">
                  <AvatarImage src={overallLeaderboard[2]?.avatar_url || undefined} />
                  <AvatarFallback className="bg-amber-100 text-amber-700">
                    {overallLeaderboard[2]?.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="mt-2 text-center">
                  <Medal className="h-5 w-5 text-amber-600 mx-auto" />
                  <p className="font-medium text-sm truncate max-w-[100px]">{overallLeaderboard[2]?.full_name}</p>
                  <p className="text-lg font-bold text-muted-foreground">{overallLeaderboard[2]?.overall_score.toFixed(1)}%</p>
                  <div className="flex justify-center gap-1 mt-1">
                    {getUserBadges(overallLeaderboard[2]?.user_id).slice(0, 2).map(ub => (
                      <span key={ub.id} className="text-sm">{ub.achievement_badges.icon}</span>
                    ))}
                  </div>
                </div>
                <div className="w-16 h-16 bg-amber-600/20 rounded-t-lg mt-2 flex items-center justify-center">
                  <span className="text-xl font-bold text-amber-600">3</span>
                </div>
              </motion.div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Category Leaderboards */}
      <Tabs defaultValue="overall" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overall" className="gap-2">
            <Award className="h-4 w-4" />
            <span className="hidden sm:inline">Overall</span>
          </TabsTrigger>
          <TabsTrigger value="quizzes" className="gap-2">
            <FileQuestion className="h-4 w-4" />
            <span className="hidden sm:inline">Quizzes</span>
          </TabsTrigger>
          <TabsTrigger value="completion" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            <span className="hidden sm:inline">Completion</span>
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-2">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">Assignments</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overall">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Overall Rankings</CardTitle>
              <CardDescription>Combined score from quizzes (40%), course completion (30%), and assignments (30%)</CardDescription>
            </CardHeader>
            <CardContent>
              <LeaderboardList 
                entries={overallLeaderboard.map((s, idx) => ({
                  user_id: s.user_id,
                  full_name: s.full_name,
                  avatar_url: s.avatar_url,
                  score: s.overall_score,
                  rank: idx + 1
                }))} 
                valueLabel="" 
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quizzes">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Quiz Masters</CardTitle>
              <CardDescription>Students with the highest average quiz scores</CardDescription>
            </CardHeader>
            <CardContent>
              <LeaderboardList entries={quizLeaderboard} valueLabel="avg" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completion">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Course Champions</CardTitle>
              <CardDescription>Students with the highest course completion rates</CardDescription>
            </CardHeader>
            <CardContent>
              <LeaderboardList entries={completionLeaderboard} valueLabel="progress" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Assignment Aces</CardTitle>
              <CardDescription>Students with the highest average assignment grades</CardDescription>
            </CardHeader>
            <CardContent>
              <LeaderboardList entries={assignmentLeaderboard} valueLabel="avg" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
