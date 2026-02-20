import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, ClipboardList, CalendarCheck, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";

interface OverviewStats {
  gpa: number | null;
  coursesInProgress: number;
  attendanceRate: number | null;
  upcomingAssignments: number;
}

export function StudentOverviewCard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<OverviewStats>({
    gpa: null,
    coursesInProgress: 0,
    attendanceRate: null,
    upcomingAssignments: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    if (!user) return;
    setLoading(true);

    const now = new Date().toISOString();
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    const [enrollmentsRes, submissionsRes, attendanceRes, assignmentsRes] = await Promise.all([
      // Courses in progress (enrolled, not completed)
      supabase
        .from("course_enrollments")
        .select("id, course_id, completed_at, progress_percentage")
        .eq("user_id", user.id),

      // Graded submissions for GPA calculation
      supabase
        .from("assignment_submissions")
        .select("score, assignment_id")
        .eq("user_id", user.id)
        .not("score", "is", null),

      // Attendance records last 30 days
      supabase
        .from("attendance_records")
        .select("status")
        .eq("student_id", user.id)
        .gte("check_in_time", thirtyDaysAgo),

      // Upcoming assignments (due in the future, not yet submitted)
      supabase
        .from("assignments")
        .select("id, due_date, course_id")
        .gt("due_date", now),
    ]);

    // Courses in progress
    const enrollments = enrollmentsRes.data || [];
    const coursesInProgress = enrollments.filter((e) => !e.completed_at).length;

    // GPA: average score percentage across graded submissions
    const submissions = submissionsRes.data || [];
    let gpa: number | null = null;
    if (submissions.length > 0) {
      // Fetch max_scores for the assignments
      const assignmentIds = [...new Set(submissions.map((s) => s.assignment_id))];
      const { data: assignmentsData } = await supabase
        .from("assignments")
        .select("id, max_score")
        .in("id", assignmentIds);
      const maxScoreMap = Object.fromEntries(
        (assignmentsData || []).map((a) => [a.id, a.max_score || 100])
      );
      const percentages = submissions.map(
        (s) => ((s.score || 0) / maxScoreMap[s.assignment_id]) * 100
      );
      gpa = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
    }

    // Attendance rate
    const attendanceRecords = attendanceRes.data || [];
    let attendanceRate: number | null = null;
    if (attendanceRecords.length > 0) {
      const present = attendanceRecords.filter((r) => r.status === "present").length;
      attendanceRate = Math.round((present / attendanceRecords.length) * 100);
    }

    // Upcoming assignments — filter by enrolled courses and check if not yet submitted
    const upcomingAssignments = (assignmentsRes.data || []).filter((a) =>
      enrollments.some((e) => e.course_id === a.course_id)
    ).length;

    setStats({ gpa, coursesInProgress, attendanceRate, upcomingAssignments });
    setLoading(false);
  };

  const statItems = [
    {
      label: "GPA",
      value: loading ? null : stats.gpa !== null ? `${stats.gpa}%` : "N/A",
      icon: TrendingUp,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      description: "Avg. score across graded work",
    },
    {
      label: "Courses In Progress",
      value: loading ? null : String(stats.coursesInProgress),
      icon: BookOpen,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      description: "Active enrollments",
    },
    {
      label: "Attendance Rate",
      value: loading ? null : stats.attendanceRate !== null ? `${stats.attendanceRate}%` : "N/A",
      icon: CalendarCheck,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      description: "Last 30 days",
    },
    {
      label: "Upcoming Assignments",
      value: loading ? null : String(stats.upcomingAssignments),
      icon: ClipboardList,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      description: "Due in your courses",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="border bg-card">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {item.label}
                </span>
                <div className={`p-1.5 rounded-md ${item.bg}`}>
                  <Icon className={`h-3.5 w-3.5 ${item.color}`} />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <span className="text-2xl font-bold tracking-tight">{item.value}</span>
              )}
              <span className="text-xs text-muted-foreground">{item.description}</span>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
