import { Users, Calendar, Clock, BookOpen, CalendarDays } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { RecentStudents } from "@/components/dashboard/RecentStudents";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { UpcomingEvents } from "@/components/dashboard/UpcomingEvents";
import { FeeOverview } from "@/components/dashboard/FeeOverview";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { stats, loading } = useDashboardStats();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>Last updated: Just now</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {loading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Students"
              value={stats.totalStudents.toLocaleString()}
              change={`${stats.totalEnrollments} enrolled`}
              changeType="positive"
              description="active enrollments"
              icon={Users}
              iconColor="bg-accent/10 text-accent"
            />
            <StatCard
              title="Today's Attendance"
              value={`${stats.attendanceRate}%`}
              change={`${stats.todayAttendance} present`}
              changeType={stats.attendanceRate >= 80 ? "positive" : "negative"}
              description="checked in today"
              icon={Calendar}
              iconColor="bg-success/10 text-success"
            />
            <StatCard
              title="Active Courses"
              value={stats.activeCourses.toString()}
              change="published"
              changeType="positive"
              description="available courses"
              icon={BookOpen}
              iconColor="bg-info/10 text-info"
            />
            <StatCard
              title="Upcoming Events"
              value={stats.upcomingEvents.toString()}
              change="scheduled"
              changeType="positive"
              description="events planned"
              icon={CalendarDays}
              iconColor="bg-warning/10 text-warning"
            />
          </>
        )}
      </div>

      {/* Quick actions */}
      <QuickActions />

      {/* Charts and lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AttendanceChart />
        </div>
        <FeeOverview />
      </div>

      {/* Recent students and events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentStudents />
        <UpcomingEvents />
      </div>
    </div>
  );
}
