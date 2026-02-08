import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, BarChart3, Users, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

interface Department {
  id: string;
  name: string;
  description: string;
}

interface Course {
  id: string;
  department_id: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: string;
  is_live: boolean;
}

const CoursesPage = () => {
  const { user, loading } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [enrolling, setEnrolling] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: depts }, { data: coursesData }] = await Promise.all([
        supabase.from("departments").select("*"),
        supabase.from("courses").select("*").eq("is_live", true),
      ]);
      setDepartments(depts || []);
      setCourses(coursesData || []);

      if (user) {
        const { data: enrollments } = await supabase
          .from("enrollments")
          .select("course_id")
          .eq("user_id", user.id);
        setEnrolledIds(new Set(enrollments?.map((e) => e.course_id) || []));
      }
      setLoadingData(false);
    };
    fetchData();
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const filteredCourses = selectedDept
    ? courses.filter((c) => c.department_id === selectedDept)
    : courses;

  const handleEnroll = async (courseId: string) => {
    if (!user) return;
    setEnrolling(courseId);
    const { error } = await supabase.from("enrollments").insert({
      user_id: user.id,
      course_id: courseId,
    });
    if (error) {
      toast.error("Failed to enroll");
    } else {
      setEnrolledIds((prev) => new Set(prev).add(courseId));
      toast.success("Enrolled successfully!");
    }
    setEnrolling(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <Link to="/dashboard" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground">Browse Courses</h1>
          <p className="mt-2 text-muted-foreground">Explore live courses by department</p>
        </motion.div>

        {/* Department filters */}
        <div className="mt-8 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedDept(null)}
            className={`rounded-lg px-4 py-2 font-heading text-sm transition-all ${
              !selectedDept ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            All Departments
          </button>
          {departments.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`rounded-lg px-4 py-2 font-heading text-sm transition-all ${
                selectedDept === dept.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {dept.name}
            </button>
          ))}
        </div>

        {/* Courses grid */}
        {loadingData ? (
          <p className="mt-8 text-muted-foreground">Loading courses...</p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, i) => {
              const dept = departments.find((d) => d.id === course.department_id);
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="gradient-card rounded-xl border border-border/50 p-6 flex flex-col"
                >
                  <div className="text-xs font-heading text-primary mb-2">{dept?.name}</div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 flex-1">{course.description}</p>
                  <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users size={12} /> {course.instructor}</span>
                    <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                    <span className="flex items-center gap-1"><BarChart3 size={12} /> {course.level}</span>
                  </div>
                  {isEnrolled ? (
                    <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 font-heading text-sm text-primary">
                      <CheckCircle2 size={16} /> Enrolled
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEnroll(course.id)}
                      disabled={enrolling === course.id}
                      className="rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
                    >
                      {enrolling === course.id ? "Enrolling..." : "Enroll Now"}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default CoursesPage;
