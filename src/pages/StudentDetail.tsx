import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  Calendar, 
  GraduationCap, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Edit,
  IdCard,
  QrCode,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { EditStudentDialog } from "@/components/students/EditStudentDialog";
import { StudentIdCard } from "@/components/students/StudentIdCard";
import { StudentQRCodeDialog } from "@/components/students/StudentQRCodeDialog";
import { DeleteStudentDialog } from "@/components/students/DeleteStudentDialog";
import { Student } from "@/hooks/useStudents";

interface AttendanceRecord {
  id: string;
  check_in_time: string;
  check_out_time: string | null;
  status: string;
  check_in_method: string;
  course_id: string | null;
  notes: string | null;
}

interface CourseEnrollment {
  id: string;
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
  progress_percentage: number;
  course?: {
    title: string;
    category: string | null;
    thumbnail_url: string | null;
  };
}

interface StudentProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  created_at: string;
}

export default function StudentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [qrCodeOpen, setQrCodeOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchStudentData = async () => {
    if (!id) return;

    try {
      setLoading(true);

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Fetch attendance records
      const { data: attendanceData } = await supabase
        .from("attendance_records")
        .select("*")
        .eq("student_id", id)
        .order("check_in_time", { ascending: false })
        .limit(50);

      setAttendance(attendanceData || []);

      // Fetch course enrollments with course details
      const { data: enrollmentData } = await supabase
        .from("course_enrollments")
        .select(`
          *,
          course:courses(title, category, thumbnail_url)
        `)
        .eq("user_id", id)
        .order("enrolled_at", { ascending: false });

      setEnrollments(enrollmentData || []);
    } catch (error: any) {
      console.error("Error fetching student:", error);
      toast({
        title: "Error",
        description: "Failed to load student details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentData();
  }, [id]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "absent":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "late":
        return <AlertCircle className="h-4 w-4 text-warning" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      present: "bg-success/10 text-success border-success/20",
      absent: "bg-destructive/10 text-destructive border-destructive/20",
      late: "bg-warning/10 text-warning border-warning/20",
    };
    return variants[status] || "";
  };

  // Calculate attendance stats
  const attendanceStats = {
    total: attendance.length,
    present: attendance.filter(a => a.status === "present").length,
    late: attendance.filter(a => a.status === "late").length,
    absent: attendance.filter(a => a.status === "absent").length,
    rate: attendance.length > 0 
      ? Math.round((attendance.filter(a => a.status === "present" || a.status === "late").length / attendance.length) * 100)
      : 0
  };

  // Convert profile to Student format for dialogs
  const studentForDialogs: Student | null = profile ? {
    id: profile.id,
    user_id: profile.user_id,
    full_name: profile.full_name || "Unknown",
    email: profile.email,
    avatar_url: profile.avatar_url,
    status: "active",
    attendance_rate: attendanceStats.rate,
    enrollments_count: enrollments.length
  } : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold">Student not found</h2>
        <Button onClick={() => navigate("/students")} className="mt-4">
          Back to Students
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/students")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Student Profile</h1>
          <p className="text-muted-foreground">View and manage student information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setQrCodeOpen(true)}>
            <QrCode className="h-4 w-4 mr-2" />
            QR Code
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIdCardOpen(true)}>
            <IdCard className="h-4 w-4 mr-2" />
            ID Card
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </div>

      {/* Profile Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${profile.full_name}`} />
              <AvatarFallback className="text-2xl bg-accent/10 text-accent">
                {profile.full_name?.split(" ").map(n => n[0]).join("") || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <div>
                <h2 className="text-2xl font-bold">{profile.full_name || "Unknown"}</h2>
                <p className="text-muted-foreground font-mono text-sm">ID: {profile.id.slice(0, 8)}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{profile.phone || "Not provided"}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined {format(new Date(profile.created_at), "MMM d, yyyy")}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">{enrollments.length}</p>
                <p className="text-xs text-muted-foreground">Courses</p>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold text-success">{attendanceStats.rate}%</p>
                <p className="text-xs text-muted-foreground">Attendance</p>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">{attendanceStats.present}</p>
                <p className="text-xs text-muted-foreground">Present</p>
              </div>
              <div className="text-center p-3 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold text-destructive">{attendanceStats.absent}</p>
                <p className="text-xs text-muted-foreground">Absent</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="attendance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="attendance" className="gap-2">
            <Clock className="h-4 w-4" />
            Attendance History
          </TabsTrigger>
          <TabsTrigger value="courses" className="gap-2">
            <GraduationCap className="h-4 w-4" />
            Course Enrollments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Records</CardTitle>
            </CardHeader>
            <CardContent>
              {attendance.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No attendance records found</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Check In</TableHead>
                      <TableHead>Check Out</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendance.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell>
                          {format(new Date(record.check_in_time), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          {format(new Date(record.check_in_time), "h:mm a")}
                        </TableCell>
                        <TableCell>
                          {record.check_out_time 
                            ? format(new Date(record.check_out_time), "h:mm a")
                            : "-"
                          }
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusBadge(record.status)}>
                            <span className="flex items-center gap-1">
                              {getStatusIcon(record.status)}
                              {record.status}
                            </span>
                          </Badge>
                        </TableCell>
                        <TableCell className="capitalize">{record.check_in_method}</TableCell>
                        <TableCell className="max-w-[200px] truncate">
                          {record.notes || "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="courses">
          <Card>
            <CardHeader>
              <CardTitle>Enrolled Courses</CardTitle>
            </CardHeader>
            <CardContent>
              {enrollments.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No course enrollments found</p>
              ) : (
                <div className="space-y-4">
                  {enrollments.map((enrollment) => (
                    <div 
                      key={enrollment.id} 
                      className="flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="h-16 w-24 bg-muted rounded-md overflow-hidden flex-shrink-0">
                        {enrollment.course?.thumbnail_url ? (
                          <img 
                            src={enrollment.course.thumbnail_url} 
                            alt={enrollment.course?.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <GraduationCap className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">
                          {enrollment.course?.title || "Unknown Course"}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Enrolled {format(new Date(enrollment.enrolled_at), "MMM d, yyyy")}
                        </p>
                        {enrollment.course?.category && (
                          <Badge variant="secondary" className="mt-1">
                            {enrollment.course.category}
                          </Badge>
                        )}
                      </div>
                      <div className="text-right space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {enrollment.progress_percentage}%
                          </span>
                          {enrollment.completed_at && (
                            <Badge className="bg-success/10 text-success border-success/20">
                              Completed
                            </Badge>
                          )}
                        </div>
                        <Progress value={enrollment.progress_percentage} className="w-32 h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <EditStudentDialog
        student={studentForDialogs}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={fetchStudentData}
      />
      <StudentIdCard
        student={studentForDialogs}
        open={idCardOpen}
        onOpenChange={setIdCardOpen}
      />
      <StudentQRCodeDialog
        student={studentForDialogs}
        open={qrCodeOpen}
        onOpenChange={setQrCodeOpen}
      />
      <DeleteStudentDialog
        student={studentForDialogs}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onSuccess={() => navigate("/students")}
      />
    </div>
  );
}
