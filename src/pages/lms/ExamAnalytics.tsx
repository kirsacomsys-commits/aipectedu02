import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from "recharts";
import { BarChart3, TrendingUp, Users, Target, AlertTriangle, CheckCircle } from "lucide-react";

interface Course {
  id: string;
  title: string;
}

interface Quiz {
  id: string;
  title: string;
  course_id: string;
}

interface QuestionAnalytics {
  id: string;
  question_text: string;
  question_type: string;
  total_attempts: number;
  correct_count: number;
  accuracy: number;
  avg_points: number;
  max_points: number;
  difficulty_rating: string;
}

interface OverallStats {
  totalAttempts: number;
  avgScore: number;
  passRate: number;
  completionRate: number;
}

const ExamAnalytics = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedQuiz, setSelectedQuiz] = useState<string>("");
  const [questionAnalytics, setQuestionAnalytics] = useState<QuestionAnalytics[]>([]);
  const [overallStats, setOverallStats] = useState<OverallStats>({
    totalAttempts: 0,
    avgScore: 0,
    passRate: 0,
    completionRate: 0,
  });
  const [scoreDistribution, setScoreDistribution] = useState<{ range: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchCourses();
  }, [user]);

  useEffect(() => {
    if (selectedCourse) fetchQuizzes();
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedQuiz) fetchAnalytics();
  }, [selectedQuiz]);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from("courses")
        .select("id, title")
        .eq("instructor_id", user?.id)
        .order("title");

      if (error) throw error;
      setCourses(data || []);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      setLoading(false);
    }
  };

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from("quizzes")
        .select("id, title, course_id")
        .eq("course_id", selectedCourse)
        .order("title");

      if (error) throw error;
      setQuizzes(data || []);
    } catch (error) {
      console.error("Failed to fetch quizzes:", error);
    }
  };

  const fetchAnalytics = async () => {
    try {
      // Fetch quiz attempts
      const { data: attempts, error: attemptsError } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("quiz_id", selectedQuiz);

      if (attemptsError) throw attemptsError;

      // Fetch questions
      const { data: questions, error: questionsError } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", selectedQuiz)
        .order("order_index");

      if (questionsError) throw questionsError;

      // Calculate overall stats
      const completedAttempts = attempts?.filter(a => a.status === "completed") || [];
      const quiz = quizzes.find(q => q.id === selectedQuiz);
      
      const totalMaxScore = questions?.reduce((sum, q) => sum + (q.points || 1), 0) || 100;
      const avgScore = completedAttempts.length > 0
        ? completedAttempts.reduce((sum, a) => sum + ((a.score || 0) / totalMaxScore * 100), 0) / completedAttempts.length
        : 0;
      
      const passRate = completedAttempts.length > 0
        ? (completedAttempts.filter(a => (a.score || 0) / totalMaxScore >= 0.7).length / completedAttempts.length) * 100
        : 0;

      setOverallStats({
        totalAttempts: attempts?.length || 0,
        avgScore: Math.round(avgScore),
        passRate: Math.round(passRate),
        completionRate: attempts?.length ? Math.round((completedAttempts.length / attempts.length) * 100) : 0,
      });

      // Calculate score distribution
      const distribution = [
        { range: "0-20%", count: 0 },
        { range: "21-40%", count: 0 },
        { range: "41-60%", count: 0 },
        { range: "61-80%", count: 0 },
        { range: "81-100%", count: 0 },
      ];

      completedAttempts.forEach(a => {
        const percentage = ((a.score || 0) / totalMaxScore) * 100;
        if (percentage <= 20) distribution[0].count++;
        else if (percentage <= 40) distribution[1].count++;
        else if (percentage <= 60) distribution[2].count++;
        else if (percentage <= 80) distribution[3].count++;
        else distribution[4].count++;
      });

      setScoreDistribution(distribution);

      // Calculate question-level analytics
      const questionStats: QuestionAnalytics[] = (questions || []).map(q => {
        let correctCount = 0;
        let totalAttempts = 0;
        let totalPoints = 0;

        completedAttempts.forEach(attempt => {
          const answers = attempt.answers as Record<string, any>;
          if (answers && answers[q.id] !== undefined) {
            totalAttempts++;
            const userAnswer = answers[q.id];
            
            if (q.question_type === "multiple_choice" || q.question_type === "short_answer") {
              if (String(userAnswer).toLowerCase().trim() === String(q.correct_answer).toLowerCase().trim()) {
                correctCount++;
                totalPoints += q.points || 1;
              }
            } else if (q.question_type === "essay") {
              // For essays, check if manually graded
              const essayAnswer = answers[q.id];
              if (typeof essayAnswer === "object" && essayAnswer?.score !== undefined) {
                totalPoints += essayAnswer.score;
                if (essayAnswer.score >= (q.points || 1) * 0.7) correctCount++;
              }
            }
          }
        });

        const accuracy = totalAttempts > 0 ? (correctCount / totalAttempts) * 100 : 0;
        let difficultyRating = "medium";
        if (accuracy >= 80) difficultyRating = "easy";
        else if (accuracy < 50) difficultyRating = "hard";

        return {
          id: q.id,
          question_text: q.question_text,
          question_type: q.question_type,
          total_attempts: totalAttempts,
          correct_count: correctCount,
          accuracy: Math.round(accuracy),
          avg_points: totalAttempts > 0 ? Math.round((totalPoints / totalAttempts) * 10) / 10 : 0,
          max_points: q.points || 1,
          difficulty_rating: difficultyRating,
        };
      });

      setQuestionAnalytics(questionStats);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "bg-green-500/10 text-green-500";
      case "medium": return "bg-yellow-500/10 text-yellow-500";
      case "hard": return "bg-red-500/10 text-red-500";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="h-8 w-8" />
          Exam Analytics
        </h1>
        <p className="text-muted-foreground">
          Question-level performance metrics and difficulty analysis
        </p>
      </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="min-w-[200px]">
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[200px]">
                <Select value={selectedQuiz} onValueChange={setSelectedQuiz} disabled={!selectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a quiz" />
                  </SelectTrigger>
                  <SelectContent>
                    {quizzes.map(q => (
                      <SelectItem key={q.id} value={q.id}>{q.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {!selectedQuiz ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Select a course and quiz to view analytics
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{overallStats.totalAttempts}</p>
                      <p className="text-sm text-muted-foreground">Total Attempts</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent">
                      <TrendingUp className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{overallStats.avgScore}%</p>
                      <p className="text-sm text-muted-foreground">Average Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-secondary">
                      <CheckCircle className="h-5 w-5 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{overallStats.passRate}%</p>
                      <p className="text-sm text-muted-foreground">Pass Rate</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      <Target className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{overallStats.completionRate}%</p>
                      <p className="text-sm text-muted-foreground">Completion Rate</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Score Distribution</CardTitle>
                  <CardDescription>How students performed across score ranges</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="h-[300px]">
                    <BarChart data={scoreDistribution}>
                      <XAxis dataKey="range" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Question Accuracy</CardTitle>
                  <CardDescription>Correct answer rate per question</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="h-[300px]">
                    <BarChart data={questionAnalytics.map((q, i) => ({ name: `Q${i + 1}`, accuracy: q.accuracy }))}>
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 100]} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="accuracy" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>

            {/* Question Details */}
            <Card>
              <CardHeader>
                <CardTitle>Question-Level Analysis</CardTitle>
                <CardDescription>Detailed performance metrics for each question</CardDescription>
              </CardHeader>
              <CardContent>
                {questionAnalytics.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No question data available yet
                  </p>
                ) : (
                  <div className="space-y-4">
                    {questionAnalytics.map((q, index) => (
                      <div key={q.id} className="border rounded-lg p-4 space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">Q{index + 1}</span>
                              <Badge variant="outline">{q.question_type.replace("_", " ")}</Badge>
                              <Badge className={getDifficultyColor(q.difficulty_rating)}>
                                {q.difficulty_rating}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">{q.question_text}</p>
                          </div>
                          {q.accuracy < 50 && (
                            <div className="flex items-center gap-1 text-destructive">
                              <AlertTriangle className="h-4 w-4" />
                              <span className="text-xs">Low accuracy</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Attempts</p>
                            <p className="font-medium">{q.total_attempts}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Correct</p>
                            <p className="font-medium">{q.correct_count} ({q.accuracy}%)</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Avg Points</p>
                            <p className="font-medium">{q.avg_points} / {q.max_points}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Accuracy</p>
                            <Progress value={q.accuracy} className="mt-1" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
        </>
      )}
    </div>
  );
};

export default ExamAnalytics;
