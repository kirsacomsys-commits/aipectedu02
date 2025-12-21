import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";
import Fees from "./pages/Fees";
import ParentsPortal from "./pages/ParentsPortal";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Landing page */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Dashboard routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/*" element={<Students />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/attendance/*" element={<Attendance />} />
            <Route path="/fees" element={<Fees />} />
            <Route path="/fees/*" element={<Fees />} />
            <Route path="/parents" element={<ParentsPortal />} />
            <Route path="/lms/*" element={<Dashboard />} />
            <Route path="/exams/*" element={<Dashboard />} />
            <Route path="/communication/*" element={<Dashboard />} />
            <Route path="/careers" element={<Dashboard />} />
            <Route path="/analytics/*" element={<Dashboard />} />
            <Route path="/admin/*" element={<Dashboard />} />
          </Route>
          
          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
