import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, Printer, FileText } from "lucide-react";
import jsPDF from "jspdf";

interface ExamSubject {
  id: string;
  subject_name: string;
  max_marks: number;
  passing_marks: number;
}

interface GradeBookProps {
  examId: string;
  examName: string;
  subjects: ExamSubject[];
}

interface StudentGrade {
  student_id: string;
  full_name: string;
  marks: Record<string, { obtained: number | null; is_absent: boolean }>;
  total: number;
  maxTotal: number;
  percentage: number;
  grade: string;
  result: string;
}

function getGrade(percentage: number): string {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C";
  if (percentage >= 40) return "D";
  return "F";
}

export default function GradeBook({ examId, examName, subjects }: GradeBookProps) {
  const [grades, setGrades] = useState<StudentGrade[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const tableRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchGrades(); }, [examId, subjects]);

  const fetchGrades = async () => {
    if (subjects.length === 0) { setGrades([]); setLoading(false); return; }
    setLoading(true);
    try {
      const subjectIds = subjects.map(s => s.id);
      const { data: allMarks } = await supabase.from("student_marks").select("*").in("exam_subject_id", subjectIds);

      // Get unique student IDs
      const studentIds = [...new Set(allMarks?.map(m => m.student_id) || [])];
      if (studentIds.length === 0) { setGrades([]); setLoading(false); return; }

      const { data: profiles } = await supabase.from("profiles").select("id, full_name, user_id").in("user_id", studentIds);

      const gradeData: StudentGrade[] = studentIds.map(sid => {
        const profile = profiles?.find(p => p.user_id === sid);
        const marksMap: Record<string, { obtained: number | null; is_absent: boolean }> = {};
        let total = 0;
        let maxTotal = 0;
        let allPassed = true;

        subjects.forEach(sub => {
          const mark = allMarks?.find(m => m.student_id === sid && m.exam_subject_id === sub.id);
          const obtained = mark ? Number(mark.marks_obtained) : null;
          const isAbsent = mark?.is_absent || false;
          marksMap[sub.id] = { obtained, is_absent: isAbsent };
          if (obtained !== null) {
            total += isAbsent ? 0 : obtained;
            maxTotal += sub.max_marks;
            if (isAbsent || obtained < sub.passing_marks) allPassed = false;
          } else {
            maxTotal += sub.max_marks;
            allPassed = false;
          }
        });

        const percentage = maxTotal > 0 ? Math.round((total / maxTotal) * 10000) / 100 : 0;
        return {
          student_id: sid,
          full_name: profile?.full_name || "Unknown",
          marks: marksMap,
          total,
          maxTotal,
          percentage,
          grade: getGrade(percentage),
          result: allPassed ? "Pass" : "Fail",
        };
      });

      gradeData.sort((a, b) => b.percentage - a.percentage);
      setGrades(gradeData);
    } catch (err) {
      toast({ title: "Error", description: "Failed to load grade book", variant: "destructive" });
    }
    setLoading(false);
  };

  const exportCSV = () => {
    const headers = ["#", "Student Name", ...subjects.map(s => `${s.subject_name} (${s.max_marks})`), "Total", "Percentage", "Grade", "Result"];
    const rows = grades.map((g, i) => [
      i + 1,
      g.full_name,
      ...subjects.map(s => {
        const m = g.marks[s.id];
        return m?.is_absent ? "AB" : m?.obtained?.toString() ?? "-";
      }),
      `${g.total}/${g.maxTotal}`,
      `${g.percentage}%`,
      g.grade,
      g.result,
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${examName}_GradeBook.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Exported", description: "Grade book exported to CSV" });
  };

  const generateReportCard = (student: StudentGrade) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFontSize(18);
    doc.text("STUDENT REPORT CARD", pageWidth / 2, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(examName, pageWidth / 2, 28, { align: "center" });

    // Student info
    doc.setFontSize(11);
    doc.text(`Student Name: ${student.full_name}`, 20, 45);

    // Table header
    let y = 60;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Subject", 20, y);
    doc.text("Max Marks", 90, y);
    doc.text("Obtained", 125, y);
    doc.text("Status", 160, y);
    doc.line(20, y + 2, 190, y + 2);

    // Table rows
    doc.setFont("helvetica", "normal");
    subjects.forEach(sub => {
      y += 8;
      const m = student.marks[sub.id];
      doc.text(sub.subject_name, 20, y);
      doc.text(sub.max_marks.toString(), 95, y);
      doc.text(m?.is_absent ? "AB" : m?.obtained?.toString() ?? "-", 130, y);
      const status = m?.is_absent ? "Absent" : (m?.obtained ?? 0) >= sub.passing_marks ? "Pass" : "Fail";
      doc.text(status, 162, y);
    });

    // Summary
    y += 15;
    doc.line(20, y, 190, y);
    y += 8;
    doc.setFont("helvetica", "bold");
    doc.text(`Total: ${student.total} / ${student.maxTotal}`, 20, y);
    doc.text(`Percentage: ${student.percentage}%`, 90, y);
    doc.text(`Grade: ${student.grade}`, 145, y);
    y += 8;
    doc.text(`Result: ${student.result}`, 20, y);

    // Footer
    y += 25;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Teacher's Signature: _______________", 20, y);
    doc.text("Principal's Signature: _______________", 120, y);

    doc.save(`ReportCard_${student.full_name.replace(/\s+/g, "_")}.pdf`);
    toast({ title: "Report Card Generated", description: `PDF saved for ${student.full_name}` });
  };

  const printMarkSheet = () => {
    window.print();
  };

  if (loading) return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;

  if (subjects.length === 0) return <Card className="p-8 text-center"><p className="text-muted-foreground">Add subjects to the exam first to view the grade book.</p></Card>;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Grade Book — {examName}</CardTitle>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-2"><Download className="w-4 h-4" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={printMarkSheet} className="gap-2"><Printer className="w-4 h-4" /> Print</Button>
        </div>
      </CardHeader>
      <CardContent ref={tableRef}>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">#</TableHead>
                <TableHead className="font-semibold">Student Name</TableHead>
                {subjects.map(sub => (
                  <TableHead key={sub.id} className="font-semibold text-center">
                    {sub.subject_name}<br /><span className="text-xs text-muted-foreground">({sub.max_marks})</span>
                  </TableHead>
                ))}
                <TableHead className="font-semibold text-center">Total</TableHead>
                <TableHead className="font-semibold text-center">%</TableHead>
                <TableHead className="font-semibold text-center">Grade</TableHead>
                <TableHead className="font-semibold text-center">Result</TableHead>
                <TableHead className="font-semibold text-center">Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grades.length === 0 ? (
                <TableRow><TableCell colSpan={subjects.length + 7} className="text-center py-8 text-muted-foreground">No marks entered yet</TableCell></TableRow>
              ) : grades.map((g, idx) => (
                <TableRow key={g.student_id}>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell className="font-medium">{g.full_name}</TableCell>
                  {subjects.map(sub => {
                    const m = g.marks[sub.id];
                    return (
                      <TableCell key={sub.id} className="text-center">
                        {m?.is_absent ? (
                          <Badge variant="destructive" className="text-xs">AB</Badge>
                        ) : m?.obtained !== null ? (
                          <span className={m.obtained >= sub.passing_marks ? "text-success font-medium" : "text-destructive font-medium"}>
                            {m.obtained}
                          </span>
                        ) : "-"}
                      </TableCell>
                    );
                  })}
                  <TableCell className="text-center font-medium">{g.total}/{g.maxTotal}</TableCell>
                  <TableCell className="text-center font-medium">{g.percentage}%</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={g.grade.startsWith("A") ? "default" : g.grade === "F" ? "destructive" : "secondary"}>
                      {g.grade}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={g.result === "Pass" ? "default" : "destructive"} className={g.result === "Pass" ? "bg-success/10 text-success border-success/20" : ""}>
                      {g.result}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="sm" onClick={() => generateReportCard(g)} title="Generate PDF Report Card">
                      <FileText className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
