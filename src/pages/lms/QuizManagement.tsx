import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, Trash2, Clock, Target, FileQuestion, 
  CheckCircle, Play, Edit, Eye, Save, GripVertical, FileText, Library
} from 'lucide-react';
import QuestionBankPicker from '@/components/lms/QuestionBankPicker';
import { useDragReorder } from '@/hooks/useDragReorder';

interface Quiz {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  time_limit_minutes: number | null;
  max_attempts: number;
  passing_score: number;
  is_published: boolean;
  created_at: string;
}

interface Question {
  id: string;
  quiz_id: string;
  question_type: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  points: number;
  order_index: number;
}

const QuizManagement = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bankPickerOpen, setBankPickerOpen] = useState(false);
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    time_limit_minutes: 30,
    max_attempts: 1,
    passing_score: 70
  });

  useEffect(() => {
    if (courseId) {
      fetchQuizzes();
    }
  }, [courseId]);

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuizzes(data || []);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuestions = async (quizId: string) => {
    try {
      const { data, error } = await supabase
        .from('quiz_questions')
        .select('*')
        .eq('quiz_id', quizId)
        .order('order_index', { ascending: true });

      if (error) throw error;
      setQuestions(data?.map(q => ({ ...q, options: (q.options as string[]) || [] })) || []);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  const handleCreateQuiz = async () => {
    if (!courseId || !newQuiz.title.trim()) return;

    try {
      const { error } = await supabase
        .from('quizzes')
        .insert({
          course_id: courseId,
          title: newQuiz.title,
          description: newQuiz.description || null,
          time_limit_minutes: newQuiz.time_limit_minutes || null,
          max_attempts: newQuiz.max_attempts,
          passing_score: newQuiz.passing_score
        });

      if (error) throw error;

      toast({ title: 'Quiz created successfully!' });
      setNewQuiz({ title: '', description: '', time_limit_minutes: 30, max_attempts: 1, passing_score: 70 });
      setDialogOpen(false);
      fetchQuizzes();
    } catch (error: any) {
      toast({ title: 'Error creating quiz', description: error.message, variant: 'destructive' });
    }
  };

  const handlePublishToggle = async (quiz: Quiz) => {
    try {
      const { error } = await supabase
        .from('quizzes')
        .update({ is_published: !quiz.is_published })
        .eq('id', quiz.id);

      if (error) throw error;
      
      toast({ title: quiz.is_published ? 'Quiz unpublished' : 'Quiz published!' });
      fetchQuizzes();
    } catch (error: any) {
      toast({ title: 'Error updating quiz', description: error.message, variant: 'destructive' });
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    try {
      const { error } = await supabase
        .from('quizzes')
        .delete()
        .eq('id', quizId);

      if (error) throw error;
      
      toast({ title: 'Quiz deleted' });
      fetchQuizzes();
    } catch (error: any) {
      toast({ title: 'Error deleting quiz', description: error.message, variant: 'destructive' });
    }
  };

  const addQuestion = async (type: 'multiple_choice' | 'short_answer' | 'essay') => {
    if (!selectedQuiz) return;

    try {
      const { error } = await supabase
        .from('quiz_questions')
        .insert({
          quiz_id: selectedQuiz.id,
          question_type: type,
          question_text: '',
          options: type === 'multiple_choice' ? ['Option A', 'Option B', 'Option C', 'Option D'] : [],
          correct_answer: type === 'essay' ? '' : '', // Essay has no "correct" answer
          points: type === 'essay' ? 10 : 1, // Essays typically worth more
          order_index: questions.length
        });

      if (error) throw error;
      fetchQuestions(selectedQuiz.id);
    } catch (error: any) {
      toast({ title: 'Error adding question', description: error.message, variant: 'destructive' });
    }
  };

  const updateQuestion = async (questionId: string, updates: Partial<Question>) => {
    try {
      const { error } = await supabase
        .from('quiz_questions')
        .update(updates)
        .eq('id', questionId);

      if (error) throw error;
      
      setQuestions(questions.map(q => q.id === questionId ? { ...q, ...updates } : q));
    } catch (error) {
      console.error('Error updating question:', error);
    }
  };

  const deleteQuestion = async (questionId: string) => {
    try {
      const { error } = await supabase
        .from('quiz_questions')
        .delete()
        .eq('id', questionId);

      if (error) throw error;
      fetchQuestions(selectedQuiz!.id);
    } catch (error: any) {
      toast({ title: 'Error deleting question', description: error.message, variant: 'destructive' });
    }
  };

  const handleReorder = useCallback(async (reordered: Question[]) => {
    setQuestions(reordered);
    // Update order_index in DB for each moved question
    const updates = reordered.map((q, i) => ({ id: q.id, order_index: i }));
    for (const { id, order_index } of updates) {
      await supabase
        .from('quiz_questions')
        .update({ order_index })
        .eq('id', id);
    }
  }, []);

  const {
    dragIndex,
    overIndex,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragLeave,
  } = useDragReorder(questions, handleReorder);

  if (selectedQuiz) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setSelectedQuiz(null)}>
            ← Back to Quizzes
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setBankPickerOpen(true)}>
              <Library className="h-4 w-4 mr-2" />
              Import from Bank
            </Button>
            <Button variant="outline" onClick={() => addQuestion('multiple_choice')}>
              <Plus className="h-4 w-4 mr-2" />
              Multiple Choice
            </Button>
            <Button variant="outline" onClick={() => addQuestion('short_answer')}>
              <Plus className="h-4 w-4 mr-2" />
              Short Answer
            </Button>
            <Button variant="outline" onClick={() => addQuestion('essay')}>
              <FileText className="h-4 w-4 mr-2" />
              Essay
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{selectedQuiz.title}</CardTitle>
            <CardDescription>{selectedQuiz.description}</CardDescription>
            <div className="flex gap-4 text-sm text-muted-foreground mt-2">
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{selectedQuiz.time_limit_minutes} min</span>
              <span className="flex items-center gap-1"><Target className="h-4 w-4" />{selectedQuiz.passing_score}% to pass</span>
              <span>{selectedQuiz.max_attempts} attempt(s)</span>
            </div>
          </CardHeader>
        </Card>

        <div className="space-y-4">
          {questions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="font-semibold mb-2">No questions yet</h3>
                <p className="text-muted-foreground">Add your first question to get started</p>
              </CardContent>
            </Card>
          ) : (
            questions.map((question, index) => (
              <Card
                key={question.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                onDragLeave={handleDragLeave}
                className={`transition-all ${
                  dragIndex === index ? "opacity-40" : ""
                } ${
                  overIndex === index && dragIndex !== index
                    ? "border-primary border-2 scale-[1.01]"
                    : ""
                }`}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                      <Badge variant="outline">{index + 1}</Badge>
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <Label>Question</Label>
                          <Textarea
                            value={question.question_text}
                            onChange={(e) => updateQuestion(question.id, { question_text: e.target.value })}
                            placeholder="Enter your question..."
                            className="mt-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={question.question_type === 'essay' ? 'secondary' : 'outline'}>
                            {question.question_type === 'multiple_choice' 
                              ? 'Multiple Choice' 
                              : question.question_type === 'essay' 
                              ? 'Essay (Manual Grading)' 
                              : 'Short Answer'}
                          </Badge>
                          <Button variant="ghost" size="icon" onClick={() => deleteQuestion(question.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>

                      {question.question_type === 'multiple_choice' && (
                        <div className="grid grid-cols-2 gap-2">
                          {question.options.map((option, optIndex) => (
                            <div key={optIndex} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${question.id}`}
                                checked={question.correct_answer === option}
                                onChange={() => updateQuestion(question.id, { correct_answer: option })}
                              />
                              <Input
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [...question.options];
                                  newOptions[optIndex] = e.target.value;
                                  updateQuestion(question.id, { options: newOptions });
                                }}
                                placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {question.question_type === 'short_answer' && (
                        <div>
                          <Label>Correct Answer</Label>
                          <Input
                            value={question.correct_answer}
                            onChange={(e) => updateQuestion(question.id, { correct_answer: e.target.value })}
                            placeholder="Enter the correct answer..."
                            className="mt-1"
                          />
                        </div>
                      )}

                      {question.question_type === 'essay' && (
                        <div className="space-y-2">
                          <Label>Grading Guidelines (for instructors)</Label>
                          <Textarea
                            value={question.correct_answer}
                            onChange={(e) => updateQuestion(question.id, { correct_answer: e.target.value })}
                            placeholder="Enter grading rubric or guidelines for this essay question..."
                            className="mt-1"
                            rows={3}
                          />
                          <p className="text-xs text-muted-foreground">
                            Essay questions require manual or AI-assisted grading. These guidelines will help with grading.
                          </p>
                        </div>
                      )}

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Label>Points:</Label>
                          <Input
                            type="number"
                            min="1"
                            value={question.points}
                            onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })}
                            className="w-20"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Question Bank Picker Dialog */}
        <QuestionBankPicker
          open={bankPickerOpen}
          onOpenChange={setBankPickerOpen}
          quizId={selectedQuiz.id}
          existingQuestionCount={questions.length}
          onQuestionsAdded={() => fetchQuestions(selectedQuiz.id)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Quiz Management</h2>
          <p className="text-muted-foreground">Create and manage quizzes for your course</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Quiz</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input
                  value={newQuiz.title}
                  onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                  placeholder="Quiz title"
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={newQuiz.description}
                  onChange={(e) => setNewQuiz({ ...newQuiz, description: e.target.value })}
                  placeholder="Optional description"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Time Limit (min)</Label>
                  <Input
                    type="number"
                    value={newQuiz.time_limit_minutes}
                    onChange={(e) => setNewQuiz({ ...newQuiz, time_limit_minutes: parseInt(e.target.value) || 30 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Attempts</Label>
                  <Input
                    type="number"
                    min="1"
                    value={newQuiz.max_attempts}
                    onChange={(e) => setNewQuiz({ ...newQuiz, max_attempts: parseInt(e.target.value) || 1 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Passing Score (%)</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={newQuiz.passing_score}
                    onChange={(e) => setNewQuiz({ ...newQuiz, passing_score: parseInt(e.target.value) || 70 })}
                  />
                </div>
              </div>
              <Button onClick={handleCreateQuiz} className="w-full">Create Quiz</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading quizzes...</div>
      ) : quizzes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No quizzes yet</h3>
            <p className="text-muted-foreground mb-4">Create your first quiz to assess student learning</p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Quiz
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quizzes.map(quiz => (
            <Card key={quiz.id}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileQuestion className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{quiz.title}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {quiz.time_limit_minutes && <span><Clock className="h-3 w-3 inline mr-1" />{quiz.time_limit_minutes} min</span>}
                        <span><Target className="h-3 w-3 inline mr-1" />{quiz.passing_score}% to pass</span>
                        <span>{quiz.max_attempts} attempt(s)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={quiz.is_published ? 'default' : 'secondary'}>
                      {quiz.is_published ? 'Published' : 'Draft'}
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setSelectedQuiz(quiz);
                        fetchQuestions(quiz.id);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePublishToggle(quiz)}
                    >
                      {quiz.is_published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteQuiz(quiz.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizManagement;
