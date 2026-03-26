import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Fingerprint,
  QrCode,
  IdCard,
  Loader2,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudents, Student } from "@/hooks/useStudents";
import { AddStudentDialog } from "@/components/students/AddStudentDialog";
import { StudentIdCard } from "@/components/students/StudentIdCard";
import { StudentEnrollmentDialog } from "@/components/students/StudentEnrollmentDialog";
import { BulkStudentImportDialog } from "@/components/students/BulkStudentImportDialog";
import { StudentQRCodeDialog } from "@/components/students/StudentQRCodeDialog";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { DeleteStudentDialog } from "@/components/students/DeleteStudentDialog";
import { exportStudentsToCSV } from "@/utils/exportStudents";
import { useToast } from "@/hooks/use-toast";

export default function Students() {
  const { students, loading, refetch } = useStudents();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [enrollmentOpen, setEnrollmentOpen] = useState(false);
  const [qrCodeOpen, setQrCodeOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { toast } = useToast();

  const filteredStudents = students.filter(student => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q ||
      student.full_name.toLowerCase().includes(q) ||
      student.email?.toLowerCase().includes(q) ||
      student.admission_number?.toLowerCase().includes(q) ||
      student.id.toLowerCase().includes(q);
    const matchesGrade = gradeFilter === "all" || student.grade === gradeFilter;
    const matchesStatus = statusFilter === "all" || student.status === statusFilter;
    return matchesSearch && matchesGrade && matchesStatus;
  });

  const handleGenerateIdCard = (student: Student) => {
    setSelectedStudent(student);
    setIdCardOpen(true);
  };

  const handleEnrollStudent = (student: Student) => {
    setSelectedStudent(student);
    setEnrollmentOpen(true);
  };

  const handleViewQRCode = (student: Student) => {
    setSelectedStudent(student);
    setQrCodeOpen(true);
  };

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student);
    setEditOpen(true);
  };

  const handleExport = () => {
    if (filteredStudents.length === 0) {
      toast({
        title: "No students to export",
        description: "There are no students matching your current filters",
        variant: "destructive",
      });
      return;
    }
    exportStudentsToCSV(filteredStudents);
    toast({
      title: "Export complete",
      description: `Exported ${filteredStudents.length} students to CSV`,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Student Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage student records, enrollment, and information
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={handleExport}>
            <Download className="w-4 h-4" />
            Export
          </Button>
          <BulkStudentImportDialog onSuccess={refetch} />
          <AddStudentDialog onSuccess={refetch} />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students by name, ID, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Select value={gradeFilter} onValueChange={setGradeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Grades</SelectItem>
                {["1","2","3","4","5","6","7","8","9","10","11","12"].map(g => (
                  <SelectItem key={g} value={g}>Grade {g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            {(gradeFilter !== "all" || statusFilter !== "all" || searchQuery) && (
              <Button variant="outline" size="icon" onClick={() => { setGradeFilter("all"); setStatusFilter("all"); setSearchQuery(""); }}>
                <Filter className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Students table */}
      <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Student</TableHead>
              <TableHead className="font-semibold">ID</TableHead>
              <TableHead className="font-semibold">Grade</TableHead>
              <TableHead className="font-semibold">Attendance</TableHead>
              <TableHead className="font-semibold">Fee Status</TableHead>
              <TableHead className="font-semibold">Biometric</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="text-right font-semibold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No students found
                </TableCell>
              </TableRow>
            ) : (
              filteredStudents.map((student) => (
                <TableRow key={student.id} className="hover:bg-muted/30">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage
                          src={student.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${student.full_name}`}
                        />
                        <AvatarFallback className="bg-accent/10 text-accent">
                          {student.full_name.split(" ").map((n) => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{student.full_name}</p>
                        <p className="text-sm text-muted-foreground">{student.email || 'No email'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-sm">{student.admission_number || student.id.slice(0, 8)}</span>
                  </TableCell>
                  <TableCell>{student.grade ? `Grade ${student.grade}${student.section ? ` - ${student.section}` : ''}` : '-'}</TableCell>
                  <TableCell>
                    <span
                      className={
                        (student.attendance_rate || 0) >= 90
                          ? "text-success font-medium"
                          : (student.attendance_rate || 0) >= 75
                          ? "text-warning font-medium"
                          : "text-destructive font-medium"
                      }
                    >
                      {student.attendance_rate || 0}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">-</Badge>
                  </TableCell>
                  <TableCell>
                    <Fingerprint className="w-5 h-5 text-muted-foreground/30" />
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={student.status === "active" ? "default" : "secondary"}
                      className={
                        student.status === "active"
                          ? "bg-success/10 text-success border-success/20"
                          : ""
                      }
                    >
                      {student.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate(`/students/${student.id}`)}>
                        <Eye className="w-4 h-4 mr-2" /> View Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                        <Edit className="w-4 h-4 mr-2" /> Edit Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleGenerateIdCard(student)}>
                        <IdCard className="w-4 h-4 mr-2" /> Generate ID Card
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleEnrollStudent(student)}>
                        <GraduationCap className="w-4 h-4 mr-2" /> Enroll in Course
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleViewQRCode(student)}>
                        <QrCode className="w-4 h-4 mr-2" /> View QR Code
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Fingerprint className="w-4 h-4 mr-2" /> Enroll Biometric
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => {
                          setSelectedStudent(student);
                          setDeleteOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dialogs */}
      <StudentIdCard
        student={selectedStudent}
        open={idCardOpen}
        onOpenChange={setIdCardOpen}
      />
      <StudentEnrollmentDialog
        student={selectedStudent}
        open={enrollmentOpen}
        onOpenChange={setEnrollmentOpen}
        onSuccess={refetch}
      />
      <StudentQRCodeDialog
        student={selectedStudent}
        open={qrCodeOpen}
        onOpenChange={setQrCodeOpen}
      />
      <EditStudentDialog
        student={selectedStudent}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={refetch}
      />
      <DeleteStudentDialog
        student={selectedStudent}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={refetch}
      />
    </div>
  );
}
