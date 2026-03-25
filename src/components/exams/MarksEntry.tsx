import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save } from "lucide-react";

interface ExamSubject {
  id: string;
  exam_id: string;
  subject_name: string;
  max_marks: number;
  passing_marks: number;
}

interface StudentMark {
  student_id: string;
  full_name: string;
  marks_obtained: number | null;
  is_absent: boolean;
  remarks: string;
}

interface MarksEntryProps {
  examId: string;
  subjects: ExamSubject[];
}

export default function MarksEntry({ examId, subjects }: MarksEntryProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [studentMarks, setStudentMarks] = useState<StudentMark[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (selectedSubject) fetchStudentMarks();
  }, [selectedSubject]);

  const fetchStudentMarks = async () => {
    setLoading(true);
    try {
      // Get all students
      const { data: studentRoles } = await supabase.from("user_roles").select("user_id").eq("role", "student");
      const studentIds = studentRoles?.map(r => r.user_id) || [];
      if (studentIds.length === 0) { setStudentMarks([]); setLoading(false); return; }

      const { data: profiles } = await supabase.from("profiles").select("id, full_name, user_id").in("id", studentIds);

      // Get existing marks
      const { data: existingMarks } = await supabase.from("student_marks").select("*").eq("exam_subject_id", selectedSubject);

      const marks: StudentMark[] = (profiles || []).map(p => {
        const existing = existingMarks?.find(m => m.student_id === p.user_id);
        return {
          student_id: p.user_id,
          full_name: p.full_name || "Unknown",
          marks_obtained: existing?.marks_obtained != null ? Number(existing.marks_obtained) : null,
          is_absent: existing?.is_absent || false,
          remarks: existing?.remarks || "",
        };
      });
      setStudentMarks(marks);
    } catch (err) {
      toast({ title: "Error", description: "Failed to load students", variant: "destructive" });
    }
    setLoading(false);
  };

  const updateMark = (studentId: string, field: string, value: any) => {
    setStudentMarks(prev => prev.map(m =>
      m.student_id === studentId ? { ...m, [field]: value } : m
    ));
  };

  const saveMarks = async () => {
    setSaving(true);
    try {
      const subject = subjects.find(s => s.id === selectedSubject);
      for (const mark of studentMarks) {
        if (mark.marks_obtained !== null || mark.is_absent) {
          const { error } = await supabase.from("student_marks").upsert({
            student_id: mark.student_id,
            exam_subject_id: selectedSubject,
            marks_obtained: mark.is_absent ? 0 : mark.marks_obtained,
            is_absent: mark.is_absent,
            remarks: mark.remarks || null,
            graded_by: user?.id,
          }, { onConflict: "student_id,exam_subject_id" });
          if (error) throw error;
        }
      }
      toast({ title: "Marks Saved", description: "All marks have been saved successfully." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to save marks", variant: "destructive" });
    }
    setSaving(false);
  };

  const currentSubject = subjects.find(s => s.id === selectedSubject);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Marks Entry</CardTitle>
        <div className="flex items-center gap-3">
          <Select value={selectedSubject} onValueChange={setSelectedSubject}>
            <SelectTrigger className="w-[200px]"><SelectValue placeholder="Select subject" /></SelectTrigger>
            <SelectContent>
              {subjects.map(sub => (
                <SelectItem key={sub.id} value={sub.id}>{sub.subject_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedSubject && (
            <Button onClick={saveMarks} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Marks
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {!selectedSubject ? (
          <p className="text-center py-8 text-muted-foreground">Select a subject to enter marks</p>
        ) : loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Marks (Max: {currentSubject?.max_marks})</TableHead>
                <TableHead>Absent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentMarks.map((mark, idx) => (
                <TableRow key={mark.student_id}>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell className="font-medium">{mark.full_name}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      max={currentSubject?.max_marks}
                      value={mark.marks_obtained ?? ""}
                      onChange={e => updateMark(mark.student_id, "marks_obtained", e.target.value ? parseFloat(e.target.value) : null)}
                      disabled={mark.is_absent}
                      className="w-24"
                    />
                  </TableCell>
                  <TableCell>
                    <Checkbox
                      checked={mark.is_absent}
                      onCheckedChange={v => updateMark(mark.student_id, "is_absent", v)}
                    />
                  </TableCell>
                  <TableCell>
                    {mark.marks_obtained !== null && currentSubject ? (
                      <Badge variant={mark.is_absent ? "destructive" : mark.marks_obtained >= currentSubject.passing_marks ? "default" : "destructive"}>
                        {mark.is_absent ? "Absent" : mark.marks_obtained >= currentSubject.passing_marks ? "Pass" : "Fail"}
                      </Badge>
                    ) : "-"}
                  </TableCell>
                  <TableCell>
                    <Input
                      value={mark.remarks}
                      onChange={e => updateMark(mark.student_id, "remarks", e.target.value)}
                      placeholder="Optional"
                      className="w-32"
                    />
                  </TableCell>
                </TableRow>
              ))}
              {studentMarks.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No students found</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
