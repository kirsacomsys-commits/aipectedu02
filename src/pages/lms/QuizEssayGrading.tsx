import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAIGrading, AIGradeResult } from '@/hooks/useAIGrading';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  Award, 
  Loader2,
  User,
  Sparkles,
  ThumbsUp,
  AlertTriangle,
  BookOpen
} from 'lucide-react';
import { format } from 'date-fns';

interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  answers: Record<string, string>;
  status: string;
  student_name?: string;
  student_email?: string;
  quiz_title?: string;
  course_title?: string;
}

interface EssayQuestion {
  id: string;
  question_text: string;
  correct_answer: string; // Grading guidelines
  points: number;
}

interface Course {
  id: string;
  title: string;
}

interface Quiz {
  id: string;
  title: string;
  course_id: string;
  passing_score: number;
}

export default function QuizEssayGrading() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [essayQuestions, setEssayQuestions] = useState<EssayQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedQuiz, setSelectedQuiz] = useState<string>('all');
  const [gradingAttempt, setGradingAttempt] = useState<QuizAttempt | null>(null);
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});
  const [essayFeedback, setEssayFeedback] = useState<Record<string, string>>({});
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, AIGradeResult>>({});
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { gradeEssay, loading: aiLoading } = useAIGrading();

  useEffect(() => {
    if (user) {
      fetchCourses();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchAttempts();
    }
  }, [user, selectedCourse, selectedQuiz]);

  useEffect(() => {
    if (selectedCourse !== 'all') {
      fetchQuizzes(selectedCourse);
    } else {
      setQuizzes([]);
      setSelectedQuiz('all');
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('id, title')
      .eq('instructor_id', user?.id);

    if (!error && data) {
      setCourses(data);
    }
  };

  const fetchQuizzes = async (courseId: string) => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('id, title, course_id, passing_score')
      .eq('course_id', courseId);

    if (!error && data) {
      setQuizzes(data);
    }
  };

  const fetchAttempts = async () => {
    setLoading(true);
    
    // Get instructor's courses
    const { data: instructorCourses, error: coursesError } = await supabase
      .from('courses')
      .select('id, title')
      .eq('instructor_id', user?.id);

    if (coursesError || !instructorCourses?.length) {
      setAttempts([]);
      setLoading(false);
      return;
    }

    const courseIds = instructorCourses.map(c => c.id);
    const courseMap = Object.fromEntries(instructorCourses.map(c => [c.id, c.title]));

    // Get quizzes for these courses
    let quizzesQuery = supabase
      .from('quizzes')
      .select('id, title, course_id, passing_score')
      .in('course_id', courseIds);

    if (selectedCourse !== 'all') {
      quizzesQuery = quizzesQuery.eq('course_id', selectedCourse);
    }

    const { data: quizzesData, error: quizzesError } = await quizzesQuery;

    if (quizzesError || !quizzesData?.length) {
      setAttempts([]);
      setLoading(false);
      return;
    }

    const quizIds = quizzesData.map(q => q.id);
    const quizMap = Object.fromEntries(
      quizzesData.map(q => [q.id, { title: q.title, course_id: q.course_id, passing_score: q.passing_score }])
    );

    // Get attempts that are pending review
    let attemptsQuery = supabase
      .from('quiz_attempts')
      .select('*')
      .in('quiz_id', quizIds)
      .eq('status', 'pending_review')
      .order('submitted_at', { ascending: false });

    if (selectedQuiz !== 'all') {
      attemptsQuery = attemptsQuery.eq('quiz_id', selectedQuiz);
    }

    const { data: attemptsData, error: attemptsError } = await attemptsQuery;

    if (attemptsError) {
      console.error('Error fetching attempts:', attemptsError);
      setLoading(false);
      return;
    }

    // Get student profiles
    const userIds = [...new Set(attemptsData?.map(a => a.user_id) || [])];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .in('user_id', userIds);

    const profileMap = Object.fromEntries(
      (profiles || []).map(p => [p.user_id, { name: p.full_name, email: p.email }])
    );

    // Combine data
    const enrichedAttempts = (attemptsData || []).map(a => ({
      ...a,
      answers: (a.answers as Record<string, string>) || {},
      student_name: profileMap[a.user_id]?.name || 'Unknown Student',
      student_email: profileMap[a.user_id]?.email || '',
      quiz_title: quizMap[a.quiz_id]?.title || 'Unknown Quiz',
      course_title: courseMap[quizMap[a.quiz_id]?.course_id] || 'Unknown Course'
    }));

    setAttempts(enrichedAttempts);
    setLoading(false);
  };

  const openGradingDialog = async (attempt: QuizAttempt) => {
    setGradingAttempt(attempt);
    setEssayScores({});
    setEssayFeedback({});
    setAiSuggestions({});

    // Fetch essay questions for this quiz
    const { data: questions } = await supabase
      .from('quiz_questions')
      .select('id, question_text, correct_answer, points')
      .eq('quiz_id', attempt.quiz_id)
      .eq('question_type', 'essay');

    if (questions) {
      setEssayQuestions(questions);
    }
  };

  const handleAIGradeEssay = async (questionId: string, questionText: string, guidelines: string, studentAnswer: string, maxPoints: number) => {
    const result = await gradeEssay({
      essayContent: studentAnswer,
      assignmentTitle: questionText,
      assignmentDescription: guidelines,
      maxScore: maxPoints,
      rubric: guidelines
    });

    if (result) {
      setAiSuggestions(prev => ({ ...prev, [questionId]: result }));
      setEssayScores(prev => ({ ...prev, [questionId]: result.suggestedScore }));
      setEssayFeedback(prev => ({ ...prev, [questionId]: result.feedback }));
    }
  };

  const handleGradeSubmit = async () => {
    if (!gradingAttempt) return;

    // Validate all essay questions have been graded
    const allGraded = essayQuestions.every(q => 
      essayScores[q.id] !== undefined && essayScores[q.id] >= 0 && essayScores[q.id] <= q.points
    );

    if (!allGraded) {
      toast({
        title: 'Incomplete Grading',
        description: 'Please provide scores for all essay questions.',
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);

    try {
      // Get all questions for the quiz to calculate total score
      const { data: allQuestions } = await supabase
        .from('quiz_questions')
        .select('id, question_type, correct_answer, points')
        .eq('quiz_id', gradingAttempt.quiz_id);

      let totalPoints = 0;
      let earnedPoints = 0;

      allQuestions?.forEach(q => {
        totalPoints += q.points;
        
        if (q.question_type === 'essay') {
          earnedPoints += essayScores[q.id] || 0;
        } else {
          // Check auto-graded answers
          const answer = gradingAttempt.answers[q.id];
          if (answer?.toLowerCase().trim() === q.correct_answer.toLowerCase().trim()) {
            earnedPoints += q.points;
          }
        }
      });

      const scorePercentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
      const quiz = quizzes.find(q => q.id === gradingAttempt.quiz_id);
      const passed = quiz ? scorePercentage >= quiz.passing_score : false;

      // Update the attempt with final score
      const { error } = await supabase
        .from('quiz_attempts')
        .update({
          score: scorePercentage,
          status: 'completed',
          // Store essay feedback in answers field
          answers: {
            ...gradingAttempt.answers,
            _essay_feedback: essayFeedback,
            _essay_scores: essayScores
          }
        })
        .eq('id', gradingAttempt.id);

      if (error) throw error;

      toast({
        title: 'Grading Complete',
        description: `Final score: ${scorePercentage}% (${passed ? 'Passed' : 'Not Passed'})`
      });

      setGradingAttempt(null);
      fetchAttempts();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quiz Essay Grading</h1>
          <p className="text-muted-foreground mt-1">Review and grade essay responses from quiz attempts</p>
        </div>
        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30 w-fit">
          <Clock className="h-4 w-4 mr-1" />
          {attempts.length} Pending Review
        </Badge>
      </div>

      {/* Filters */}
      <Card className="border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <Label className="text-sm text-muted-foreground mb-2 block">Filter by Course</Label>
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="All Courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label className="text-sm text-muted-foreground mb-2 block">Filter by Quiz</Label>
              <Select 
                value={selectedQuiz} 
                onValueChange={setSelectedQuiz}
                disabled={selectedCourse === 'all'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Quizzes" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Quizzes</SelectItem>
                  {quizzes.map(quiz => (
                    <SelectItem key={quiz.id} value={quiz.id}>{quiz.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attempts List */}
      {attempts.length === 0 ? (
        <Card className="border-border/50">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <CheckCircle2 className="h-16 w-16 text-success/50 mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">All Caught Up!</h3>
            <p className="text-muted-foreground text-center max-w-md">
              No quiz essays pending review.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {attempts.map(attempt => (
            <Card key={attempt.id} className="border-border/50 hover:border-primary/30 transition-colors">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold">{attempt.student_name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <BookOpen className="h-3 w-3" />
                        <span>{attempt.course_title}</span>
                        <span>•</span>
                        <span>{attempt.quiz_title}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Submitted</p>
                      <p className="font-medium">
                        {attempt.submitted_at && format(new Date(attempt.submitted_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <Button onClick={() => openGradingDialog(attempt)}>
                      <Award className="h-4 w-4 mr-2" />
                      Grade Essays
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Grading Dialog */}
      <Dialog open={!!gradingAttempt} onOpenChange={() => setGradingAttempt(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Grade Essay Responses
            </DialogTitle>
            <DialogDescription>
              {gradingAttempt?.quiz_title} - {gradingAttempt?.student_name}
            </DialogDescription>
          </DialogHeader>

          {gradingAttempt && (
            <div className="space-y-6">
              {essayQuestions.map((question, index) => (
                <Card key={question.id} className="border-border/50">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">Essay Question {index + 1}</CardTitle>
                        <CardDescription className="mt-1">{question.question_text}</CardDescription>
                      </div>
                      <Badge variant="outline">{question.points} pts</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Grading Guidelines */}
                    {question.correct_answer && (
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs font-medium text-muted-foreground mb-1">Grading Guidelines</p>
                        <p className="text-sm">{question.correct_answer}</p>
                      </div>
                    )}

                    {/* Student's Answer */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <Label className="text-sm font-medium">Student's Response</Label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAIGradeEssay(
                            question.id,
                            question.question_text,
                            question.correct_answer,
                            gradingAttempt.answers[question.id] || '',
                            question.points
                          )}
                          disabled={aiLoading}
                          className="gap-2"
                        >
                          {aiLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="h-4 w-4" />
                          )}
                          AI Grade
                        </Button>
                      </div>
                      <div className="p-3 bg-muted/30 rounded-lg border min-h-[100px]">
                        <p className="text-sm whitespace-pre-wrap">
                          {gradingAttempt.answers[question.id] || 'No response provided.'}
                        </p>
                      </div>
                    </div>

                    {/* AI Suggestion */}
                    {aiSuggestions[question.id] && (
                      <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-3">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-primary" />
                          <span className="font-medium text-sm">AI Suggestion</span>
                          <Badge 
                            variant="outline" 
                            className={
                              aiSuggestions[question.id].confidence === 'high' 
                                ? 'bg-success/10 text-success border-success/30' 
                                : aiSuggestions[question.id].confidence === 'medium'
                                ? 'bg-warning/10 text-warning border-warning/30'
                                : 'bg-muted text-muted-foreground'
                            }
                          >
                            {aiSuggestions[question.id].confidence} confidence
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <div className="flex items-center gap-1 text-success font-medium mb-1">
                              <ThumbsUp className="h-3 w-3" /> Strengths
                            </div>
                            <ul className="space-y-1">
                              {aiSuggestions[question.id].strengths.slice(0, 2).map((s, i) => (
                                <li key={i} className="text-muted-foreground flex items-start gap-1">
                                  <CheckCircle2 className="h-3 w-3 mt-0.5 text-success shrink-0" />
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="flex items-center gap-1 text-warning font-medium mb-1">
                              <AlertTriangle className="h-3 w-3" /> Improvements
                            </div>
                            <ul className="space-y-1">
                              {aiSuggestions[question.id].improvements.slice(0, 2).map((s, i) => (
                                <li key={i} className="text-muted-foreground flex items-start gap-1">
                                  <AlertTriangle className="h-3 w-3 mt-0.5 text-warning shrink-0" />
                                  {s}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Score and Feedback */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Score (out of {question.points})</Label>
                        <Input
                          type="number"
                          min="0"
                          max={question.points}
                          value={essayScores[question.id] ?? ''}
                          onChange={(e) => setEssayScores(prev => ({
                            ...prev,
                            [question.id]: parseInt(e.target.value) || 0
                          }))}
                          placeholder="Enter score"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Percentage</Label>
                        <div className="h-10 px-3 flex items-center bg-muted rounded-md">
                          <span className="font-medium">
                            {essayScores[question.id] !== undefined 
                              ? Math.round((essayScores[question.id] / question.points) * 100) 
                              : 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Feedback</Label>
                      <Textarea
                        value={essayFeedback[question.id] || ''}
                        onChange={(e) => setEssayFeedback(prev => ({
                          ...prev,
                          [question.id]: e.target.value
                        }))}
                        placeholder="Provide feedback for this essay..."
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGradingAttempt(null)}>
              Cancel
            </Button>
            <Button onClick={handleGradeSubmit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Submit Grades
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
