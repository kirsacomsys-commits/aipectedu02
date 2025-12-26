import { useState } from "react";
import {
  FileText,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MessageSquare,
  TrendingUp,
  Filter,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const assignments = [
  {
    id: 1,
    title: "Algebra Problem Set",
    subject: "Mathematics",
    dueDate: "Dec 23, 2024",
    status: "submitted",
    score: 92,
    feedback: "Excellent work! Minor error in problem 5.",
    submittedDate: "Dec 22, 2024",
  },
  {
    id: 2,
    title: "Science Lab Report",
    subject: "Science",
    dueDate: "Dec 25, 2024",
    status: "pending",
    score: null,
    feedback: null,
    submittedDate: null,
  },
  {
    id: 3,
    title: "Essay: Climate Change",
    subject: "English",
    dueDate: "Dec 20, 2024",
    status: "graded",
    score: 88,
    feedback: "Great arguments. Work on transitions between paragraphs.",
    submittedDate: "Dec 19, 2024",
  },
  {
    id: 4,
    title: "History Research Paper",
    subject: "History",
    dueDate: "Dec 18, 2024",
    status: "graded",
    score: 95,
    feedback: "Outstanding research and analysis. Well done!",
    submittedDate: "Dec 17, 2024",
  },
  {
    id: 5,
    title: "Art Portfolio Review",
    subject: "Art",
    dueDate: "Dec 27, 2024",
    status: "in_progress",
    score: null,
    feedback: null,
    submittedDate: null,
  },
  {
    id: 6,
    title: "Math Quiz Corrections",
    subject: "Mathematics",
    dueDate: "Dec 15, 2024",
    status: "late",
    score: 75,
    feedback: "Submitted late. Review the concepts discussed in class.",
    submittedDate: "Dec 16, 2024",
  },
];

const upcomingAssessments = [
  { title: "Math Unit Test", date: "Dec 28, 2024", subject: "Mathematics", type: "test" },
  { title: "Science Project Presentation", date: "Jan 5, 2025", subject: "Science", type: "presentation" },
  { title: "English Essay", date: "Jan 8, 2025", subject: "English", type: "assignment" },
  { title: "History Quiz", date: "Jan 10, 2025", subject: "History", type: "quiz" },
];

const gradeSync = {
  lastSync: "Dec 20, 2024, 3:45 PM",
  totalAssignments: 24,
  completed: 20,
  averageScore: 89,
};

export default function AssignmentsTracking() {
  const [filterSubject, setFilterSubject] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedAssignment, setSelectedAssignment] = useState<typeof assignments[0] | null>(null);

  const filteredAssignments = assignments.filter((assignment) => {
    const subjectMatch = filterSubject === "all" || assignment.subject === filterSubject;
    const statusMatch = filterStatus === "all" || assignment.status === filterStatus;
    return subjectMatch && statusMatch;
  });

  const pendingCount = assignments.filter((a) => a.status === "pending" || a.status === "in_progress").length;
  const submittedCount = assignments.filter((a) => a.status === "submitted" || a.status === "graded").length;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "submitted":
        return (
          <Badge variant="outline" className="border-info text-info">
            <Clock className="w-3 h-3 mr-1" />
            Submitted
          </Badge>
        );
      case "graded":
        return (
          <Badge variant="outline" className="border-success text-success">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Graded
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="outline" className="border-warning text-warning">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "in_progress":
        return (
          <Badge variant="outline" className="border-accent text-accent">
            <Clock className="w-3 h-3 mr-1" />
            In Progress
          </Badge>
        );
      case "late":
        return (
          <Badge variant="outline" className="border-destructive text-destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Late
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold">{gradeSync.totalAssignments}</p>
                <p className="text-sm text-muted-foreground">Total Assignments</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{gradeSync.completed}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-info/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{gradeSync.averageScore}%</p>
                <p className="text-sm text-muted-foreground">Average Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="assignments" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="calendar">Assessment Calendar</TabsTrigger>
          <TabsTrigger value="grades">Grade Sync</TabsTrigger>
        </TabsList>

        <TabsContent value="assignments" className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-4">
            <Select value={filterSubject} onValueChange={setFilterSubject}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                <SelectItem value="Mathematics">Mathematics</SelectItem>
                <SelectItem value="Science">Science</SelectItem>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="History">History</SelectItem>
                <SelectItem value="Art">Art</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="graded">Graded</SelectItem>
                <SelectItem value="late">Late</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Assignments List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Assignment Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAssignments.map((assignment) => (
                  <Dialog key={assignment.id}>
                    <DialogTrigger asChild>
                      <div
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => setSelectedAssignment(assignment)}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5 text-accent" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{assignment.title}</h4>
                            <p className="text-sm text-muted-foreground">{assignment.subject}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Calendar className="w-3 h-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                Due: {assignment.dueDate}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-3 sm:mt-0">
                          {assignment.score !== null && (
                            <span className="font-bold text-lg">{assignment.score}%</span>
                          )}
                          {getStatusBadge(assignment.status)}
                        </div>
                      </div>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{assignment.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Subject</p>
                            <p className="font-medium">{assignment.subject}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Due Date</p>
                            <p className="font-medium">{assignment.dueDate}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Status</p>
                            <div className="mt-1">{getStatusBadge(assignment.status)}</div>
                          </div>
                          {assignment.submittedDate && (
                            <div>
                              <p className="text-sm text-muted-foreground">Submitted</p>
                              <p className="font-medium">{assignment.submittedDate}</p>
                            </div>
                          )}
                        </div>
                        {assignment.score !== null && (
                          <div className="p-4 rounded-lg bg-muted/50">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium">Score</span>
                              <span className="text-2xl font-bold text-accent">{assignment.score}%</span>
                            </div>
                            <Progress value={assignment.score} className="h-2" />
                          </div>
                        )}
                        {assignment.feedback && (
                          <div className="p-4 rounded-lg border border-border">
                            <div className="flex items-center gap-2 mb-2">
                              <MessageSquare className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">Teacher's Feedback</span>
                            </div>
                            <p className="text-sm text-muted-foreground">{assignment.feedback}</p>
                          </div>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar" className="space-y-6">
          {/* Assessment Calendar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Assessments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingAssessments.map((assessment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center min-w-[50px]">
                        <p className="text-2xl font-bold text-accent">
                          {assessment.date.split(",")[0].split(" ")[1]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {assessment.date.split(",")[0].split(" ")[0]}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold">{assessment.title}</h4>
                        <p className="text-sm text-muted-foreground">{assessment.subject}</p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        assessment.type === "test"
                          ? "border-destructive text-destructive"
                          : assessment.type === "quiz"
                          ? "border-warning text-warning"
                          : "border-accent text-accent"
                      }
                    >
                      {assessment.type.charAt(0).toUpperCase() + assessment.type.slice(1)}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="space-y-6">
          {/* Grade Sync */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Grade Sync Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-success" />
                    <span>Grades are synced</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Last sync: {gradeSync.lastSync}
                  </span>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 rounded-lg border border-border">
                    <p className="text-4xl font-bold text-accent">{gradeSync.totalAssignments}</p>
                    <p className="text-sm text-muted-foreground mt-2">Total Assignments</p>
                  </div>
                  <div className="text-center p-6 rounded-lg border border-border">
                    <p className="text-4xl font-bold text-success">{gradeSync.completed}</p>
                    <p className="text-sm text-muted-foreground mt-2">Completed</p>
                  </div>
                  <div className="text-center p-6 rounded-lg border border-border">
                    <p className="text-4xl font-bold text-info">{gradeSync.averageScore}%</p>
                    <p className="text-sm text-muted-foreground mt-2">Average Score</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Completion Progress</span>
                    <span className="font-medium">
                      {Math.round((gradeSync.completed / gradeSync.totalAssignments) * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={(gradeSync.completed / gradeSync.totalAssignments) * 100}
                    className="h-3"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
