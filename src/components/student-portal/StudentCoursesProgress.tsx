import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Play, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";

interface Enrollment {
  id: string;
  progress_percentage: number | null;
  completed_at: string | null;
  course: {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    duration_hours: number | null;
    thumbnail_url: string | null;
  };
}

export function StudentCoursesProgress() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchEnrollments = async () => {
      const { data } = await supabase
        .from("course_enrollments")
        .select("id, progress_percentage, completed_at, course:courses(id, title, description, category, duration_hours, thumbnail_url)")
        .eq("user_id", user.id)
        .order("enrolled_at", { ascending: false });
      setEnrollments((data as any) || []);
      setLoading(false);
    };
    fetchEnrollments();
  }, [user]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No courses yet</h3>
          <p className="text-muted-foreground mt-1">Browse the course catalog to get started.</p>
          <Button className="mt-4" onClick={() => navigate("/lms/courses")}>Browse Courses</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {enrollments.map((e) => {
        const progress = e.progress_percentage ?? 0;
        const isCompleted = !!e.completed_at;
        return (
          <Card key={e.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(`/lms/courses/${e.course.id}`)}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-base truncate">{e.course.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{e.course.description}</p>
                </div>
                {isCompleted ? (
                  <Badge className="bg-success/10 text-success border-0 ml-2 shrink-0">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="ml-2 shrink-0">
                    <Play className="h-3 w-3 mr-1" /> In Progress
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                {e.course.category && <Badge variant="outline">{e.course.category}</Badge>}
                {e.course.duration_hours && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {e.course.duration_hours}h
                  </span>
                )}
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
