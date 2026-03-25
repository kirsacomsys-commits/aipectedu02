import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, FileText, BookOpen, ClipboardList, Download, Printer } from "lucide-react";
import MarksEntry from "@/components/exams/MarksEntry";
import GradeBook from "@/components/exams/GradeBook";

interface Exam {
  id: string;
  name: string;
  exam_type: string;
  academic_year: string | null;
  start_date: string | null;
  end_date: string | null;
  description: string | null;
}

interface ExamSubject {
  id: string;
  exam_id: string;
  subject_name: string;
  max_marks: number;
  passing_marks: number;
  exam_date: string | null;
}

export default function ExamManagement() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [addSubjectOpen, setAddSubjectOpen] = useState(false);
  const [newExam, setNewExam] = useState({ name: "", exam_type: "midterm", academic_year: "", start_date: "", end_date: "", description: "" });
  const [newSubject, setNewSubject] = useState({ subject_name: "", max_marks: "100", passing_marks: "35", exam_date: "" });
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => { fetchExams(); }, []);
  useEffect(() => { if (selectedExam) fetchSubjects(selectedExam.id); }, [selectedExam]);

  const fetchExams = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("exams").select("*").order("created_at", { ascending: false });
    if (error) { toast({ title: "Error", description: "Failed to load exams", variant: "destructive" }); }
    else { setExams(data || []); if (data && data.length > 0 && !selectedExam) setSelectedExam(data[0]); }
    setLoading(false);
  };

  const fetchSubjects = async (examId: string) => {
    const { data, error } = await supabase.from("exam_subjects").select("*").eq("exam_id", examId).order("subject_name");
    if (!error) setSubjects(data || []);
  };

  const createExam = async () => {
    const { error } = await supabase.from("exams").insert({
      name: newExam.name,
      exam_type: newExam.exam_type,
      academic_year: newExam.academic_year || null,
      start_date: newExam.start_date || null,
      end_date: newExam.end_date || null,
      description: newExam.description || null,
      created_by: user?.id,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Exam Created" });
    setCreateDialogOpen(false);
    setNewExam({ name: "", exam_type: "midterm", academic_year: "", start_date: "", end_date: "", description: "" });
    fetchExams();
  };

  const addSubject = async () => {
    if (!selectedExam) return;
    const { error } = await supabase.from("exam_subjects").insert({
      exam_id: selectedExam.id,
      subject_name: newSubject.subject_name,
      max_marks: parseInt(newSubject.max_marks),
      passing_marks: parseInt(newSubject.passing_marks),
      exam_date: newSubject.exam_date || null,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Subject Added" });
    setAddSubjectOpen(false);
    setNewSubject({ subject_name: "", max_marks: "100", passing_marks: "35", exam_date: "" });
    fetchSubjects(selectedExam.id);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Exam Management</h1>
          <p className="text-muted-foreground mt-1">Create exams, manage subjects, enter marks, and generate reports</p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Create Exam</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create New Exam</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Exam Name *</Label><Input value={newExam.name} onChange={e => setNewExam({ ...newExam, name: e.target.value })} placeholder="e.g. Mid-Term Examination 2026" /></div>
              <div><Label>Exam Type</Label>
                <Select value={newExam.exam_type} onValueChange={v => setNewExam({ ...newExam, exam_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unit_test">Unit Test</SelectItem>
                    <SelectItem value="midterm">Mid-Term</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="half_yearly">Half-Yearly</SelectItem>
                    <SelectItem value="final">Final</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Academic Year</Label><Input value={newExam.academic_year} onChange={e => setNewExam({ ...newExam, academic_year: e.target.value })} placeholder="e.g. 2025-2026" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Start Date</Label><Input type="date" value={newExam.start_date} onChange={e => setNewExam({ ...newExam, start_date: e.target.value })} /></div>
                <div><Label>End Date</Label><Input type="date" value={newExam.end_date} onChange={e => setNewExam({ ...newExam, end_date: e.target.value })} /></div>
              </div>
              <Button onClick={createExam} disabled={!newExam.name} className="w-full">Create Exam</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Exam selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <Label className="text-sm font-medium whitespace-nowrap">Select Exam:</Label>
            <Select value={selectedExam?.id || ""} onValueChange={id => setSelectedExam(exams.find(e => e.id === id) || null)}>
              <SelectTrigger className="w-full sm:w-[300px]"><SelectValue placeholder="Choose an exam" /></SelectTrigger>
              <SelectContent>
                {exams.map(exam => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.name} {exam.academic_year ? `(${exam.academic_year})` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedExam && (
              <Badge variant="secondary" className="capitalize">{selectedExam.exam_type.replace("_", " ")}</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedExam && (
        <Tabs defaultValue="subjects" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="subjects" className="gap-2"><BookOpen className="w-4 h-4 hidden sm:block" /> Subjects</TabsTrigger>
            <TabsTrigger value="marks" className="gap-2"><ClipboardList className="w-4 h-4 hidden sm:block" /> Marks Entry</TabsTrigger>
            <TabsTrigger value="gradebook" className="gap-2"><FileText className="w-4 h-4 hidden sm:block" /> Grade Book</TabsTrigger>
          </TabsList>

          <TabsContent value="subjects">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Exam Subjects</CardTitle>
                <Dialog open={addSubjectOpen} onOpenChange={setAddSubjectOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2"><Plus className="w-4 h-4" /> Add Subject</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Add Subject to Exam</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                      <div><Label>Subject Name *</Label><Input value={newSubject.subject_name} onChange={e => setNewSubject({ ...newSubject, subject_name: e.target.value })} placeholder="e.g. Mathematics" /></div>
                      <div className="grid grid-cols-2 gap-4">
                        <div><Label>Max Marks</Label><Input type="number" value={newSubject.max_marks} onChange={e => setNewSubject({ ...newSubject, max_marks: e.target.value })} /></div>
                        <div><Label>Passing Marks</Label><Input type="number" value={newSubject.passing_marks} onChange={e => setNewSubject({ ...newSubject, passing_marks: e.target.value })} /></div>
                      </div>
                      <div><Label>Exam Date</Label><Input type="date" value={newSubject.exam_date} onChange={e => setNewSubject({ ...newSubject, exam_date: e.target.value })} /></div>
                      <Button onClick={addSubject} disabled={!newSubject.subject_name} className="w-full">Add Subject</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Max Marks</TableHead>
                      <TableHead>Passing Marks</TableHead>
                      <TableHead>Exam Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.length === 0 ? (
                      <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No subjects added yet</TableCell></TableRow>
                    ) : subjects.map(sub => (
                      <TableRow key={sub.id}>
                        <TableCell className="font-medium">{sub.subject_name}</TableCell>
                        <TableCell>{sub.max_marks}</TableCell>
                        <TableCell>{sub.passing_marks}</TableCell>
                        <TableCell>{sub.exam_date || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marks">
            <MarksEntry examId={selectedExam.id} subjects={subjects} />
          </TabsContent>

          <TabsContent value="gradebook">
            <GradeBook examId={selectedExam.id} examName={selectedExam.name} subjects={subjects} />
          </TabsContent>
        </Tabs>
      )}

      {exams.length === 0 && !loading && (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Exams Created Yet</h3>
          <p className="text-muted-foreground mb-4">Create your first exam to start managing marks and grades.</p>
          <Button onClick={() => setCreateDialogOpen(true)} className="gap-2"><Plus className="w-4 h-4" /> Create First Exam</Button>
        </Card>
      )}
    </div>
  );
}
