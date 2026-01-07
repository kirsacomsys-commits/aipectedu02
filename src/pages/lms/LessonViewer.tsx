import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useAchievements } from '@/hooks/useAchievements';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  ChevronLeft, ChevronRight, Play, Pause, CheckCircle2, Circle, 
  Clock, BookOpen, FileText, Loader2, Video 
} from 'lucide-react';

interface Course {
  id: string;
  title: string;
  description: string;
}

interface Lesson {
  id: string;
  title: string;
  description: string;
  video_url: string;
  content: string;
  order_index: number;
  duration_minutes: number;
}

interface LessonProgress {
  lesson_id: string;
  completed: boolean;
}

export default function LessonViewer() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { checkAndAwardBadges, sendCourseCompletionNotification } = useAchievements();

  useEffect(() => {
    if (courseId) {
      fetchCourseData();
    }
  }, [courseId]);

  const fetchCourseData = async () => {
    setLoading(true);
    
    // Fetch course
    const { data: courseData } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();
    
    if (courseData) {
      setCourse(courseData);
    }

    // Fetch lessons
    const { data: lessonsData } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true });

    if (lessonsData && lessonsData.length > 0) {
      setLessons(lessonsData);
      setCurrentLesson(lessonsData[0]);
    }

    // Fetch progress
    if (user) {
      const { data: progressData } = await supabase
        .from('lesson_progress')
        .select('lesson_id, completed')
        .eq('user_id', user.id);

      if (progressData) {
        setProgress(progressData);
      }
    }

    setLoading(false);
  };

  const markAsComplete = async (lessonId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString()
      }, { onConflict: 'user_id,lesson_id' });

    if (!error) {
      setProgress(prev => {
        const existing = prev.find(p => p.lesson_id === lessonId);
        if (existing) {
          return prev.map(p => p.lesson_id === lessonId ? { ...p, completed: true } : p);
        }
        return [...prev, { lesson_id: lessonId, completed: true }];
      });
      toast({
        title: 'Progress Saved',
        description: 'Lesson marked as complete!'
      });
      
      // Update course enrollment progress
      const completedCount = progress.filter(p => p.completed).length + 1;
      const progressPercentage = Math.round((completedCount / lessons.length) * 100);
      const isNowComplete = progressPercentage === 100;
      
      await supabase
        .from('course_enrollments')
        .update({ 
          progress_percentage: progressPercentage,
          ...(isNowComplete ? { completed_at: new Date().toISOString() } : {})
        })
        .eq('user_id', user.id)
        .eq('course_id', courseId);

      // Check for achievements and send notifications
      if (isNowComplete && course) {
        toast({
          title: '🎉 Course Completed!',
          description: `Congratulations on completing ${course.title}!`
        });
        
        // Send course completion email
        sendCourseCompletionNotification(user.id, course.title);
      }

      // Check for badge achievements
      checkAndAwardBadges(user.id);
    }
  };

  const isLessonComplete = (lessonId: string) => {
    return progress.some(p => p.lesson_id === lessonId && p.completed);
  };

  const goToNextLesson = () => {
    if (!currentLesson) return;
    const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex < lessons.length - 1) {
      setCurrentLesson(lessons[currentIndex + 1]);
    }
  };

  const goToPrevLesson = () => {
    if (!currentLesson) return;
    const currentIndex = lessons.findIndex(l => l.id === currentLesson.id);
    if (currentIndex > 0) {
      setCurrentLesson(lessons[currentIndex - 1]);
    }
  };

  const currentIndex = currentLesson ? lessons.findIndex(l => l.id === currentLesson.id) : -1;
  const completedLessons = progress.filter(p => p.completed).length;
  const overallProgress = lessons.length > 0 ? Math.round((completedLessons / lessons.length) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <Card className="border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <BookOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Course Not Found</h3>
          <p className="text-muted-foreground mb-4">The course you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/lms/courses')}>Browse Courses</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/lms/courses')}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{course.title}</h1>
          <div className="flex items-center gap-3 mt-1">
            <Badge variant="secondary">{overallProgress}% Complete</Badge>
            <span className="text-sm text-muted-foreground">
              {completedLessons} of {lessons.length} lessons
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Video/Content Player */}
        <div className="lg:col-span-3 space-y-4">
          {currentLesson ? (
            <>
              {/* Video Player */}
              <Card className="border-border/50 overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-background to-muted relative">
                  {currentLesson.video_url ? (
                    <iframe
                      src={currentLesson.video_url}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <Video className="h-20 w-20 text-muted-foreground/30 mb-4" />
                      <p className="text-muted-foreground">No video available for this lesson</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Lesson Info */}
              <Card className="border-border/50">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{currentLesson.title}</CardTitle>
                      <CardDescription className="mt-2">
                        {currentLesson.description || 'No description available'}
                      </CardDescription>
                    </div>
                    {currentLesson.duration_minutes && (
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        {currentLesson.duration_minutes} min
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                {currentLesson.content && (
                  <CardContent>
                    <Separator className="mb-4" />
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <h4 className="flex items-center gap-2 text-foreground">
                        <FileText className="h-4 w-4" />
                        Lesson Content
                      </h4>
                      <div className="mt-3 text-muted-foreground whitespace-pre-wrap">
                        {currentLesson.content}
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <Button 
                  variant="outline" 
                  onClick={goToPrevLesson}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>
                
                {!isLessonComplete(currentLesson.id) ? (
                  <Button onClick={() => markAsComplete(currentLesson.id)}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as Complete
                  </Button>
                ) : (
                  <Badge className="bg-success/20 text-success border-success/30">
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Completed
                  </Badge>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={goToNextLesson}
                  disabled={currentIndex === lessons.length - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </>
          ) : (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No Lessons Available</h3>
                <p className="text-muted-foreground">This course doesn't have any lessons yet.</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Lesson List Sidebar */}
        <div className="lg:col-span-1">
          <Card className="border-border/50 sticky top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Course Content</CardTitle>
              <CardDescription>{lessons.length} lessons</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[500px]">
                <div className="space-y-1 p-4 pt-0">
                  {lessons.map((lesson, index) => {
                    const isComplete = isLessonComplete(lesson.id);
                    const isCurrent = currentLesson?.id === lesson.id;
                    
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => setCurrentLesson(lesson)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          isCurrent 
                            ? 'bg-primary/10 border border-primary/30' 
                            : 'hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5">
                            {isComplete ? (
                              <CheckCircle2 className="h-5 w-5 text-success" />
                            ) : (
                              <Circle className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium truncate ${
                              isCurrent ? 'text-primary' : 'text-foreground'
                            }`}>
                              {index + 1}. {lesson.title}
                            </p>
                            {lesson.duration_minutes && (
                              <p className="text-xs text-muted-foreground mt-1">
                                {lesson.duration_minutes} min
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
