import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, CheckCircle2, Circle, PlayCircle, FileText, Lock, Award, ClipboardList, ExternalLink } from "lucide-react";
import mascotLogo from "@/assets/mascot-logo.png";
import { useCourseAssignments } from "@/hooks/useAssignments";

interface Lesson {
  id: string;
  title: string;
  order_index: number;
  video_url: string | null;
  content: string | null;
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  instructor: string | null;
  department_id: string;
}

const CourseDetailPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, loading } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [certificateId, setCertificateId] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const { data: assignments = [] } = useCourseAssignments(courseId);

  useEffect(() => {
    if (!courseId || !user) return;
    const fetchData = async () => {
      const [courseRes, lessonsRes, enrollmentRes, progressRes, certRes] = await Promise.all([
        supabase.from("courses").select("*").eq("id", courseId).single(),
        (supabase as any).from("lessons").select("id, title, order_index, video_url, content").eq("course_id", courseId).order("order_index"),
        supabase.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", courseId).maybeSingle(),
        (supabase as any).from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("completed", true),
        (supabase as any).from("certificates").select("id").eq("user_id", user.id).eq("course_id", courseId).maybeSingle(),
      ]);
      setCourse(courseRes.data as any);
      setLessons((lessonsRes.data || []) as Lesson[]);
      setIsEnrolled(!!enrollmentRes.data);
      setCompletedLessons(new Set((progressRes.data || []).map((p: any) => p.lesson_id)));
      setCertificateId((certRes.data as any)?.id || null);
      setLoadingData(false);
    };
    fetchData();
  }, [courseId, user]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const completedCount = lessons.filter(l => completedLessons.has(l.id)).length;
  const progressPct = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/courses" className="flex items-center gap-3">
            <img src={mascotLogo} alt="AI Scholar" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </Link>
          <Link to="/courses" className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Back to Courses
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-6 py-10">
        {loadingData ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : !course ? (
          <p className="text-muted-foreground">Course not found.</p>
        ) : (
          <>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h1 className="font-display text-3xl font-bold text-foreground">{course.title}</h1>
              <p className="mt-2 text-muted-foreground">{course.description}</p>
              {course.instructor && (
                <p className="mt-1 text-sm text-muted-foreground">Instructor: {course.instructor}</p>
              )}
            </motion.div>

            {isEnrolled && (
              <div className="mt-6 gradient-card rounded-xl border border-border/50 p-4">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>Course Progress</span>
                  <span>{completedCount}/{lessons.length} lessons • {progressPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
                </div>
                {progressPct >= 100 && certificateId && (
                  <Link
                    to={`/certificates/${certificateId}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary/10 border border-primary/30 px-4 py-2 font-heading text-sm font-semibold text-primary transition-all hover:bg-primary/20"
                  >
                    <Award size={16} /> View your certificate
                  </Link>
                )}
              </div>
            )}

            {!isEnrolled && (
              <div className="mt-6 gradient-card rounded-xl border border-border/50 p-6 text-center">
                <Lock size={32} className="mx-auto mb-3 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">Enroll in this course to access lessons</p>
                <Link to="/courses" className="rounded-lg bg-primary px-6 py-2 font-heading text-sm font-semibold text-primary-foreground">
                  Go to Courses
                </Link>
              </div>
            )}

            <div className="mt-8">
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                <BookOpen size={20} className="inline mr-2" />
                Lessons ({lessons.length})
              </h2>
              {lessons.length === 0 ? (
                <p className="text-muted-foreground">No lessons have been added yet.</p>
              ) : (
                <div className="space-y-3">
                  {lessons.map((lesson, i) => {
                    const isCompleted = completedLessons.has(lesson.id);
                    const prev = i > 0 ? lessons[i - 1] : null;
                    const isUnlocked = i === 0 || !prev || completedLessons.has(prev.id);
                    const accessible = isEnrolled && isUnlocked;
                    return (
                      <motion.div
                        key={lesson.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        {accessible ? (
                          <Link
                            to={`/courses/${courseId}/lessons/${lesson.id}`}
                            className="group flex items-center gap-4 gradient-card rounded-xl border border-border/50 p-4 transition-all hover:border-primary/30 hover:box-glow"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              {isCompleted ? <CheckCircle2 size={18} /> : lesson.video_url ? <PlayCircle size={18} /> : <FileText size={18} />}
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm font-semibold text-foreground">
                                {lesson.order_index + 1}. {lesson.title}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {lesson.video_url ? "Video" : "Text"} lesson
                                {isCompleted && " • Completed"}
                              </div>
                            </div>
                          </Link>
                        ) : (
                          <div className="flex items-center gap-4 gradient-card rounded-xl border border-border/50 p-4 opacity-60">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                              <Circle size={18} />
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm font-semibold text-muted-foreground">
                                {lesson.order_index + 1}. {lesson.title}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {!isEnrolled ? "Enroll to unlock" : `Complete "${prev?.title}" to unlock`}
                              </div>
                            </div>
                            <Lock size={14} className="text-muted-foreground" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Assignments */}
            <div className="mt-12">
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                <ClipboardList size={20} className="inline mr-2" />
                Assignments ({assignments.length})
              </h2>
              {assignments.length === 0 ? (
                <p className="text-muted-foreground">No assignments have been published yet.</p>
              ) : (
                <div className="space-y-3">
                  {assignments.map((assignment, i) => {
                    const dueOver = assignment.due_date && new Date(assignment.due_date) < new Date();
                    return (
                      <motion.div
                        key={assignment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        {isEnrolled ? (
                          <Link
                            to={`/courses/${courseId}/assignments/${assignment.id}`}
                            className="group flex items-center gap-4 gradient-card rounded-xl border border-border/50 p-4 transition-all hover:border-primary/30 hover:box-glow"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <ClipboardList size={18} />
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm font-semibold text-foreground">
                                {assignment.order_index + 1}. {assignment.title}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {assignment.max_points} points
                                {assignment.due_date && (
                                  <span className={dueOver ? " text-destructive" : ""}>
                                    {" "}• Due {new Date(assignment.due_date).toLocaleDateString()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <ExternalLink size={14} className="text-muted-foreground group-hover:text-primary" />
                          </Link>
                        ) : (
                          <div className="flex items-center gap-4 gradient-card rounded-xl border border-border/50 p-4 opacity-60">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                              <ClipboardList size={18} />
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm font-semibold text-muted-foreground">
                                {assignment.order_index + 1}. {assignment.title}
                              </div>
                              <div className="text-xs text-muted-foreground">Enroll to access this assignment</div>
                            </div>
                            <Lock size={14} className="text-muted-foreground" />
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default CourseDetailPage;
