import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useFileUpload } from '@/hooks/useFileUpload';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, differenceInDays } from 'date-fns';
import { 
  FileText, Clock, Calendar, CheckCircle2, AlertCircle, 
  Upload, Loader2, BookOpen, Award, Paperclip, X, Download
} from 'lucide-react';

interface Assignment {
  id: string;
  title: string;
  description: string;
  due_date: string;
  max_score: number;
  course_id: string;
  courses: {
    title: string;
  };
}

interface Submission {
  id: string;
  assignment_id: string;
  content: string;
  file_url: string;
  submitted_at: string;
  score: number | null;
  feedback: string | null;
  graded_at: string | null;
}

export default function Assignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();
  const { uploadFile, uploading, getSignedUrl } = useFileUpload();

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch assignments for enrolled courses
    const { data: enrollments } = await supabase
      .from('course_enrollments')
      .select('course_id')
      .eq('user_id', user?.id);

    if (enrollments && enrollments.length > 0) {
      const courseIds = enrollments.map(e => e.course_id);
      
      const { data: assignmentsData } = await supabase
        .from('assignments')
        .select(`
          *,
          courses (title)
        `)
        .in('course_id', courseIds)
        .order('due_date', { ascending: true });

      if (assignmentsData) {
        setAssignments(assignmentsData);
      }
    }

    // Fetch submissions
    const { data: submissionsData } = await supabase
      .from('assignment_submissions')
      .select('*')
      .eq('user_id', user?.id);

    if (submissionsData) {
      setSubmissions(submissionsData);
    }

    setLoading(false);
  };

  const getSubmission = (assignmentId: string) => {
    return submissions.find(s => s.assignment_id === assignmentId);
  };

  const handleSubmit = async () => {
    if (!selectedAssignment || !user || (!submissionContent.trim() && !selectedFile)) return;

    setSubmitting(true);
    
    let fileUrl: string | null = null;
    
    // Upload file if selected
    if (selectedFile) {
      fileUrl = await uploadFile(selectedFile, 'assignment-submissions', selectedAssignment.id);
      if (!fileUrl && selectedFile) {
        setSubmitting(false);
        return; // Upload failed, toast already shown
      }
    }
    
    const { error } = await supabase
      .from('assignment_submissions')
      .upsert({
        assignment_id: selectedAssignment.id,
        user_id: user.id,
        content: submissionContent,
        file_url: fileUrl,
        submitted_at: new Date().toISOString()
      }, { onConflict: 'assignment_id,user_id' });

    setSubmitting(false);

    if (error) {
      toast({
        title: 'Submission Failed',
        description: error.message,
        variant: 'destructive'
      });
    } else {
      toast({
        title: 'Submitted Successfully!',
        description: 'Your assignment has been submitted.'
      });
      setDialogOpen(false);
      setSubmissionContent('');
      setSelectedFile(null);
      fetchData();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File Too Large',
          description: 'Maximum file size is 10MB.',
          variant: 'destructive'
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleDownloadFile = async (fileUrl: string) => {
    const signedUrl = await getSignedUrl('assignment-submissions', fileUrl);
    if (signedUrl) {
      window.open(signedUrl, '_blank');
    }
  };

  const getStatusBadge = (assignment: Assignment) => {
    const submission = getSubmission(assignment.id);
    const isOverdue = assignment.due_date && isPast(new Date(assignment.due_date));

    if (submission?.graded_at) {
      return (
        <Badge className="bg-success/20 text-success border-success/30">
          <Award className="h-3 w-3 mr-1" />
          Graded: {submission.score}/{assignment.max_score}
        </Badge>
      );
    }
    if (submission) {
      return (
        <Badge className="bg-primary/20 text-primary border-primary/30">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Submitted
        </Badge>
      );
    }
    if (isOverdue) {
      return (
        <Badge variant="destructive">
          <AlertCircle className="h-3 w-3 mr-1" />
          Overdue
        </Badge>
      );
    }
    return (
      <Badge variant="outline">
        <Clock className="h-3 w-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const getDaysLeft = (dueDate: string) => {
    const days = differenceInDays(new Date(dueDate), new Date());
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due today';
    if (days === 1) return '1 day left';
    return `${days} days left`;
  };

  const pendingAssignments = assignments.filter(a => !getSubmission(a.id));
  const submittedAssignments = assignments.filter(a => getSubmission(a.id));

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Assignments</h1>
        <p className="text-muted-foreground mt-1">View and submit your course assignments</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList>
          <TabsTrigger value="pending" className="gap-2">
            <Clock className="h-4 w-4" />
            Pending ({pendingAssignments.length})
          </TabsTrigger>
          <TabsTrigger value="submitted" className="gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Submitted ({submittedAssignments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pendingAssignments.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <CheckCircle2 className="h-16 w-16 text-success/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground">You have no pending assignments.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {pendingAssignments.map((assignment) => (
                <Card key={assignment.id} className="border-border/50 hover:border-primary/30 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{assignment.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4" />
                          {assignment.courses?.title}
                        </CardDescription>
                      </div>
                      {getStatusBadge(assignment)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm mb-4">
                      {assignment.description || 'No description provided'}
                    </p>
                    <div className="flex items-center gap-4 text-sm">
                      {assignment.due_date && (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          <span>{format(new Date(assignment.due_date), 'MMM dd, yyyy')}</span>
                          <span className="text-warning ml-2">({getDaysLeft(assignment.due_date)})</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Award className="h-4 w-4" />
                        <span>{assignment.max_score} points</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Dialog open={dialogOpen && selectedAssignment?.id === assignment.id} onOpenChange={(open) => {
                      setDialogOpen(open);
                      if (open) {
                        setSelectedAssignment(assignment);
                        setSubmissionContent('');
                      }
                    }}>
                      <DialogTrigger asChild>
                        <Button>
                          <Upload className="h-4 w-4 mr-2" />
                          Submit Assignment
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Submit Assignment</DialogTitle>
                          <DialogDescription>
                            {assignment.title} - {assignment.courses?.title}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label htmlFor="submission">Your Answer</Label>
                            <Textarea
                              id="submission"
                              placeholder="Enter your submission here..."
                              value={submissionContent}
                              onChange={(e) => setSubmissionContent(e.target.value)}
                              className="min-h-[150px]"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Attach File (optional)</Label>
                            <div className="flex items-center gap-2">
                              <Input
                                ref={fileInputRef}
                                type="file"
                                onChange={handleFileSelect}
                                className="hidden"
                                accept=".pdf,.doc,.docx,.txt,.zip,.png,.jpg,.jpeg"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full justify-start"
                              >
                                <Paperclip className="h-4 w-4 mr-2" />
                                {selectedFile ? selectedFile.name : 'Choose file...'}
                              </Button>
                              {selectedFile && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setSelectedFile(null)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Supported: PDF, DOC, DOCX, TXT, ZIP, PNG, JPG (max 10MB)
                            </p>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => {
                            setDialogOpen(false);
                            setSelectedFile(null);
                          }}>
                            Cancel
                          </Button>
                          <Button onClick={handleSubmit} disabled={submitting || uploading || (!submissionContent.trim() && !selectedFile)}>
                            {(submitting || uploading) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                            Submit
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="submitted">
          {submittedAssignments.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Submissions Yet</h3>
                <p className="text-muted-foreground">You haven't submitted any assignments.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {submittedAssignments.map((assignment) => {
                const submission = getSubmission(assignment.id);
                return (
                  <Card key={assignment.id} className="border-border/50">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <CardTitle className="text-lg">{assignment.title}</CardTitle>
                          <CardDescription className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4" />
                            {assignment.courses?.title}
                          </CardDescription>
                        </div>
                        {getStatusBadge(assignment)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {submission?.content && (
                          <div>
                            <h4 className="text-sm font-medium text-foreground mb-1">Your Submission</h4>
                            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
                              {submission.content}
                            </p>
                          </div>
                        )}
                        {submission?.file_url && (
                          <div>
                            <h4 className="text-sm font-medium text-foreground mb-1">Attached File</h4>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadFile(submission.file_url)}
                              className="gap-2"
                            >
                              <Download className="h-4 w-4" />
                              Download Attachment
                            </Button>
                          </div>
                        )}
                        {submission?.submitted_at && (
                          <p className="text-xs text-muted-foreground">
                            Submitted on {format(new Date(submission.submitted_at), 'MMM dd, yyyy at hh:mm a')}
                          </p>
                        )}
                        {submission?.feedback && (
                          <div>
                            <h4 className="text-sm font-medium text-foreground mb-1">Instructor Feedback</h4>
                            <p className="text-sm text-muted-foreground bg-primary/5 p-3 rounded-lg border border-primary/20">
                              {submission.feedback}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
