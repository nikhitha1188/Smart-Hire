import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "@/pages/ProtectedRoute";
import Index from "./pages/Index";
import CandidateDashboard from "./pages/CandidateDashboard";
import InterviewSetup from "./pages/InterviewSetup";
import InterviewRoom from "./pages/InterviewRoom";
import CodeLab from "./pages/CodeLab";
import PracticeLab from "./pages/PracticeLab";
import ResumeScanner from "./pages/ResumeScanner";
import EvaluationChamber from "./pages/EvaluationChamber";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CandidateDetail from "./pages/CandidateDetail";
import Login from "./pages/Login";
import RecruiterLogin from "./pages/RecruiterLogin";
import Signup from "./pages/Signup";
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
            <Route path="/login" element={<Login />} />
            <Route path="/recruiter/login" element={<RecruiterLogin />} />
            <Route path="/signup" element={<Signup />} />

            {/* Shared routes */}
            <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />

            {/* Candidate-only routes */}
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["candidate"]}><CandidateDashboard /></ProtectedRoute>} />
            <Route path="/setup" element={<ProtectedRoute allowedRoles={["candidate"]}><InterviewSetup /></ProtectedRoute>} />
            <Route path="/interview" element={<ProtectedRoute allowedRoles={["candidate"]}><InterviewRoom /></ProtectedRoute>} />
            <Route path="/practice" element={<ProtectedRoute allowedRoles={["candidate"]}><PracticeLab /></ProtectedRoute>} />
            <Route path="/resume-scan" element={<ProtectedRoute allowedRoles={["candidate"]}><ResumeScanner /></ProtectedRoute>} />
            <Route path="/code-lab" element={<ProtectedRoute allowedRoles={["candidate"]}><CodeLab /></ProtectedRoute>} />
            <Route path="/evaluation/:id" element={<ProtectedRoute allowedRoles={["candidate"]}><EvaluationChamber /></ProtectedRoute>} />

            {/* Recruiter-only routes */}
            <Route path="/recruiter/dashboard" element={<ProtectedRoute allowedRoles={["recruiter"]}><RecruiterDashboard /></ProtectedRoute>} />
            <Route path="/recruiter/candidate/:id" element={<ProtectedRoute allowedRoles={["recruiter"]}><CandidateDetail /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
