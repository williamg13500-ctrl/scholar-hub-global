import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock, BarChart3, CheckCircle2, Search, AlertTriangle, Loader2, BookOpen, User } from "lucide-react";
import { toast } from "sonner";
import AppHeader from "@/components/AppHeader";
import { useCatalog, useEnrollInCourse } from "@/hooks/useAcademy";
import { useEnrollments } from "@/hooks/useCatalog";
import Seo from "@/components/Seo";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const CoursesPage = () => {
  const catalog = useCatalog();
  const { data: enrollments = [] } = useEnrollments();
  const enroll = useEnrollInCourse();

  const [subject, setSubject] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);

  const courses = catalog.data ?? [];
  const subjects = useMemo(
    () => Array.from(new Set(courses.map((c) => c.subject ?? c.category))).sort(),
    [courses],
  );
  const enrolled = useMemo(
    () => new Map((enrollments as any[]).map((e) => [e.course_id, e])),
    [enrollments],
  );

  const filtered = useMemo(
    () =>
      courses.filter((c) => {
        if (subject && (c.subject ?? c.category) !== subject) return false;
        if (level && c.level !== level) return false;
        if (query) {
          const hay = `${c.title} ${c.description ?? ""} ${(c.skills ?? []).join(" ")}`.toLowerCase();
          if (!hay.includes(query.toLowerCase())) return false;
        }
        return true;
      }),
    [courses, subject, level, query],
  );

  const handleEnroll = async (courseId: string) => {
    setEnrollingId(courseId);
    try {
      await enroll.mutateAsync(courseId);
      toast.success("Enrolled — open the course to start Lesson 1");
    } catch (e: any) {
      toast.error(e.message || "Could not enroll");
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="Course Catalog — Scholars University Academy"
        description="Browse Scholars University Academy courses in programming, data, mathematics, business and science, each with real lessons, exercises and graded knowledge checks."
        path="/portal/courses"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Scholars University Academy course catalog",
          itemListElement: (catalog.data ?? []).slice(0, 25).map((course: any, i: number) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Course",
              name: course.title,
              description: course.description ?? undefined,
              url: `https://aischolarhub.online/courses/${course.id}`,
              provider: {
                "@type": "Organization",
                name: "Scholars University Academy",
                url: "https://aischolarhub.online",
              },
            },
          })),
        }}
      />
      <AppHeader />

      <main className="container mx-auto px-4 py-8 sm:px-6 sm:py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">Scholars University Academy</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Every published course here has real modules, lessons, practice activities and graded knowledge
            checks. Your progress is saved to your account.
          </p>
        </motion.div>

        <div className="relative mt-6 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="course-search"
            aria-label="Search courses and skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses and skills…"
            className="w-full rounded-lg border border-border bg-secondary/50 py-2 pl-9 pr-4 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={() => setSubject(null)}
            className={`rounded-lg px-3 py-1.5 font-heading text-xs transition-all sm:text-sm ${
              !subject ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            All subjects
          </button>
          {subjects.map((s) => (
            <button
              key={s}
              onClick={() => setSubject(s)}
              className={`rounded-lg px-3 py-1.5 font-heading text-xs transition-all sm:text-sm ${
                subject === s ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => setLevel(null)}
            className={`rounded-lg px-3 py-1.5 font-heading text-xs transition-all ${
              !level ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            Any level
          </button>
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`rounded-lg px-3 py-1.5 font-heading text-xs transition-all ${
                level === l ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {catalog.isLoading ? (
          <div className="mt-8 flex items-center gap-2 text-muted-foreground">
            <Loader2 size={16} className="animate-spin" /> Loading catalog…
          </div>
        ) : catalog.isError ? (
          <div className="gradient-card mt-8 rounded-xl border border-destructive/40 p-6">
            <div className="mb-2 flex items-center gap-2 font-heading text-foreground">
              <AlertTriangle size={18} className="text-destructive" /> Courses failed to load
            </div>
            <button
              onClick={() => catalog.refetch()}
              className="mt-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground"
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 text-center text-muted-foreground">No courses match your filters.</div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course, i) => {
              const enrollment = enrolled.get(course.id);
              return (
                <motion.div
                  key={course.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  className="gradient-card flex flex-col rounded-xl border border-border/50 p-5 transition-all hover:border-primary/40"
                >
                  <div className="mb-2 text-xs font-heading text-primary">{course.subject ?? course.category}</div>
                  <h3 className="mb-2 font-heading text-lg font-semibold text-foreground">{course.title}</h3>
                  <p className="mb-4 flex-1 text-sm text-muted-foreground">{course.description}</p>

                  <div className="mb-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <BookOpen size={12} /> {course.lessonCount} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {Math.round(course.totalMinutes / 6) / 10}h
                    </span>
                    <span className="flex items-center gap-1">
                      <BarChart3 size={12} /> {course.level}
                    </span>
                    <span className="flex items-center gap-1">
                      <User size={12} /> {course.instructor_name}
                    </span>
                  </div>

                  {enrollment && (
                    <div className="mb-3">
                      <div className="h-1.5 rounded-full bg-secondary">
                        <div
                          className="h-1.5 rounded-full bg-primary"
                          style={{ width: `${enrollment.progress ?? 0}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{enrollment.progress ?? 0}% complete</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Link
                      to={`/portal/courses/${course.id}`}
                      className="flex-1 rounded-lg border border-border px-4 py-2 text-center font-heading text-sm text-foreground transition-colors hover:border-primary/40"
                    >
                      {enrollment ? "Continue" : "View course"}
                    </Link>
                    {enrollment ? (
                      <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 font-heading text-sm text-primary">
                        <CheckCircle2 size={16} />
                      </div>
                    ) : (
                      <button
                        onClick={() => handleEnroll(course.id)}
                        disabled={enrollingId === course.id}
                        className="rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-60"
                      >
                        {enrollingId === course.id ? "…" : "Enroll"}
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
