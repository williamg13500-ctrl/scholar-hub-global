import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import PortalLayout from "@/components/PortalLayout";

import Index from "./pages/Index";
import AboutPage from "./pages/AboutPage";
import SchoolsPage from "./pages/SchoolsPage";
import SchoolDetailPage from "./pages/SchoolDetailPage";
import ProgramsPage from "./pages/ProgramsPage";
import ProgramDetailPage from "./pages/ProgramDetailPage";
import CoursesCatalogPage from "./pages/CoursesCatalogPage";
import CourseCatalogDetailPage from "./pages/CourseCatalogDetailPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import DepartmentDetailPage from "./pages/DepartmentDetailPage";
import InterdisciplinaryPage from "./pages/InterdisciplinaryPage";
import InterdisciplinaryDetailPage from "./pages/InterdisciplinaryDetailPage";
import FacultyPage from "./pages/FacultyPage";
import FacultyDetailPage from "./pages/FacultyDetailPage";
import SearchPage from "./pages/SearchPage";
import AdmissionsPage from "./pages/AdmissionsPage";
import ExperiencePage from "./pages/ExperiencePage";
import LabsPage from "./pages/LabsPage";
import StudioPage from "./pages/StudioPage";
import ContactPage from "./pages/ContactPage";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import CoursesPage from "./pages/CoursesPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import AssignmentPage from "./pages/AssignmentPage";
import LessonPage from "./pages/LessonPage";
import ChatPage from "./pages/ChatPage";
import ProfilePage from "./pages/ProfilePage";
import ProjectsPage from "./pages/ProjectsPage";
import AdminPage from "./pages/AdminPage";
import CertificatePage from "./pages/CertificatePage";
import AcademicRecordPage from "./pages/AcademicRecordPage";
import CredentialsPage from "./pages/CredentialsPage";
import MyAssignmentsPage from "./pages/MyAssignmentsPage";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

/** Legacy /catalog/:courseSlug links now resolve on the unified course catalog. */
const LegacyCatalogCourse = () => {
  const { courseSlug = "" } = useParams();
  return <Navigate to={`/courses/${courseSlug}`} replace />;
};

/** Every authenticated page shares the portal shell: sidebar, top bar and mobile tab bar. */
const Portal = ({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) => (
  <ProtectedRoute adminOnly={adminOnly}>
    <PortalLayout>{children}</PortalLayout>
  </ProtectedRoute>
);


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public university site */}
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/search" element={<SearchPage />} />

            <Route path="/schools" element={<SchoolsPage />} />
            <Route path="/schools/:schoolSlug" element={<SchoolDetailPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/departments/:departmentSlug" element={<DepartmentDetailPage />} />
            <Route path="/programs" element={<ProgramsPage />} />
            <Route path="/programs/:programSlug" element={<ProgramDetailPage />} />
            <Route path="/courses" element={<CoursesCatalogPage />} />
            <Route path="/courses/:courseKey" element={<CourseCatalogDetailPage />} />
            <Route path="/interdisciplinary" element={<InterdisciplinaryPage />} />
            <Route path="/interdisciplinary/:programSlug" element={<InterdisciplinaryDetailPage />} />
            <Route path="/faculty" element={<FacultyPage />} />
            <Route path="/faculty/:slug" element={<FacultyDetailPage />} />

            {/* Legacy catalog routes */}
            <Route path="/catalog" element={<Navigate to="/courses" replace />} />
            <Route path="/catalog/:courseSlug" element={<LegacyCatalogCourse />} />

            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/labs" element={<LabsPage />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/auth" element={<AuthPage />} />

            {/* Student portal */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/courses"
              element={
                <ProtectedRoute>
                  <CoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/courses/:courseId"
              element={
                <ProtectedRoute>
                  <CourseDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/courses/:courseId/assignments/:assignmentId"
              element={
                <ProtectedRoute>
                  <AssignmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/portal/courses/:courseId/lessons/:lessonId"
              element={
                <ProtectedRoute>
                  <LessonPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificates/:certificateId"
              element={
                <ProtectedRoute>
                  <CertificatePage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
