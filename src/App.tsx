import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import Attendance from "./pages/Attendance";
import Fees from "./pages/Fees";
import ParentsPortal from "./pages/ParentsPortal";
import CourseCatalog from "./pages/lms/CourseCatalog";
import LessonViewer from "./pages/lms/LessonViewer";
import Assignments from "./pages/lms/Assignments";
import JobListings from "./pages/career/JobListings";
import ResumeBuilder from "./pages/career/ResumeBuilder";
import CareerResources from "./pages/career/CareerResources";
import StudentProgress from "./pages/StudentProgress";
import InstructorDashboard from "./pages/InstructorDashboard";
import GradingInterface from "./pages/lms/GradingInterface";
import QuizEssayGrading from "./pages/lms/QuizEssayGrading";
import QuestionBank from "./pages/lms/QuestionBank";
import ExamAnalytics from "./pages/lms/ExamAnalytics";
import DiscussionForum from "./pages/lms/DiscussionForum";
import QuizManagement from "./pages/lms/QuizManagement";
import TakeQuiz from "./pages/lms/TakeQuiz";
import Leaderboard from "./pages/Leaderboard";
import Achievements from "./pages/Achievements";
import AdminPanel from "./pages/AdminPanel";
import Events from "./pages/Events";
import Settings from "./pages/Settings";
import NotificationCenter from "./pages/NotificationCenter";
import StudentPortal from "./pages/StudentPortal";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Protected Dashboard routes */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/students/:id" element={<StudentDetail />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/attendance/*" element={<Attendance />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/fees/*" element={<Fees />} />
              <Route path="/parents" element={<ParentsPortal />} />
              
              {/* LMS Routes */}
              <Route path="/lms/courses" element={<CourseCatalog />} />
              <Route path="/lms/courses/:courseId" element={<LessonViewer />} />
              <Route path="/lms/assignments" element={<Assignments />} />
              <Route path="/lms/progress" element={<StudentProgress />} />
              <Route path="/lms/instructor" element={<InstructorDashboard />} />
              <Route path="/lms/grading" element={<GradingInterface />} />
              <Route path="/lms/quiz-grading" element={<QuizEssayGrading />} />
              <Route path="/lms/question-bank" element={<QuestionBank />} />
              <Route path="/lms/exam-analytics" element={<ExamAnalytics />} />
              <Route path="/lms/discussions/:courseId" element={<DiscussionForum />} />
              <Route path="/lms/quizzes/:courseId" element={<QuizManagement />} />
              <Route path="/lms/quiz/:quizId" element={<TakeQuiz />} />
              <Route path="/lms/leaderboard" element={<Leaderboard />} />
              <Route path="/lms/achievements" element={<Achievements />} />
              <Route path="/lms/*" element={<CourseCatalog />} />
              
              {/* Admin Routes */}
              <Route path="/admin/users" element={<AdminPanel />} />
              <Route path="/admin/*" element={<AdminPanel />} />
              
              {/* Career Portal Routes */}
              <Route path="/careers" element={<JobListings />} />
              <Route path="/careers/jobs" element={<JobListings />} />
              <Route path="/careers/resume" element={<ResumeBuilder />} />
              <Route path="/careers/resources" element={<CareerResources />} />
              
              {/* Events */}
              <Route path="/events" element={<Events />} />
              
              {/* Notification Center */}
              <Route path="/notifications" element={<NotificationCenter />} />
              
              {/* Student Portal */}
              <Route path="/student-portal" element={<StudentPortal />} />
              
              {/* Settings */}
              <Route path="/settings" element={<Settings />} />
              <Route path="/settings/*" element={<Settings />} />
              
              {/* Other routes */}
              <Route path="/exams/*" element={<Dashboard />} />
              <Route path="/communication/*" element={<Dashboard />} />
              <Route path="/analytics/*" element={<Dashboard />} />
              <Route path="/admin/*" element={<Dashboard />} />
            </Route>
            
            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
