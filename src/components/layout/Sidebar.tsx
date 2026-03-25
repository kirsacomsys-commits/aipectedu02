import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Calendar,
  CreditCard,
  BookOpen,
  Briefcase,
  MessageSquare,
  Settings,
  Bell,
  ChevronDown,
  ChevronRight,
  School,
  BarChart3,
  Shield,
  FileText,
  UserCog,
  X,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

type AppRole = 'admin' | 'teacher' | 'student' | 'parent';

interface NavItem {
  title: string;
  href?: string;
  icon: React.ElementType;
  roles?: AppRole[];
  children?: { title: string; href: string }[];
}

const navigation: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ['admin', 'teacher', 'student', 'parent'],
  },
  {
    title: "Student Portal",
    href: "/student-portal",
    icon: GraduationCap,
    roles: ['student'],
  },
  {
    title: "Events",
    href: "/events",
    icon: Calendar,
    roles: ['admin', 'teacher', 'student', 'parent'],
  },
  {
    title: "Notifications",
    href: "/notifications",
    icon: Bell,
    roles: ['admin', 'teacher', 'student', 'parent'],
  },
  {
    title: "Student Management",
    icon: Users,
    roles: ['admin', 'teacher'],
    children: [
      { title: "All Students", href: "/students" },
      { title: "Admission Form", href: "/students/admission" },
      { title: "Enrollment", href: "/students/enrollment" },
      { title: "ID Cards", href: "/students/id-cards" },
      { title: "Academic Records", href: "/students/records" },
    ],
  },
  {
    title: "Attendance",
    icon: Calendar,
    roles: ['admin', 'teacher'],
    children: [
      { title: "Daily Attendance", href: "/attendance" },
      { title: "Biometric Devices", href: "/attendance/biometric" },
      { title: "QR/Barcode Scanner", href: "/attendance/scanner" },
      { title: "Reports", href: "/attendance/reports" },
    ],
  },
  {
    title: "Fee Management",
    icon: CreditCard,
    roles: ['admin'],
    children: [
      { title: "Fee Collection", href: "/fees" },
      { title: "Payment Gateway", href: "/fees/payments" },
      { title: "Transactions", href: "/fees/transactions" },
      { title: "Reports", href: "/fees/reports" },
    ],
  },
  {
    title: "Learning (LMS)",
    icon: BookOpen,
    roles: ['admin', 'teacher', 'student'],
    children: [
      { title: "Course Catalog", href: "/lms/courses" },
      { title: "My Progress", href: "/lms/progress" },
      { title: "Assignments", href: "/lms/assignments" },
      { title: "Achievements", href: "/lms/achievements" },
      { title: "Leaderboard", href: "/lms/leaderboard" },
      { title: "Instructor Dashboard", href: "/lms/instructor" },
      { title: "Assignment Grading", href: "/lms/grading" },
      { title: "Quiz Essay Grading", href: "/lms/quiz-grading" },
      { title: "Question Bank", href: "/lms/question-bank" },
      { title: "Exam Analytics", href: "/lms/exam-analytics" },
    ],
  },
  {
    title: "Examinations",
    icon: FileText,
    roles: ['admin', 'teacher', 'student'],
    children: [
      { title: "Exam Management", href: "/exams/management" },
      { title: "Marks Sheet", href: "/exams/marks" },
      { title: "Grade Book", href: "/exams/gradebook" },
      { title: "Hall Tickets", href: "/exams/hall-tickets" },
      { title: "Results", href: "/exams/results" },
    ],
  },
  {
    title: "Communication",
    icon: MessageSquare,
    roles: ['admin', 'teacher', 'student', 'parent'],
    children: [
      { title: "Messages", href: "/communication/messages" },
      { title: "Announcements", href: "/communication/announcements" },
      { title: "Discussion Forums", href: "/communication/forums" },
    ],
  },
  {
    title: "Parents Portal",
    icon: GraduationCap,
    roles: ['admin', 'parent'],
    children: [
      { title: "Overview", href: "/parents" },
      { title: "Student Progress", href: "/parents/progress" },
      { title: "Fee Details", href: "/parents/fees" },
      { title: "Communication", href: "/parents/communication" },
    ],
  },
  {
    title: "Career Portal",
    icon: Briefcase,
    roles: ['admin', 'teacher', 'student'],
    children: [
      { title: "Job Listings", href: "/career/jobs" },
      { title: "Resume Builder", href: "/career/resume" },
      { title: "Career Resources", href: "/career/resources" },
    ],
  },
  {
    title: "Analytics",
    icon: BarChart3,
    roles: ['admin', 'teacher'],
    children: [
      { title: "Dashboard", href: "/analytics" },
      { title: "Student Performance", href: "/analytics/performance" },
      { title: "Financial Reports", href: "/analytics/financial" },
      { title: "Attendance Analytics", href: "/analytics/attendance" },
    ],
  },
  {
    title: "Administration",
    icon: Shield,
    roles: ['admin'],
    children: [
      { title: "User Management", href: "/admin/users" },
      { title: "Roles & Permissions", href: "/admin/roles" },
      { title: "System Config", href: "/admin/config" },
      { title: "Security", href: "/admin/security" },
      { title: "Audit Logs", href: "/admin/logs" },
    ],
  },
  {
    title: "Settings",
    icon: Settings,
    roles: ['admin', 'teacher', 'student', 'parent'],
    children: [
      { title: "Notifications", href: "/settings" },
    ],
  },
];

// Child items visible only to students (filter LMS children)
const studentLMSChildren = [
  { title: "Course Catalog", href: "/lms/courses" },
  { title: "My Progress", href: "/lms/progress" },
  { title: "Assignments", href: "/lms/assignments" },
  { title: "Achievements", href: "/lms/achievements" },
  { title: "Leaderboard", href: "/lms/leaderboard" },
];

const teacherLMSChildren = [
  { title: "Course Catalog", href: "/lms/courses" },
  { title: "Assignments", href: "/lms/assignments" },
  { title: "Instructor Dashboard", href: "/lms/instructor" },
  { title: "Assignment Grading", href: "/lms/grading" },
  { title: "Quiz Essay Grading", href: "/lms/quiz-grading" },
  { title: "Question Bank", href: "/lms/question-bank" },
  { title: "Exam Analytics", href: "/lms/exam-analytics" },
];

function getFilteredNavigation(userRole: AppRole | null): NavItem[] {
  return navigation
    .filter(item => !item.roles || !userRole || item.roles.includes(userRole))
    .map(item => {
      // Filter LMS children based on role
      if (item.title === "Learning (LMS)" && userRole === 'student') {
        return { ...item, children: studentLMSChildren };
      }
      if (item.title === "Learning (LMS)" && userRole === 'teacher') {
        return { ...item, children: teacherLMSChildren };
      }
      return item;
    });
}

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { user, userRole, signOut } = useAuth();
  const [expandedItems, setExpandedItems] = useState<string[]>(["Student Management"]);

  const filteredNav = getFilteredNavigation(userRole);

  const toggleExpanded = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]
    );
  };

  const isActive = (href?: string) => {
    if (!href) return false;
    return location.pathname === href || location.pathname.startsWith(href + "/");
  };

  const roleLabel: Record<AppRole, string> = {
    admin: 'Super Admin',
    teacher: 'Instructor',
    student: 'Student',
    parent: 'Parent',
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen w-72 bg-sidebar text-sidebar-foreground flex flex-col transition-transform duration-300 lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        style={{ background: "var(--gradient-sidebar)" }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center">
              <School className="w-6 h-6 text-accent-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg">EduManager</h1>
              <p className="text-xs text-sidebar-foreground/60">Learning Platform</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-sidebar-foreground"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-3">
          <ul className="space-y-1">
            {filteredNav.map((item) => (
              <li key={item.title}>
                {item.children ? (
                  <div>
                    <button
                      onClick={() => toggleExpanded(item.title)}
                      className={cn(
                        "nav-link w-full justify-between",
                        expandedItems.includes(item.title) && "bg-sidebar-accent/50"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <item.icon className="w-5 h-5" />
                        {item.title}
                      </span>
                      {expandedItems.includes(item.title) ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    {expandedItems.includes(item.title) && (
                      <ul className="mt-1 ml-4 pl-4 border-l border-sidebar-border/50 space-y-1">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link
                              to={child.href}
                              className={cn(
                                "nav-link text-sm py-2",
                                isActive(child.href) && "nav-link-active"
                              )}
                              onClick={onClose}
                            >
                              {child.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.href!}
                    className={cn(
                      "nav-link",
                      isActive(item.href) && "nav-link-active"
                    )}
                    onClick={onClose}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent/30">
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
              <UserCog className="w-5 h-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">
                {user?.user_metadata?.full_name || user?.email || 'User'}
              </p>
              <p className="text-xs text-sidebar-foreground/60">
                {userRole ? roleLabel[userRole] : 'Loading...'}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-foreground/60 hover:text-sidebar-foreground"
              onClick={signOut}
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
