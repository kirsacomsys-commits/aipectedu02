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
import AdmissionForm from "./pages/AdmissionForm";
import ExamManagement from "./pages/ExamManagement";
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
            
            {/* Protected Dashboard routes - all authenticated users */}
            <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
              {/* All roles */}
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/events" element={<Events />} />
              <Route path="/notifications" element={<NotificationCenter />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/settings/*" element={<Settings />} />
              <Route path="/communication/*" element={<Dashboard />} />

              {/* Student & Admin */}
              <Route path="/student-portal" element={
                <ProtectedRoute allowedRoles={['admin', 'student']}>
                  <StudentPortal />
                </ProtectedRoute>
              } />

              {/* Admin & Teacher: Student Management */}
              <Route path="/students" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <Students />
                </ProtectedRoute>
              } />
              <Route path="/students/:id" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <StudentDetail />
                </ProtectedRoute>
              } />
              <Route path="/students/admission" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <AdmissionForm />
                </ProtectedRoute>
              } />

              {/* Admin & Teacher: Attendance */}
              <Route path="/attendance" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <Attendance />
                </ProtectedRoute>
              } />
              <Route path="/attendance/*" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <Attendance />
                </ProtectedRoute>
              } />

              {/* Admin only: Fees */}
              <Route path="/fees" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Fees />
                </ProtectedRoute>
              } />
              <Route path="/fees/*" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <Fees />
                </ProtectedRoute>
              } />

              {/* Admin & Parent: Parents Portal */}
              <Route path="/parents" element={
                <ProtectedRoute allowedRoles={['admin', 'parent']}>
                  <ParentsPortal />
                </ProtectedRoute>
              } />

              {/* LMS: all except parent */}
              <Route path="/lms/courses" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <CourseCatalog />
                </ProtectedRoute>
              } />
              <Route path="/lms/courses/:courseId" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <LessonViewer />
                </ProtectedRoute>
              } />
              <Route path="/lms/assignments" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <Assignments />
                </ProtectedRoute>
              } />
              <Route path="/lms/progress" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <StudentProgress />
                </ProtectedRoute>
              } />
              <Route path="/lms/leaderboard" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <Leaderboard />
                </ProtectedRoute>
              } />
              <Route path="/lms/achievements" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <Achievements />
                </ProtectedRoute>
              } />
              <Route path="/lms/discussions/:courseId" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <DiscussionForum />
                </ProtectedRoute>
              } />
              <Route path="/lms/quiz/:quizId" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <TakeQuiz />
                </ProtectedRoute>
              } />

              {/* LMS: Admin & Teacher only */}
              <Route path="/lms/instructor" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <InstructorDashboard />
                </ProtectedRoute>
              } />
              <Route path="/lms/grading" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <GradingInterface />
                </ProtectedRoute>
              } />
              <Route path="/lms/quiz-grading" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <QuizEssayGrading />
                </ProtectedRoute>
              } />
              <Route path="/lms/question-bank" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <QuestionBank />
                </ProtectedRoute>
              } />
              <Route path="/lms/exam-analytics" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <ExamAnalytics />
                </ProtectedRoute>
              } />
              <Route path="/lms/quizzes/:courseId" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <QuizManagement />
                </ProtectedRoute>
              } />
              <Route path="/lms/*" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <CourseCatalog />
                </ProtectedRoute>
              } />

              {/* Examinations: admin, teacher, student */}
              <Route path="/exams/management" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <ExamManagement />
                </ProtectedRoute>
              } />
              <Route path="/exams/marks" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <ExamManagement />
                </ProtectedRoute>
              } />
              <Route path="/exams/gradebook" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <ExamManagement />
                </ProtectedRoute>
              } />
              <Route path="/exams/*" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <ExamManagement />
                </ProtectedRoute>
              } />

              {/* Career Portal: admin, teacher, student */}
              <Route path="/careers" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <JobListings />
                </ProtectedRoute>
              } />
              <Route path="/careers/jobs" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <JobListings />
                </ProtectedRoute>
              } />
              <Route path="/career/jobs" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <JobListings />
                </ProtectedRoute>
              } />
              <Route path="/careers/resume" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <ResumeBuilder />
                </ProtectedRoute>
              } />
              <Route path="/career/resume" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <ResumeBuilder />
                </ProtectedRoute>
              } />
              <Route path="/careers/resources" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <CareerResources />
                </ProtectedRoute>
              } />
              <Route path="/career/resources" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher', 'student']}>
                  <CareerResources />
                </ProtectedRoute>
              } />

              {/* Analytics: Admin & Teacher */}
              <Route path="/analytics/*" element={
                <ProtectedRoute allowedRoles={['admin', 'teacher']}>
                  <Dashboard />
                </ProtectedRoute>
              } />

              {/* Admin only */}
              <Route path="/admin/users" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminPanel />
                </ProtectedRoute>
              } />
              <Route path="/admin/*" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminPanel />
                </ProtectedRoute>
              } />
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
