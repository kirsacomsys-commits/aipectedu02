import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";

interface Submission {
  id: string;
  score: number | null;
  feedback: string | null;
  submitted_at: string;
  graded_at: string | null;
  assignment: {
    title: string;
    max_score: number | null;
    due_date: string | null;
    course: { title: string };
  };
}

export function StudentAssignmentsGrades() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("assignment_submissions")
        .select("id, score, feedback, submitted_at, graded_at, assignment:assignments(title, max_score, due_date, course:courses(title))")
        .eq("user_id", user.id)
        .order("submitted_at", { ascending: false });
      setSubmissions((data as any) || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  const averageScore = (() => {
    const graded = submissions.filter((s) => s.score !== null && s.assignment.max_score);
    if (graded.length === 0) return null;
    const total = graded.reduce((sum, s) => sum + ((s.score! / s.assignment.max_score!) * 100), 0);
    return Math.round(total / graded.length);
  })();

  if (loading) {
    return <Skeleton className="h-64 rounded-xl" />;
  }

  return (
    <div className="space-y-4">
      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <FileText className="h-8 w-8 mx-auto text-accent mb-2" />
            <p className="text-2xl font-bold">{submissions.length}</p>
            <p className="text-sm text-muted-foreground">Total Submissions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <CheckCircle2 className="h-8 w-8 mx-auto text-success mb-2" />
            <p className="text-2xl font-bold">{submissions.filter((s) => s.graded_at).length}</p>
            <p className="text-sm text-muted-foreground">Graded</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-warning mb-2" />
            <p className="text-2xl font-bold">{averageScore !== null ? `${averageScore}%` : "N/A"}</p>
            <p className="text-sm text-muted-foreground">Average Score</p>
          </CardContent>
        </Card>
      </div>

      {/* Submissions table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Assignment Submissions</CardTitle>
        </CardHeader>
        <CardContent>
          {submissions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No assignments submitted yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.assignment.title}</TableCell>
                    <TableCell className="text-muted-foreground">{s.assignment.course.title}</TableCell>
                    <TableCell>{format(new Date(s.submitted_at), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      {s.score !== null ? (
                        <span className="font-semibold">{s.score}/{s.assignment.max_score}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {s.graded_at ? (
                        <Badge className="bg-success/10 text-success border-0">Graded</Badge>
                      ) : (
                        <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
