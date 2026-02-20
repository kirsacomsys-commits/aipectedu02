import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BookOpen, FileText, CalendarCheck, Trophy, UserCog } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { StudentCoursesProgress } from "@/components/student-portal/StudentCoursesProgress";
import { StudentAssignmentsGrades } from "@/components/student-portal/StudentAssignmentsGrades";
import { StudentAttendanceHistory } from "@/components/student-portal/StudentAttendanceHistory";
import { StudentAchievementsBadges } from "@/components/student-portal/StudentAchievementsBadges";
import { EditProfileDialog } from "@/components/student-portal/EditProfileDialog";
import { StudentOverviewCard } from "@/components/student-portal/StudentOverviewCard";

export default function StudentPortal() {
  const { user } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState<{ full_name: string | null; avatar_url: string | null; email: string }>({
    full_name: null,
    avatar_url: null,
    email: "",
  });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("full_name, avatar_url, email")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setProfile(data);
      });
  }, [user, profileOpen]); // refetch when dialog closes

  const initials = profile.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={profile.avatar_url || undefined} />
            <AvatarFallback className="text-lg bg-accent/20 text-accent">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              {profile.full_name || "Student Portal"}
            </h1>
            <p className="text-muted-foreground">{profile.email}</p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setProfileOpen(true)}>
          <UserCog className="h-4 w-4 mr-2" />
          Edit Profile
        </Button>
      </div>

      {/* Overview Stats */}
      <StudentOverviewCard />

      {/* Tabs */}
      <Tabs defaultValue="courses" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4">
          <TabsTrigger value="courses" className="gap-1.5">
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">My Courses</span>
            <span className="sm:hidden">Courses</span>
          </TabsTrigger>
          <TabsTrigger value="assignments" className="gap-1.5">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Assignments</span>
            <span className="sm:hidden">Grades</span>
          </TabsTrigger>
          <TabsTrigger value="attendance" className="gap-1.5">
            <CalendarCheck className="h-4 w-4" />
            <span className="hidden sm:inline">Attendance</span>
            <span className="sm:hidden">Attend.</span>
          </TabsTrigger>
          <TabsTrigger value="achievements" className="gap-1.5">
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Achievements</span>
            <span className="sm:hidden">Badges</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="courses">
          <StudentCoursesProgress />
        </TabsContent>
        <TabsContent value="assignments">
          <StudentAssignmentsGrades />
        </TabsContent>
        <TabsContent value="attendance">
          <StudentAttendanceHistory />
        </TabsContent>
        <TabsContent value="achievements">
          <StudentAchievementsBadges />
        </TabsContent>
      </Tabs>

      {/* Edit Profile Dialog */}
      <EditProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  );
}
