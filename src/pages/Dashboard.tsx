import { Users, GraduationCap, Calendar, CreditCard, TrendingUp, TrendingDown, Clock, BookOpen } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { AttendanceChart } from "@/components/dashboard/AttendanceChart";
import { RecentStudents } from "@/components/dashboard/RecentStudents";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { UpcomingEvents } from "@/components/dashboard/UpcomingEvents";
import { FeeOverview } from "@/components/dashboard/FeeOverview";

export default function Dashboard() {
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
        <StatCard
          title="Total Students"
          value="2,847"
          change="+12%"
          changeType="positive"
          description="vs last month"
          icon={Users}
          iconColor="bg-accent/10 text-accent"
        />
        <StatCard
          title="Today's Attendance"
          value="92.4%"
          change="+3.2%"
          changeType="positive"
          description="vs yesterday"
          icon={Calendar}
          iconColor="bg-success/10 text-success"
        />
        <StatCard
          title="Active Courses"
          value="156"
          change="+8"
          changeType="positive"
          description="new this semester"
          icon={BookOpen}
          iconColor="bg-info/10 text-info"
        />
        <StatCard
          title="Fee Collection"
          value="$78.5K"
          change="-5%"
          changeType="negative"
          description="vs target"
          icon={CreditCard}
          iconColor="bg-warning/10 text-warning"
        />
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
