import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAchievements } from '@/hooks/useAchievements';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Clock, CheckCircle, XCircle, AlertCircle, Trophy, ArrowRight, ArrowLeft, FileText } from 'lucide-react';

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  time_limit_minutes: number | null;
  max_attempts: number;
  passing_score: number;
}

interface Question {
  id: string;
  question_type: string;
  question_text: string;
  options: string[];
  points: number;
  order_index: number;
}

interface Attempt {
  id: string;
  quiz_id: string;
  user_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  answers: Record<string, string>;
  status: string;
}

const TakeQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { checkAndAwardBadges } = useAchievements();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentAttempt, setCurrentAttempt] = useState<Attempt | null>(null);
  const [previousAttempts, setPreviousAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<{ score: number; passed: boolean; total: number; pendingReview?: boolean; essayPoints?: number } | null>(null);

  useEffect(() => {
    if (quizId && user) {
      fetchQuizData();
    }
  }, [quizId, user]);

  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev === null || prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const fetchQuizData = async () => {
    setLoading(true);
    try {
      const { data: quizData, error: quizError } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .single();

      if (quizError) throw quizError;
      setQuiz(quizData);

      const { data: questionsData, error: questionsError } = await supabase
        .from('quiz_questions')
        .select('id, question_type, question_text, options, points, order_index')
        .eq('quiz_id', quizId)
        .order('order_index', { ascending: true });

      if (questionsError) throw questionsError;
      setQuestions(questionsData?.map(q => ({ ...q, options: (q.options as string[]) || [] })) || []);

      const { data: attemptsData } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('quiz_id', quizId)
        .eq('user_id', user!.id)
        .order('started_at', { ascending: false });

      const completed = attemptsData?.filter(a => a.status === 'completed') || [];
      const inProgress = attemptsData?.find(a => a.status === 'in_progress');

      setPreviousAttempts(completed.map(a => ({ ...a, answers: (a.answers as Record<string, string>) || {} })));

      if (inProgress) {
        setCurrentAttempt({ ...inProgress, answers: (inProgress.answers as Record<string, string>) || {} });
        setAnswers((inProgress.answers as Record<string, string>) || {});
        if (quizData.time_limit_minutes) {
          const elapsed = Math.floor((Date.now() - new Date(inProgress.started_at).getTime()) / 1000);
          const remaining = quizData.time_limit_minutes * 60 - elapsed;
          setTimeRemaining(Math.max(0, remaining));
        }
      }
    } catch (error) {
      console.error('Error fetching quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async () => {
    if (!quiz || !user) return;

    try {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .insert({
          quiz_id: quiz.id,
          user_id: user.id,
          status: 'in_progress'
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentAttempt({ ...data, answers: {} });
      setAnswers({});
      setCurrentQuestionIndex(0);
      if (quiz.time_limit_minutes) {
        setTimeRemaining(quiz.time_limit_minutes * 60);
      }
    } catch (error: any) {
      toast({ title: 'Error starting quiz', description: error.message, variant: 'destructive' });
    }
  };

  const handleAnswer = (questionId: string, answer: string) => {
    const newAnswers = { ...answers, [questionId]: answer };
    setAnswers(newAnswers);

    // Auto-save answers
    if (currentAttempt) {
      supabase
        .from('quiz_attempts')
        .update({ answers: newAnswers })
        .eq('id', currentAttempt.id);
    }
  };

  const handleSubmit = async () => {
    if (!currentAttempt || !quiz) return;

    try {
      // Get correct answers
      const { data: questionsWithAnswers } = await supabase
        .from('quiz_questions')
        .select('id, correct_answer, points, question_type')
        .eq('quiz_id', quiz.id);

      let totalPoints = 0;
      let earnedPoints = 0;
      let hasEssayQuestions = false;
      let essayPoints = 0;

      questionsWithAnswers?.forEach(q => {
        totalPoints += q.points;
        
        // Essay questions are not auto-graded
        if (q.question_type === 'essay') {
          hasEssayQuestions = true;
          essayPoints += q.points;
        } else {
          // Auto-grade multiple choice and short answer
          if (answers[q.id]?.toLowerCase().trim() === q.correct_answer.toLowerCase().trim()) {
            earnedPoints += q.points;
          }
        }
      });

      // Calculate partial score (excluding essay points from calculation for now)
      const autoGradedTotal = totalPoints - essayPoints;
      const autoGradedScore = autoGradedTotal > 0 ? Math.round((earnedPoints / autoGradedTotal) * 100) : 0;
      
      // If there are essay questions, mark as pending_review
      const status = hasEssayQuestions ? 'pending_review' : 'completed';
      const scorePercentage = hasEssayQuestions ? null : (totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0);
      const passed = scorePercentage !== null && scorePercentage >= quiz.passing_score;

      const { error } = await supabase
        .from('quiz_attempts')
        .update({
          submitted_at: new Date().toISOString(),
          score: scorePercentage,
          status,
          answers
        })
        .eq('id', currentAttempt.id);

      if (error) throw error;

      if (hasEssayQuestions) {
        setResults({ 
          score: autoGradedScore, 
          passed: false, 
          total: totalPoints,
          pendingReview: true,
          essayPoints
        });
      } else {
        setResults({ score: scorePercentage!, passed, total: totalPoints, pendingReview: false, essayPoints: 0 });
      }
      
      setShowResults(true);
      setCurrentAttempt(null);
      setTimeRemaining(null);

      // Check for badge achievements after quiz completion (only if no essays pending)
      if (user && !hasEssayQuestions) {
        checkAndAwardBadges(user.id);
      }
    } catch (error: any) {
      toast({ title: 'Error submitting quiz', description: error.message, variant: 'destructive' });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div className="text-center py-8">Loading quiz...</div>;
  }

  if (!quiz) {
    return <div className="text-center py-8">Quiz not found</div>;
  }

  if (showResults && results) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className={results.pendingReview ? 'border-warning' : results.passed ? 'border-green-500' : 'border-red-500'}>
          <CardContent className="py-12 text-center">
            {results.pendingReview ? (
              <>
                <FileText className="h-16 w-16 mx-auto text-warning mb-4" />
                <h2 className="text-2xl font-bold mb-2">Quiz Submitted</h2>
                <p className="text-muted-foreground mb-4">
                  Your quiz contains essay questions that require manual grading.
                </p>
                <Badge className="bg-warning text-warning-foreground mb-4">
                  Pending Review
                </Badge>
                <p className="text-sm text-muted-foreground mt-2">
                  Auto-graded questions score: {results.score}%
                </p>
                <p className="text-xs text-muted-foreground">
                  Essay questions ({results.essayPoints} points) will be graded by your instructor.
                </p>
              </>
            ) : results.passed ? (
              <>
                <Trophy className="h-16 w-16 mx-auto text-green-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Congratulations!</h2>
                <p className="text-4xl font-bold mb-4">{results.score}%</p>
                <Badge className="bg-green-500">Passed</Badge>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 mx-auto text-red-500 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Keep Trying!</h2>
                <p className="text-4xl font-bold mb-4">{results.score}%</p>
                <Badge className="bg-red-500">Not Passed</Badge>
              </>
            )}
            
            {!results.pendingReview && (
              <p className="text-muted-foreground mt-4">
                Required: {quiz.passing_score}% to pass
              </p>
            )}
            
            <div className="flex gap-4 justify-center mt-6">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Back to Course
              </Button>
              {!results.passed && !results.pendingReview && previousAttempts.length < quiz.max_attempts && (
                <Button onClick={() => {
                  setShowResults(false);
                  setResults(null);
                  startQuiz();
                }}>
                  Try Again
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentAttempt) {
    const attemptsRemaining = quiz.max_attempts - previousAttempts.length;
    
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{quiz.title}</CardTitle>
            <CardDescription>{quiz.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-muted rounded-lg">
                <Clock className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium">{quiz.time_limit_minutes || 'No'} min</p>
                <p className="text-sm text-muted-foreground">Time Limit</p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <CheckCircle className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium">{questions.length}</p>
                <p className="text-sm text-muted-foreground">Questions</p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <AlertCircle className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium">{quiz.passing_score}%</p>
                <p className="text-sm text-muted-foreground">To Pass</p>
              </div>
            </div>

            {previousAttempts.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Previous Attempts</h4>
                <div className="space-y-2">
                  {previousAttempts.map((attempt, index) => (
                    <div key={attempt.id} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                      <span>Attempt {previousAttempts.length - index}</span>
                      <Badge variant={(attempt.score || 0) >= quiz.passing_score ? 'default' : 'secondary'}>
                        {attempt.score}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {attemptsRemaining > 0 ? (
              <Button onClick={startQuiz} className="w-full" size="lg">
                {previousAttempts.length > 0 ? 'Retry Quiz' : 'Start Quiz'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <p className="text-center text-muted-foreground">
                You have used all {quiz.max_attempts} attempts
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">{quiz.title}</h2>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestionIndex + 1} of {questions.length}
          </p>
        </div>
        {timeRemaining !== null && (
          <Badge variant={timeRemaining < 60 ? 'destructive' : 'secondary'} className="text-lg px-4 py-2">
            <Clock className="h-4 w-4 mr-2" />
            {formatTime(timeRemaining)}
          </Badge>
        )}
      </div>

      <Progress value={progress} className="h-2" />

      {/* Question */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <h3 className="text-lg font-medium">{currentQuestion.question_text}</h3>
              <Badge variant="outline">{currentQuestion.points} pts</Badge>
            </div>

            {currentQuestion.question_type === 'multiple_choice' ? (
              <RadioGroup
                value={answers[currentQuestion.id] || ''}
                onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
              >
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            ) : currentQuestion.question_type === 'essay' ? (
              <div className="space-y-2">
                <Textarea
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Write your essay response here..."
                  className="min-h-[200px]"
                  rows={8}
                />
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  This essay will be graded by your instructor
                </p>
              </div>
            ) : (
              <Input
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                placeholder="Type your answer..."
                className="text-lg"
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          disabled={currentQuestionIndex === 0}
          onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        {currentQuestionIndex < questions.length - 1 ? (
          <Button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}>
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button onClick={handleSubmit}>
            Submit Quiz
            <CheckCircle className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>

      {/* Question navigator */}
      <div className="flex flex-wrap gap-2 justify-center">
        {questions.map((q, index) => (
          <Button
            key={q.id}
            variant={answers[q.id] ? 'default' : 'outline'}
            size="sm"
            className={`w-10 h-10 ${currentQuestionIndex === index ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setCurrentQuestionIndex(index)}
          >
            {index + 1}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default TakeQuiz;
