import { useState, useEffect } from 'react';
import { Loader2, GraduationCap, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Course {
  id: string;
  title: string;
  category: string | null;
  difficulty_level: string | null;
}

interface Student {
  id: string;
  full_name: string;
}

interface StudentEnrollmentDialogProps {
  student: Student | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function StudentEnrollmentDialog({ 
  student, 
  open, 
  onOpenChange,
  onSuccess 
}: StudentEnrollmentDialogProps) {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);
  const [selectedCourses, setSelectedCourses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (open && student) {
      fetchCoursesAndEnrollments();
    }
  }, [open, student]);

  const fetchCoursesAndEnrollments = async () => {
    if (!student) return;
    setLoading(true);

    try {
      // Fetch all published courses
      const { data: coursesData, error: coursesError } = await supabase
        .from('courses')
        .select('id, title, category, difficulty_level')
        .eq('is_published', true)
        .order('title');

      if (coursesError) throw coursesError;
      setCourses(coursesData || []);

      // Fetch student's existing enrollments
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('course_enrollments')
        .select('course_id')
        .eq('user_id', student.id);

      if (enrollmentsError) throw enrollmentsError;
      
      const enrolledIds = enrollmentsData?.map(e => e.course_id) || [];
      setEnrolledCourseIds(enrolledIds);
      setSelectedCourses([]);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load courses',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!student || selectedCourses.length === 0) return;
    setEnrolling(true);

    try {
      const enrollments = selectedCourses.map(courseId => ({
        user_id: student.id,
        course_id: courseId,
        progress_percentage: 0,
      }));

      const { error } = await supabase
        .from('course_enrollments')
        .insert(enrollments);

      if (error) throw error;

      toast({
        title: 'Enrollment Successful',
        description: `${student.full_name} has been enrolled in ${selectedCourses.length} course(s).`,
      });

      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to enroll student',
        variant: 'destructive',
      });
    } finally {
      setEnrolling(false);
    }
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourses(prev =>
      prev.includes(courseId)
        ? prev.filter(id => id !== courseId)
        : [...prev, courseId]
    );
  };

  const availableCourses = courses.filter(c => !enrolledCourseIds.includes(c.id));

  if (!student) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Enroll Student
          </DialogTitle>
          <DialogDescription>
            Select courses to enroll <strong>{student.full_name}</strong> in.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {enrolledCourseIds.length > 0 && (
              <div className="mb-4">
                <Label className="text-xs text-muted-foreground mb-2 block">
                  Currently enrolled in {enrolledCourseIds.length} course(s)
                </Label>
              </div>
            )}

            <ScrollArea className="max-h-[300px] pr-4">
              {availableCourses.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <GraduationCap className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No available courses to enroll in</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableCourses.map(course => (
                    <div
                      key={course.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                        selectedCourses.includes(course.id)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-muted/50'
                      }`}
                      onClick={() => toggleCourse(course.id)}
                    >
                      <Checkbox
                        checked={selectedCourses.includes(course.id)}
                        onCheckedChange={() => toggleCourse(course.id)}
                        className="mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{course.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {course.category && (
                            <Badge variant="secondary" className="text-xs">
                              {course.category}
                            </Badge>
                          )}
                          {course.difficulty_level && (
                            <Badge variant="outline" className="text-xs">
                              {course.difficulty_level}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <div className="flex gap-2 mt-4 pt-4 border-t">
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1" 
                onClick={handleEnroll}
                disabled={selectedCourses.length === 0 || enrolling}
              >
                {enrolling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Enroll ({selectedCourses.length})
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
