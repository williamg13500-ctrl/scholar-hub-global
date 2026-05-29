import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, BarChart3, Users, CheckCircle2, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { useCourses, useDepartments, useEnroll, useEnrollments } from "@/hooks/useCatalog";

const CoursesPage = () => {
  const { data: departments = [] } = useDepartments();
  const { data: courses = [], isLoading } = useCourses(true);
  const { data: enrollments = [] } = useEnrollments();
  const enroll = useEnroll();

  const [selectedDept, setSelectedDept] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const enrolledIds = useMemo(
    () => new Set(enrollments.map((e: any) => e.course_id)),
    [enrollments]
  );

  const filtered = useMemo(() => {
    return courses.filter((c: any) => {
      if (selectedDept && c.department_id !== selectedDept) return false;
      if (query && !`${c.title} ${c.description}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [courses, selectedDept, query]);

  const handleEnroll = async (courseId: string) => {
    setEnrollingId(courseId);
    try {
      await enroll.mutateAsync(courseId);
      toast.success("Enrolled successfully!");
    } catch (e: any) {
      toast.error(e.message || "Failed to enroll");
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <main className="container mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">Course Catalog</h1>
          <p className="mt-2 text-muted-foreground">Live courses across all departments.</p>
        </motion.div>

        {/* Search */}
        <div className="mt-6 relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses..."
            className="w-full rounded-lg border border-border bg-secondary/50 pl-9 pr-4 py-2 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        {/* Department filters */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedDept(null)}
            className={`rounded-lg px-3 py-1.5 font-heading text-xs sm:text-sm transition-all ${
              !selectedDept ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {departments.map((dept: any) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`rounded-lg px-3 py-1.5 font-heading text-xs sm:text-sm transition-all ${
                selectedDept === dept.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {dept.name}
            </button>
          ))}
        </div>

        {/* Courses grid */}
        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="gradient-card animate-pulse rounded-xl border border-border/50 p-6 h-64" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 text-center text-muted-foreground">No courses match your filters.</div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course: any, i: number) => {
              const dept = departments.find((d: any) => d.id === course.department_id);
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  className="gradient-card rounded-xl border border-border/50 p-6 flex flex-col transition-all hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
                >
                  <div className="text-xs font-heading text-primary mb-2">{dept?.name}</div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4 flex-1">{course.description}</p>
                  <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users size={12} /> {course.instructor}</span>
                    {course.duration && <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>}
                    <span className="flex items-center gap-1"><BarChart3 size={12} /> {course.level}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/courses/${course.id}`}
                      className="flex-1 rounded-lg border border-border px-4 py-2 text-center font-heading text-sm text-foreground hover:border-primary/40 transition-colors"
                    >
                      View
                    </Link>
                    {isEnrolled ? (
                      <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 font-heading text-sm text-primary">
                        <CheckCircle2 size={16} /> Enrolled
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course.id)}
                        disabled={enrollingId === course.id}
                        className="rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50 flex items-center gap-2"
                      >
                        {enrollingId === course.id && <Loader2 size={14} className="animate-spin" />}
                        Enroll
                      </button>
                    )}
                  </div>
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
