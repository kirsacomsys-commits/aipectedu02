import {
  User,
  Calendar,
  CreditCard,
  BookOpen,
  MessageSquare,
  Bell,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const grades = [
  { subject: "Mathematics", grade: "A", percentage: 92, teacher: "Mr. Smith" },
  { subject: "Science", grade: "A-", percentage: 88, teacher: "Ms. Johnson" },
  { subject: "English", grade: "B+", percentage: 85, teacher: "Mrs. Davis" },
  { subject: "History", grade: "A", percentage: 94, teacher: "Mr. Wilson" },
  { subject: "Art", grade: "A+", percentage: 98, teacher: "Ms. Brown" },
];

const messages = [
  { from: "Mr. Smith", subject: "Math homework reminder", time: "2 hours ago", unread: true },
  { from: "Principal Office", subject: "Parent-Teacher meeting", time: "1 day ago", unread: true },
  { from: "Ms. Johnson", subject: "Science project update", time: "2 days ago", unread: false },
];

const upcomingEvents = [
  { title: "Math Test", date: "Dec 23", type: "exam" },
  { title: "Science Fair", date: "Dec 28", type: "event" },
  { title: "Winter Break", date: "Jan 1-10", type: "holiday" },
];

export default function ParentsPortal() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Parents Portal</h1>
          <p className="text-muted-foreground mt-1">
            Monitor your child's academic progress and stay connected
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Bell className="w-4 h-4" />
            <Badge className="bg-destructive text-destructive-foreground">3</Badge>
          </Button>
          <Button variant="outline" className="gap-2">
            <MessageSquare className="w-4 h-4" />
            Message Teacher
          </Button>
        </div>
      </div>

      {/* Student Card */}
      <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <Avatar className="w-20 h-20 border-4 border-accent/20">
            <AvatarImage src="https://api.dicebear.com/7.x/initials/svg?seed=Sarah Johnson" />
            <AvatarFallback className="bg-accent/10 text-accent text-2xl">SJ</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h2 className="text-xl font-bold">Sarah Johnson</h2>
            <p className="text-muted-foreground">Grade 10A • Roll No: 23 • ID: STU001</p>
            
            <div className="flex flex-wrap gap-4 mt-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-success" />
                <span className="text-sm">95% Attendance</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <span className="text-sm">A Grade Average</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-success" />
                <span className="text-sm">Fees Paid</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1">
              <Download className="w-4 h-4" />
              Report Card
            </Button>
            <Button variant="outline" size="sm" className="gap-1">
              <FileText className="w-4 h-4" />
              ID Card
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academics">Academics</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Stats */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5 text-success" />
                </div>
                <p className="text-2xl font-bold">95%</p>
                <p className="text-xs text-muted-foreground">Attendance</p>
              </div>
              <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5 text-accent" />
                </div>
                <p className="text-2xl font-bold">A</p>
                <p className="text-xs text-muted-foreground">Avg Grade</p>
              </div>
              <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <div className="w-10 h-10 rounded-lg bg-info/10 flex items-center justify-center mb-3">
                  <TrendingUp className="w-5 h-5 text-info" />
                </div>
                <p className="text-2xl font-bold">5th</p>
                <p className="text-xs text-muted-foreground">Class Rank</p>
              </div>
              <div className="bg-card rounded-xl p-4 shadow-sm border border-border">
                <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center mb-3">
                  <Clock className="w-5 h-5 text-warning" />
                </div>
                <p className="text-2xl font-bold">2</p>
                <p className="text-xs text-muted-foreground">Pending Tasks</p>
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-card rounded-xl p-5 shadow-sm border border-border">
              <h3 className="font-semibold mb-4">Upcoming Events</h3>
              <div className="space-y-3">
                {upcomingEvents.map((event, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="font-medium text-sm">{event.title}</p>
                      <p className="text-xs text-muted-foreground">{event.date}</p>
                    </div>
                    <Badge
                      className={
                        event.type === "exam"
                          ? "bg-destructive/10 text-destructive"
                          : event.type === "event"
                          ? "bg-accent/10 text-accent"
                          : "bg-success/10 text-success"
                      }
                    >
                      {event.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Grades */}
          <div className="bg-card rounded-xl shadow-sm border border-border">
            <div className="p-5 border-b border-border">
              <h3 className="font-semibold">Recent Grades</h3>
            </div>
            <div className="divide-y divide-border">
              {grades.map((item) => (
                <div key={item.subject} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center font-bold text-accent">
                      {item.grade}
                    </div>
                    <div>
                      <p className="font-medium">{item.subject}</p>
                      <p className="text-xs text-muted-foreground">{item.teacher}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-32 hidden sm:block">
                      <Progress value={item.percentage} className="h-2" />
                    </div>
                    <span className="font-medium">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Messages Preview */}
          <div className="bg-card rounded-xl shadow-sm border border-border">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold">Recent Messages</h3>
              <Button variant="ghost" size="sm">View All</Button>
            </div>
            <div className="divide-y divide-border">
              {messages.map((msg, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    {msg.unread && (
                      <div className="w-2 h-2 rounded-full bg-accent" />
                    )}
                    <div>
                      <p className={`font-medium ${msg.unread ? '' : 'text-muted-foreground'}`}>
                        {msg.subject}
                      </p>
                      <p className="text-xs text-muted-foreground">From: {msg.from}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{msg.time}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="academics">
          <div className="bg-card rounded-xl p-8 shadow-sm border border-border text-center">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Detailed Academic View</h3>
            <p className="text-muted-foreground">
              View complete academic history, assignments, and assessments.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <div className="bg-card rounded-xl p-8 shadow-sm border border-border text-center">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Attendance Calendar</h3>
            <p className="text-muted-foreground">
              View detailed attendance records with check-in/check-out times.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="fees">
          <div className="bg-card rounded-xl p-8 shadow-sm border border-border text-center">
            <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Fee Management</h3>
            <p className="text-muted-foreground">
              View payment history and make online payments.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="messages">
          <div className="bg-card rounded-xl p-8 shadow-sm border border-border text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">Communication Center</h3>
            <p className="text-muted-foreground">
              Direct messaging with teachers and school administration.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
