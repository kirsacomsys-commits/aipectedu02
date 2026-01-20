import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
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
import { useAIGrading, AIGradeResult } from '@/hooks/useAIGrading';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  Award, 
  Loader2, 
  Download, 
  MessageSquare,
  User,
  Calendar,
  BookOpen,
  Sparkles,
  ThumbsUp,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';

interface Submission {
  id: string;
  user_id: string;
  assignment_id: string;
  content: string;
  file_url: string | null;
  submitted_at: string;
  graded_at: string | null;
  score: number | null;
  feedback: string | null;
  student_name?: string;
  student_email?: string;
  assignment_title?: string;
  max_score?: number;
  course_title?: string;
}

interface Course {
  id: string;
  title: string;
}

interface Assignment {
  id: string;
  title: string;
  max_score: number;
  course_id: string;
}

export default function GradingInterface() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedAssignment, setSelectedAssignment] = useState<string>('all');
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [gradeScore, setGradeScore] = useState<string>('');
  const [gradeFeedback, setGradeFeedback] = useState<string>('');
  const [aiSuggestion, setAiSuggestion] = useState<AIGradeResult | null>(null);
  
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
      fetchSubmissions();
    }
  }, [user, selectedCourse, selectedAssignment]);

  useEffect(() => {
    if (selectedCourse !== 'all') {
      fetchAssignments(selectedCourse);
    } else {
      setAssignments([]);
      setSelectedAssignment('all');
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

  const fetchAssignments = async (courseId: string) => {
    const { data, error } = await supabase
      .from('assignments')
      .select('id, title, max_score, course_id')
      .eq('course_id', courseId);

    if (!error && data) {
      setAssignments(data);
    }
  };

  const fetchSubmissions = async () => {
    setLoading(true);
    
    // Get instructor's courses first
    const { data: instructorCourses, error: coursesError } = await supabase
      .from('courses')
      .select('id, title')
      .eq('instructor_id', user?.id);

    if (coursesError || !instructorCourses?.length) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    const courseIds = instructorCourses.map(c => c.id);
    const courseMap = Object.fromEntries(instructorCourses.map(c => [c.id, c.title]));

    // Get assignments for these courses
    let assignmentsQuery = supabase
      .from('assignments')
      .select('id, title, max_score, course_id')
      .in('course_id', courseIds);

    if (selectedCourse !== 'all') {
      assignmentsQuery = assignmentsQuery.eq('course_id', selectedCourse);
    }

    const { data: assignmentsData, error: assignmentsError } = await assignmentsQuery;

    if (assignmentsError || !assignmentsData?.length) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    const assignmentIds = assignmentsData.map(a => a.id);
    const assignmentMap = Object.fromEntries(
      assignmentsData.map(a => [a.id, { title: a.title, max_score: a.max_score, course_id: a.course_id }])
    );

    // Get submissions
    let submissionsQuery = supabase
      .from('assignment_submissions')
      .select('*')
      .in('assignment_id', assignmentIds)
      .order('submitted_at', { ascending: false });

    if (selectedAssignment !== 'all') {
      submissionsQuery = submissionsQuery.eq('assignment_id', selectedAssignment);
    }

    const { data: submissionsData, error: submissionsError } = await submissionsQuery;

    if (submissionsError) {
      console.error('Error fetching submissions:', submissionsError);
      setLoading(false);
      return;
    }

    // Get student profiles
    const userIds = [...new Set(submissionsData?.map(s => s.user_id) || [])];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .in('user_id', userIds);

    const profileMap = Object.fromEntries(
      (profiles || []).map(p => [p.user_id, { name: p.full_name, email: p.email }])
    );

    // Combine data
    const enrichedSubmissions = (submissionsData || []).map(s => ({
      ...s,
      student_name: profileMap[s.user_id]?.name || 'Unknown Student',
      student_email: profileMap[s.user_id]?.email || '',
      assignment_title: assignmentMap[s.assignment_id]?.title || 'Unknown Assignment',
      max_score: assignmentMap[s.assignment_id]?.max_score || 100,
      course_title: courseMap[assignmentMap[s.assignment_id]?.course_id] || 'Unknown Course'
    }));

    setSubmissions(enrichedSubmissions);
    setLoading(false);
  };

  const openGradingDialog = (submission: Submission) => {
    setGradingSubmission(submission);
    setGradeScore(submission.score?.toString() || '');
    setGradeFeedback(submission.feedback || '');
    setAiSuggestion(null);
  };

  const handleAIGrade = async () => {
    if (!gradingSubmission) return;
    
    const result = await gradeEssay({
      essayContent: gradingSubmission.content || '',
      assignmentTitle: gradingSubmission.assignment_title || 'Assignment',
      maxScore: gradingSubmission.max_score || 100
    });

    if (result) {
      setAiSuggestion(result);
    }
  };

  const applyAISuggestion = () => {
    if (!aiSuggestion) return;
    setGradeScore(aiSuggestion.suggestedScore.toString());
    setGradeFeedback(aiSuggestion.feedback);
  };

  const handleGradeSubmission = async () => {
    if (!gradingSubmission) return;
    
    const score = parseInt(gradeScore);
    if (isNaN(score) || score < 0 || score > (gradingSubmission.max_score || 100)) {
      toast({
        title: 'Invalid Score',
        description: `Score must be between 0 and ${gradingSubmission.max_score || 100}`,
        variant: 'destructive'
      });
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('assignment_submissions')
      .update({
        score,
        feedback: gradeFeedback,
        graded_at: new Date().toISOString()
      })
      .eq('id', gradingSubmission.id);

    if (error) {
      setSaving(false);
      toast({
        title: 'Error',
        description: 'Failed to save grade',
        variant: 'destructive'
      });
      return;
    }

    // Send email notification to student
    try {
      await supabase.functions.invoke('send-notification', {
        body: {
          type: 'grade_update',
          user_id: gradingSubmission.user_id,
          data: {
            assignment_title: gradingSubmission.assignment_title,
            course_title: gradingSubmission.course_title,
            score,
            max_score: gradingSubmission.max_score,
            feedback: gradeFeedback,
          }
        }
      });
    } catch (notificationError) {
      console.error('Failed to send notification:', notificationError);
      // Don't fail the grading just because notification failed
    }

    setSaving(false);
    toast({
      title: 'Grade Saved',
      description: 'The submission has been graded and the student notified.'
    });
    setGradingSubmission(null);
    fetchSubmissions();
  };

  const pendingSubmissions = submissions.filter(s => s.score === null);
  const gradedSubmissions = submissions.filter(s => s.score !== null);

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
          <h1 className="text-3xl font-bold text-foreground">Grading Interface</h1>
          <p className="text-muted-foreground mt-1">Review and grade student submissions</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
            <Clock className="h-4 w-4 mr-1" />
            {pendingSubmissions.length} Pending
          </Badge>
          <Badge variant="outline" className="bg-success/10 text-success border-success/30">
            <CheckCircle2 className="h-4 w-4 mr-1" />
            {gradedSubmissions.length} Graded
          </Badge>
        </div>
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
              <Label className="text-sm text-muted-foreground mb-2 block">Filter by Assignment</Label>
              <Select 
                value={selectedAssignment} 
                onValueChange={setSelectedAssignment}
                disabled={selectedCourse === 'all'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Assignments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assignments</SelectItem>
                  {assignments.map(assignment => (
                    <SelectItem key={assignment.id} value={assignment.id}>{assignment.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submissions Tabs */}
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending ({pendingSubmissions.length})
          </TabsTrigger>
          <TabsTrigger value="graded" className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Graded ({gradedSubmissions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingSubmissions.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <CheckCircle2 className="h-16 w-16 text-success/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground text-center max-w-md">
                  No pending submissions to grade right now.
                </p>
              </CardContent>
            </Card>
          ) : (
            pendingSubmissions.map(submission => (
              <SubmissionCard 
                key={submission.id} 
                submission={submission} 
                onGrade={() => openGradingDialog(submission)}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="graded" className="space-y-4">
          {gradedSubmissions.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Graded Submissions</h3>
                <p className="text-muted-foreground text-center max-w-md">
                  Grade some pending submissions to see them here.
                </p>
              </CardContent>
            </Card>
          ) : (
            gradedSubmissions.map(submission => (
              <SubmissionCard 
                key={submission.id} 
                submission={submission} 
                onGrade={() => openGradingDialog(submission)}
                isGraded
              />
            ))
          )}
        </TabsContent>
      </Tabs>

      {/* Grading Dialog */}
      <Dialog open={!!gradingSubmission} onOpenChange={() => setGradingSubmission(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" />
              Grade Submission
            </DialogTitle>
            <DialogDescription>
              {gradingSubmission?.assignment_title} - {gradingSubmission?.student_name}
            </DialogDescription>
          </DialogHeader>

          {gradingSubmission && (
            <div className="space-y-6">
              {/* Student Info */}
              <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">{gradingSubmission.student_name}</p>
                  <p className="text-sm text-muted-foreground">{gradingSubmission.student_email}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">{format(new Date(gradingSubmission.submitted_at), 'PPp')}</p>
                </div>
              </div>

              {/* Submission Content */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Submission Content</Label>
                  {gradingSubmission.content && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAIGrade}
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
                  )}
                </div>
                <div className="p-4 bg-muted/30 rounded-lg border border-border min-h-[120px]">
                  <p className="text-foreground whitespace-pre-wrap">
                    {gradingSubmission.content || 'No text content submitted.'}
                  </p>
                </div>
                {gradingSubmission.file_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={gradingSubmission.file_url} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Download Attachment
                    </a>
                  </Button>
                )}
              </div>

              {/* AI Suggestion Panel */}
              {aiSuggestion && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      <span className="font-semibold text-foreground">AI Suggestion</span>
                      <Badge 
                        variant="outline" 
                        className={
                          aiSuggestion.confidence === 'high' 
                            ? 'bg-success/10 text-success border-success/30' 
                            : aiSuggestion.confidence === 'medium'
                            ? 'bg-warning/10 text-warning border-warning/30'
                            : 'bg-muted text-muted-foreground'
                        }
                      >
                        {aiSuggestion.confidence} confidence
                      </Badge>
                    </div>
                    <Button size="sm" onClick={applyAISuggestion}>
                      Apply Suggestion
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Suggested Score</p>
                      <p className="text-2xl font-bold text-foreground">
                        {aiSuggestion.suggestedScore}/{gradingSubmission.max_score}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Percentage</p>
                      <p className="text-2xl font-bold text-foreground">
                        {Math.round((aiSuggestion.suggestedScore / (gradingSubmission.max_score || 100)) * 100)}%
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-sm font-medium text-success">
                        <ThumbsUp className="h-4 w-4" />
                        Strengths
                      </div>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {aiSuggestion.strengths.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3 w-3 mt-1 text-success shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-1 text-sm font-medium text-warning">
                        <AlertTriangle className="h-4 w-4" />
                        Areas for Improvement
                      </div>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {aiSuggestion.improvements.map((s, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <AlertTriangle className="h-3 w-3 mt-1 text-warning shrink-0" />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground italic">
                    Note: AI suggestions are meant to assist instructors. Please review and adjust as needed.
                  </div>
                </div>
              )}

              {/* Grading Form */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="score">Score (out of {gradingSubmission.max_score})</Label>
                  <Input
                    id="score"
                    type="number"
                    min="0"
                    max={gradingSubmission.max_score}
                    value={gradeScore}
                    onChange={(e) => setGradeScore(e.target.value)}
                    placeholder="Enter score"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Percentage</Label>
                  <div className="h-10 px-3 flex items-center bg-muted rounded-md">
                    <span className="font-medium">
                      {gradeScore ? Math.round((parseInt(gradeScore) / (gradingSubmission.max_score || 100)) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">Feedback</Label>
                <Textarea
                  id="feedback"
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  placeholder="Provide constructive feedback for the student..."
                  rows={4}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGradingSubmission(null)}>
              Cancel
            </Button>
            <Button onClick={handleGradeSubmission} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Grade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubmissionCard({ 
  submission, 
  onGrade, 
  isGraded = false 
}: { 
  submission: Submission; 
  onGrade: () => void; 
  isGraded?: boolean;
}) {
  return (
    <Card className="border-border/50 hover:border-primary/30 transition-colors">
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-center gap-4 flex-1">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold">{submission.student_name}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BookOpen className="h-3 w-3" />
                <span>{submission.course_title}</span>
                <span>•</span>
                <span>{submission.assignment_title}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{format(new Date(submission.submitted_at), 'MMM d, yyyy')}</span>
              </div>
              {isGraded && (
                <Badge variant="outline" className="mt-1 bg-success/10 text-success border-success/30">
                  {submission.score}/{submission.max_score} ({Math.round((submission.score! / (submission.max_score || 100)) * 100)}%)
                </Badge>
              )}
            </div>
            <Button 
              variant={isGraded ? 'outline' : 'default'} 
              size="sm"
              onClick={onGrade}
            >
              {isGraded ? (
                <>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Edit Grade
                </>
              ) : (
                <>
                  <Award className="h-4 w-4 mr-2" />
                  Grade
                </>
              )}
            </Button>
          </div>
        </div>

        {isGraded && submission.feedback && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-start gap-2">
              <MessageSquare className="h-4 w-4 text-muted-foreground mt-1" />
              <div>
                <p className="text-sm font-medium">Feedback</p>
                <p className="text-sm text-muted-foreground">{submission.feedback}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
