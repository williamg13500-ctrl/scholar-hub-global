import OAuthConsent from "./pages/OAuthConsent";
import { lazy, Suspense } from "react";
import ErrorBoundary from "@/components/ErrorBoundary";
import RouteFallback from "@/components/RouteFallback";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { AuthProvider } from "@/components/AuthProvider";
import ProtectedRoute from "@/components/ProtectedRoute";
import PortalLayout from "@/components/PortalLayout";

import Index from "./pages/Index";
const AboutPage = lazy(() => import("./pages/AboutPage"));
const SchoolsPage = lazy(() => import("./pages/SchoolsPage"));
const SchoolDetailPage = lazy(() => import("./pages/SchoolDetailPage"));
const ProgramsPage = lazy(() => import("./pages/ProgramsPage"));
const ProgramDetailPage = lazy(() => import("./pages/ProgramDetailPage"));
const CoursesCatalogPage = lazy(() => import("./pages/CoursesCatalogPage"));
const CourseCatalogDetailPage = lazy(() => import("./pages/CourseCatalogDetailPage"));
const DepartmentsPage = lazy(() => import("./pages/DepartmentsPage"));
const DepartmentDetailPage = lazy(() => import("./pages/DepartmentDetailPage"));
const InterdisciplinaryPage = lazy(() => import("./pages/InterdisciplinaryPage"));
const InterdisciplinaryDetailPage = lazy(() => import("./pages/InterdisciplinaryDetailPage"));
const FacultyPage = lazy(() => import("./pages/FacultyPage"));
const FacultyDetailPage = lazy(() => import("./pages/FacultyDetailPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const AdmissionsPage = lazy(() => import("./pages/AdmissionsPage"));
const ExperiencePage = lazy(() => import("./pages/ExperiencePage"));
const LabsPage = lazy(() => import("./pages/LabsPage"));
const ResearchPage = lazy(() => import("./pages/ResearchPage"));
const CommunityPage = lazy(() => import("./pages/CommunityPage"));
const StudioPage = lazy(() => import("./pages/StudioPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage"));
const VerifyCertificatePage = lazy(() => import("./pages/VerifyCertificatePage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CoursesPage = lazy(() => import("./pages/CoursesPage"));
const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage"));
const AssignmentPage = lazy(() => import("./pages/AssignmentPage"));
const LessonPage = lazy(() => import("./pages/LessonPage"));
const ChatPage = lazy(() => import("./pages/ChatPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const CertificatePage = lazy(() => import("./pages/CertificatePage"));
const AcademicRecordPage = lazy(() => import("./pages/AcademicRecordPage"));
const CredentialsPage = lazy(() => import("./pages/CredentialsPage"));
const MyAssignmentsPage = lazy(() => import("./pages/MyAssignmentsPage"));
const LecturesPage = lazy(() => import("./pages/LecturesPage"));

const ApplicationPage = lazy(() => import("./pages/ApplicationPage"));
const MyProgramPage = lazy(() => import("./pages/MyProgramPage"));

const NotFound = lazy(() => import("./pages/NotFound"));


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
          <ErrorBoundary>
          <Suspense fallback={<RouteFallback />}>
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
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/community" element={<CommunityPage />} />
            {/* Lectures are for signed-in users only: the portal guard asks visitors to sign in, then returns them. */}
            <Route path="/lectures" element={<Navigate to="/portal/lectures" replace />} />
            <Route path="/studio" element={<StudioPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/verify" element={<VerifyCertificatePage />} />
            <Route path="/verify/:code" element={<VerifyCertificatePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

            {/* Student portal */}
            <Route path="/dashboard" element={<Portal><Dashboard /></Portal>} />
            <Route path="/portal/courses" element={<Portal><CoursesPage /></Portal>} />
            <Route path="/portal/courses/:courseId" element={<Portal><CourseDetailPage /></Portal>} />
            <Route
              path="/portal/courses/:courseId/assignments/:assignmentId"
              element={<Portal><AssignmentPage /></Portal>}
            />
            <Route
              path="/portal/courses/:courseId/lessons/:lessonId"
              element={<Portal><LessonPage /></Portal>}
            />
            <Route path="/portal/lectures" element={<Portal><LecturesPage /></Portal>} />
            <Route path="/portal/assignments" element={<Portal><MyAssignmentsPage /></Portal>} />

            <Route path="/portal/application" element={<Portal><ApplicationPage /></Portal>} />
            <Route path="/portal/program" element={<Portal><MyProgramPage /></Portal>} />

            <Route path="/portal/record" element={<Portal><AcademicRecordPage /></Portal>} />
            <Route path="/portal/credentials" element={<Portal><CredentialsPage /></Portal>} />
            <Route path="/chat" element={<Portal><ChatPage /></Portal>} />
            <Route path="/profile" element={<Portal><ProfilePage /></Portal>} />
            <Route path="/projects" element={<Portal><ProjectsPage /></Portal>} />
            <Route path="/admin" element={<Portal adminOnly><AdminPage /></Portal>} />
            <Route
              path="/certificates/:certificateId"
              element={<Portal><CertificatePage /></Portal>}
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
          </ErrorBoundary>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
