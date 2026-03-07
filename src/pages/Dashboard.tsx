import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Navigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BookOpen, GraduationCap, MessageCircle, LogOut, ChevronRight, Trophy } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

interface Enrollment {
  id: string;
  course_id: string;
  progress: number;
  enrolled_at: string;
  course_title: string;
  department_name: string;
}

const Dashboard = () => {
  const { user, loading, signOut } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [profile, setProfile] = useState<{ full_name: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .single();
      setProfile(profileData);

      // Fetch enrollments with course info
      const { data: enrollData, error } = await supabase
        .from("enrollments")
        .select("id, course_id, progress, enrolled_at")
        .eq("user_id", user.id);

      if (error) {
        console.error(error);
        setLoadingData(false);
        return;
      }

      if (enrollData && enrollData.length > 0) {
        const courseIds = enrollData.map((e) => e.course_id);
        const { data: courses } = await supabase
          .from("courses")
          .select("id, title, department_id")
          .in("id", courseIds);

        const deptIds = [...new Set(courses?.map((c) => c.department_id) || [])];
        const { data: depts } = await supabase
          .from("departments")
          .select("id, name")
          .in("id", deptIds);

        const enriched: Enrollment[] = enrollData.map((e) => {
          const course = courses?.find((c) => c.id === e.course_id);
          const dept = depts?.find((d) => d.id === course?.department_id);
          return {
            ...e,
            course_title: course?.title || "Unknown",
            department_name: dept?.name || "Unknown",
          };
        });
        setEnrollments(enriched);
      }
      setLoadingData(false);
    };
    fetchData();
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/courses" className="font-heading text-sm text-muted-foreground hover:text-primary transition-colors">
              Courses
            </Link>
            <Link to="/chat" className="font-heading text-sm text-muted-foreground hover:text-primary transition-colors">
              AI Tutor
            </Link>
            <Link to="/profile" className="font-heading text-sm text-muted-foreground hover:text-primary transition-colors">
              Profile
            </Link>
            <Link to="/admin" className="font-heading text-sm text-muted-foreground hover:text-primary transition-colors">
              Admin
            </Link>
            <button
              onClick={() => { signOut(); toast.success("Signed out"); }}
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-heading text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Welcome, <span className="text-primary">{profile?.full_name || "Student"}</span>
          </h1>
          <p className="mt-2 text-muted-foreground">Here's your learning dashboard</p>
        </motion.div>

        {/* Quick Actions */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { icon: BookOpen, label: "Browse Courses", to: "/courses", desc: "Explore all departments" },
            { icon: MessageCircle, label: "AI Tutor", to: "/chat", desc: "Ask anything" },
            { icon: GraduationCap, label: "My Courses", to: "#enrollments", desc: `${enrollments.length} enrolled` },
          ].map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="group gradient-card flex items-center gap-4 rounded-xl border border-border/50 p-5 transition-all hover:border-primary/30 hover:box-glow"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <action.icon size={20} />
              </div>
              <div className="flex-1">
                <div className="font-heading text-sm font-semibold text-foreground">{action.label}</div>
                <div className="text-xs text-muted-foreground">{action.desc}</div>
              </div>
              <ChevronRight size={16} className="text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>

        {/* Enrollments */}
        <div id="enrollments" className="mt-12">
          <h2 className="font-display text-xl font-bold text-foreground mb-6">My Enrolled Courses</h2>
          {loadingData ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : enrollments.length === 0 ? (
            <div className="gradient-card rounded-xl border border-border/50 p-10 text-center">
              <Trophy size={40} className="mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">You haven't enrolled in any courses yet.</p>
              <Link to="/courses" className="mt-4 inline-block rounded-lg bg-primary px-6 py-2 font-heading text-sm font-semibold text-primary-foreground">
                Browse Courses
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {enrollments.map((enroll) => (
                <div
                  key={enroll.id}
                  className="gradient-card rounded-xl border border-border/50 p-6"
                >
                  <div className="text-xs font-heading text-primary mb-1">{enroll.department_name}</div>
                  <h3 className="font-heading text-base font-semibold text-foreground">{enroll.course_title}</h3>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Progress</span>
                      <span>{enroll.progress}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary">
                      <div
                        className="h-2 rounded-full bg-primary transition-all"
                        style={{ width: `${enroll.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
