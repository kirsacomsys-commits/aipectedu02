import { useState } from "react";
import {
  User,
  Calendar,
  CreditCard,
  BookOpen,
  MessageSquare,
  Bell,
  TrendingUp,
  CheckCircle2,
  FileText,
  Download,
  Settings,
  Users,
  Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AcademicPerformance from "@/components/parent-portal/AcademicPerformance";
import AttendanceTracking from "@/components/parent-portal/AttendanceTracking";
import AssignmentsTracking from "@/components/parent-portal/AssignmentsTracking";
import FeeManagement from "@/components/parent-portal/FeeManagement";
import CommunicationTools from "@/components/parent-portal/CommunicationTools";
import CalendarEvents from "@/components/parent-portal/CalendarEvents";
import SettingsPreferences from "@/components/parent-portal/SettingsPreferences";
import { StudentLinking } from "@/components/parent-portal/StudentLinking";
import { useStudentParentLink } from "@/hooks/useStudentParentLink";

export default function ParentsPortal() {
  const [activeTab, setActiveTab] = useState("overview");
  const { links } = useStudentParentLink();

  // Get first linked student for display (in real app, allow switching between children)
  const linkedStudent = links[0]?.student_profile;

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
      {linkedStudent ? (
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <div className="flex flex-col md:flex-row md:items-center gap-6">
            <Avatar className="w-20 h-20 border-4 border-accent/20">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${linkedStudent.full_name || linkedStudent.email}`} />
              <AvatarFallback className="bg-accent/10 text-accent text-2xl">
                {(linkedStudent.full_name || linkedStudent.email || 'S').substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h2 className="text-xl font-bold">{linkedStudent.full_name || 'Student'}</h2>
              <p className="text-muted-foreground">{linkedStudent.email}</p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span className="text-sm">Connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" />
                  <span className="text-sm">View Progress</span>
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
      ) : (
        <div className="bg-muted/30 rounded-xl p-8 text-center border border-dashed border-muted-foreground/30">
          <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="font-semibold mb-2">No Students Linked</h3>
          <p className="text-muted-foreground mb-4">
            Link your child's account to view their progress
          </p>
          <Button onClick={() => setActiveTab('linking')} variant="gradient">
            <Link2 className="w-4 h-4 mr-2" />
            Link Student Account
          </Button>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="bg-muted/50 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="overview" className="gap-2">
            <User className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="linking" className="gap-2">
            <Link2 className="w-4 h-4" />
            Linked Students
          </TabsTrigger>
          <TabsTrigger value="academics" className="gap-2">
            <BookOpen className="w-4 h-4" />
            Academics
          </TabsTrigger>
          <TabsTrigger value="attendance" className="gap-2">
            <Calendar className="w-4 h-4" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-2">
            <FileText className="w-4 h-4" />
            Assignments
          </TabsTrigger>
          <TabsTrigger value="fees" className="gap-2">
            <CreditCard className="w-4 h-4" />
            Fees
          </TabsTrigger>
          <TabsTrigger value="communication" className="gap-2">
            <MessageSquare className="w-4 h-4" />
            Communication
          </TabsTrigger>
          <TabsTrigger value="calendar" className="gap-2">
            <Calendar className="w-4 h-4" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <AcademicPerformance />
        </TabsContent>

        <TabsContent value="linking">
          <StudentLinking />
        </TabsContent>

        <TabsContent value="academics">
          <AcademicPerformance />
        </TabsContent>

        <TabsContent value="attendance">
          <AttendanceTracking />
        </TabsContent>

        <TabsContent value="assignments">
          <AssignmentsTracking />
        </TabsContent>

        <TabsContent value="fees">
          <FeeManagement />
        </TabsContent>

        <TabsContent value="communication">
          <CommunicationTools />
        </TabsContent>

        <TabsContent value="calendar">
          <CalendarEvents />
        </TabsContent>

        <TabsContent value="settings">
          <SettingsPreferences />
        </TabsContent>
      </Tabs>
    </div>
  );
}
