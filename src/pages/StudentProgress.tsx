import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, CheckCircle, Clock, Award, TrendingUp, GraduationCap, FileText, FileQuestion, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { generateCertificate } from '@/utils/certificateGenerator';
import { toast } from 'sonner';

interface EnrolledCourse {
  id: string;
  course_id: string;
  progress_percentage: number;
  enrolled_at: string;
  completed_at: string | null;
  courses: {
    id: string;
    title: string;
    description: string;
    category: string;
    thumbnail_url: string;
    duration_hours: number;
  };
}

interface LessonProgress {
  id: string;
  lesson_id: string;
  completed: boolean;
  completed_at: string | null;
  lessons: {
    id: string;
    title: string;
    course_id: string;
    duration_minutes: number;
  };
}

interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  submitted_at: string;
  score: number | null;
  feedback: string | null;
  assignments: {
    id: string;
    title: string;
    max_score: number;
    due_date: string;
    courses: {
      title: string;
    };
  };
}

interface QuizAttempt {
  id: string;
  quiz_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  status: string;
  quizzes: {
    title: string;
    passing_score: number;
    courses: {
      title: string;
    };
  };
}

export default function StudentProgress() {
  const { user } = useAuth();
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStudentData();
    }
  }, [user]);

  const fetchStudentData = async () => {
    if (!user) return;
    
    setLoading(true);
    
    // Fetch enrolled courses
    const { data: coursesData } = await supabase
      .from('course_enrollments')
      .select(`
        id,
        course_id,
        progress_percentage,
        enrolled_at,
        completed_at,
        courses (
          id,
          title,
          description,
          category,
          thumbnail_url,
          duration_hours
        )
      `)
      .eq('user_id', user.id);
    
    // Fetch lesson progress
    const { data: lessonsData } = await supabase
      .from('lesson_progress')
      .select(`
        id,
        lesson_id,
        completed,
        completed_at,
        lessons (
          id,
          title,
          course_id,
          duration_minutes
        )
      `)
      .eq('user_id', user.id);
    
    // Fetch assignment submissions
    const { data: submissionsData } = await supabase
      .from('assignment_submissions')
      .select(`
        id,
        assignment_id,
        submitted_at,
        score,
        feedback,
        assignments (
          id,
          title,
          max_score,
          due_date,
          courses (
            title
          )
        )
      `)
      .eq('user_id', user.id);
    
    // Fetch quiz attempts
    const { data: quizData } = await supabase
      .from('quiz_attempts')
      .select(`
        id,
        quiz_id,
        started_at,
        submitted_at,
        score,
        status,
        quizzes (
          title,
          passing_score,
          courses (
            title
          )
        )
      `)
      .eq('user_id', user.id)
      .eq('status', 'completed');

    setEnrolledCourses((coursesData as unknown as EnrolledCourse[]) || []);
    setLessonProgress((lessonsData as unknown as LessonProgress[]) || []);
    setSubmissions((submissionsData as unknown as AssignmentSubmission[]) || []);
    setQuizAttempts((quizData as unknown as QuizAttempt[]) || []);
    setLoading(false);
  };

  const completedCourses = enrolledCourses.filter(c => c.completed_at);
  const completedLessons = lessonProgress.filter(l => l.completed);
  const gradedSubmissions = submissions.filter(s => s.score !== null);
  const passedQuizzes = quizAttempts.filter(q => (q.score || 0) >= (q.quizzes?.passing_score || 70));
  const averageGrade = gradedSubmissions.length > 0
    ? gradedSubmissions.reduce((sum, s) => sum + ((s.score || 0) / (s.assignments?.max_score || 100) * 100), 0) / gradedSubmissions.length
    : 0;
  const averageQuizScore = quizAttempts.length > 0
    ? quizAttempts.reduce((sum, q) => sum + (q.score || 0), 0) / quizAttempts.length
    : 0;

  const handleDownloadCertificate = (enrollment: EnrolledCourse) => {
    if (!user || !enrollment.completed_at) return;
    
    const studentName = user.user_metadata?.full_name || user.email || 'Student';
    const completionDate = new Date(enrollment.completed_at).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    generateCertificate({
      studentName,
      courseName: enrollment.courses?.title || 'Course',
      completionDate,
      courseCategory: enrollment.courses?.category,
      courseDuration: enrollment.courses?.duration_hours
    });

    toast.success('Certificate downloaded successfully!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Progress</h1>
        <p className="text-muted-foreground">Track your learning journey and achievements</p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enrolled Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrolledCourses.length}</div>
            <p className="text-xs text-muted-foreground">
              {completedCourses.length} completed
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lessons Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedLessons.length}</div>
            <p className="text-xs text-muted-foreground">
              of {lessonProgress.length} total
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{submissions.length}</div>
            <p className="text-xs text-muted-foreground">
              {gradedSubmissions.length} graded
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Grade</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageGrade.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              across all assignments
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="courses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="courses">My Courses</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-4">
          {enrolledCourses.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <GraduationCap className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No courses yet</h3>
                <p className="text-muted-foreground mb-4">Start your learning journey by enrolling in a course</p>
                <Button asChild>
                  <Link to="/lms/courses">Browse Courses</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {enrolledCourses.map((enrollment) => (
                <Card key={enrollment.id} className="border-border/50 overflow-hidden">
                  {enrollment.courses?.thumbnail_url && (
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={enrollment.courses.thumbnail_url} 
                        alt={enrollment.courses.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{enrollment.courses?.category}</Badge>
                      {enrollment.completed_at && (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                          Completed
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{enrollment.courses?.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{enrollment.progress_percentage || 0}%</span>
                      </div>
                      <Progress value={enrollment.progress_percentage || 0} className="h-2" />
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>{enrollment.courses?.duration_hours} hours</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button asChild variant="outline" className="w-full">
                        <Link to={`/lms/courses/${enrollment.course_id}`}>
                          {enrollment.completed_at ? 'Review Course' : 'Continue Learning'}
                        </Link>
                      </Button>
                      {enrollment.completed_at && (
                        <Button 
                          onClick={() => handleDownloadCertificate(enrollment)}
                          className="w-full gap-2"
                          variant="default"
                        >
                          <Download className="h-4 w-4" />
                          Download Certificate
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          {submissions.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No submissions yet</h3>
                <p className="text-muted-foreground">Complete assignments to see your grades here</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Assignment Grades</CardTitle>
                <CardDescription>Your submitted assignments and scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <div 
                      key={submission.id} 
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{submission.assignments?.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {submission.assignments?.courses?.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        {submission.score !== null ? (
                          <div className="space-y-1">
                            <Badge 
                              variant={
                                (submission.score / (submission.assignments?.max_score || 100)) >= 0.7 
                                  ? 'default' 
                                  : 'destructive'
                              }
                              className="text-lg px-3 py-1"
                            >
                              {submission.score}/{submission.assignments?.max_score}
                            </Badge>
                            {submission.feedback && (
                              <p className="text-xs text-muted-foreground max-w-[200px] truncate">
                                {submission.feedback}
                              </p>
                            )}
                          </div>
                        ) : (
                          <Badge variant="outline">Pending</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4">
          {quizAttempts.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileQuestion className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No quiz attempts yet</h3>
                <p className="text-muted-foreground">Take quizzes to see your scores here</p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border/50">
              <CardHeader>
                <CardTitle>Quiz Results</CardTitle>
                <CardDescription>
                  {passedQuizzes.length} of {quizAttempts.length} quizzes passed • Average: {averageQuizScore.toFixed(1)}%
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {quizAttempts.map((attempt) => (
                    <div 
                      key={attempt.id} 
                      className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border/50"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{attempt.quizzes?.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {attempt.quizzes?.courses?.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Completed: {attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={
                            (attempt.score || 0) >= (attempt.quizzes?.passing_score || 70)
                              ? 'default' 
                              : 'destructive'
                          }
                          className="text-lg px-3 py-1"
                        >
                          {attempt.score}%
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          Passing: {attempt.quizzes?.passing_score}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {completedCourses.length > 0 && (
              <Card className="border-border/50 bg-gradient-to-br from-yellow-500/10 to-orange-500/10">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="p-3 rounded-full bg-yellow-500/20">
                    <Award className="h-8 w-8 text-yellow-500" />
                  </div>
                  <div>
                    <p className="font-semibold">Course Completion</p>
                    <p className="text-sm text-muted-foreground">
                      Completed {completedCourses.length} course{completedCourses.length > 1 ? 's' : ''}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            {completedLessons.length >= 10 && (
              <Card className="border-border/50 bg-gradient-to-br from-blue-500/10 to-cyan-500/10">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="p-3 rounded-full bg-blue-500/20">
                    <TrendingUp className="h-8 w-8 text-blue-500" />
                  </div>
                  <div>
                    <p className="font-semibold">Dedicated Learner</p>
                    <p className="text-sm text-muted-foreground">
                      Completed 10+ lessons
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            {averageGrade >= 90 && gradedSubmissions.length > 0 && (
              <Card className="border-border/50 bg-gradient-to-br from-green-500/10 to-emerald-500/10">
                <CardContent className="flex items-center gap-4 pt-6">
                  <div className="p-3 rounded-full bg-green-500/20">
                    <GraduationCap className="h-8 w-8 text-green-500" />
                  </div>
                  <div>
                    <p className="font-semibold">Top Performer</p>
                    <p className="text-sm text-muted-foreground">
                      90%+ average grade
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            {enrolledCourses.length === 0 && completedLessons.length === 0 && (
              <Card className="border-border/50 col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Award className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Start earning achievements</h3>
                  <p className="text-muted-foreground">Complete courses and assignments to unlock badges</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
