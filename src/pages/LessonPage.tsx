import { useEffect } from "react";
import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LessonMarkdown from "@/components/lesson/LessonMarkdown";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Target,
  AlertTriangle,
  Loader2,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import LessonQuizRunner from "@/components/LessonQuiz";
import LessonTutor from "@/components/LessonTutor";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useUserRole";
import {
  useCourseDetail,
  useLessonDetail,
  useEnrollInCourse,
  useMarkLessonComplete,
  useIssueCertificate,

  useTouchLesson,
} from "@/hooks/useAcademy";

const LessonPage = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { user, loading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const courseQuery = useCourseDetail(courseId);
  const lessonQuery = useLessonDetail(lessonId);
  const enroll = useEnrollInCourse();
  const markComplete = useMarkLessonComplete();
  const issueCertificate = useIssueCertificate();

  const touch = useTouchLesson();

  const lessonData = lessonQuery.data;
  const courseData = courseQuery.data;

  useEffect(() => {
    if (lessonId && courseData?.course.id && lessonData?.lesson) {
      touch.mutate({ lessonId, courseId: courseData.course.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, courseData?.course.id, lessonData?.lesson?.id]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;

  const lessons = courseData?.lessons ?? [];
  const index = lessons.findIndex((l) => l.id === lessonId);
  const prev = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;

  const quiz = lessonData?.quiz ?? null;
  const quizPassed = lessonData?.quizPassed ?? false;
  const completed = lessonData?.completed ?? false;
  const enrollmentStatus = courseData?.enrollment?.status ?? null;
  const isEnrolled = enrollmentStatus === "active" || isAdmin;
  const canComplete = isEnrolled && (!quiz || quizPassed);

  const handleEnroll = async () => {
    if (!courseData) return;
    try {
      await enroll.mutateAsync(courseData.course.id);
      await Promise.all([courseQuery.refetch(), lessonQuery.refetch()]);
      toast.success("Enrolled — you can now take quizzes and save progress");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not enroll");
    }
  };

  const handleComplete = async () => {
    if (!lessonId || !courseData) return;
    if (!canComplete) {
      toast.error(`Pass the knowledge check (${quiz?.passing_score}%) to complete this lesson`);
      return;
    }
    try {
      await markComplete.mutateAsync({ lessonId, courseId: courseData.course.id });
      const [refreshed] = await Promise.all([courseQuery.refetch(), lessonQuery.refetch()]);
      const finished = (refreshed.data?.progressPct ?? 0) >= 100;
      if (finished) {
        try {
          const cert = await issueCertificate.mutateAsync(courseData.course.id);
          if (cert) toast.success("Course complete — certificate issued!");
        } catch {
          toast.message("Course complete. Your certificate will appear shortly.");
        }
      } else {
        toast.success(next ? "Lesson complete — next lesson unlocked" : "Lesson complete!");
      }
      if (!next) navigate(`/portal/courses/${courseId}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not save your progress");
    }
  };


  const isLoading = courseQuery.isLoading || lessonQuery.isLoading;
  const failed = courseQuery.isError || lessonQuery.isError;

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <Link
            to={`/portal/courses/${courseId}`}
            className="inline-flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft size={16} /> Back to {courseData?.course.title ?? "course"}
          </Link>
        </div>
        {isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 size={16} className="animate-spin" /> Loading lesson…
          </div>
        ) : failed ? (
          <div className="gradient-card rounded-xl border border-destructive/40 p-6">
            <div className="mb-2 flex items-center gap-2 font-heading text-foreground">
              <AlertTriangle size={18} className="text-destructive" /> Lesson temporarily unavailable
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              We could not load this lesson. Check your connection and try again.
            </p>
            <button
              onClick={() => {
                courseQuery.refetch();
                lessonQuery.refetch();
              }}
              className="rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground"
            >
              Retry
            </button>
          </div>
        ) : !lessonData?.lesson || !courseData ? (
          <div className="gradient-card rounded-xl border border-border/50 p-6 text-muted-foreground">
            {courseData?.enrollment?.status === "pending"
              ? "Your enrollment request is awaiting administrator approval. Lecture content remains locked until approval."
              : courseData?.enrollment?.status
                ? `Your enrollment is ${courseData.enrollment.status}. Lecture content is unavailable for this status.`
                : "This lesson does not exist or is not published. Request course enrollment before opening lesson content."}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <BookOpen size={14} />
              <span>{courseData.course.title}</span>
              {lessonData.module && <span>• {lessonData.module.title}</span>}
              <span>• Lesson {index + 1} of {lessons.length}</span>
              <span className="flex items-center gap-1">
                <Clock size={12} /> {lessonData.lesson.estimated_minutes} min
              </span>
            </div>
            <h1 className="mb-4 font-display text-2xl font-bold text-foreground sm:text-3xl">
              {lessonData.lesson.title}
            </h1>

            {!isEnrolled && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded border border-primary/40 bg-primary/10 p-4">
                <p className="font-body text-sm text-foreground">
                  Enroll in this course to submit quizzes, save lesson progress, and earn your certificate.
                </p>
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={enroll.isPending}
                  className="btn-primary !px-4 !py-2 !text-sm disabled:opacity-60"
                >
                  {enroll.isPending ? "Enrolling…" : "Enroll for free"}
                </button>
              </div>
            )}

            {lessonData.lesson.objective && (
              <div className="mb-6 rounded-xl border border-primary/25 bg-primary/5 p-4">
                <div className="mb-1 flex items-center gap-2 font-heading text-sm font-semibold text-primary">
                  <Target size={15} /> Learning objective
                </div>
                <p className="text-sm text-muted-foreground">{lessonData.lesson.objective}</p>
              </div>
            )}

            {lessonData.lesson.transcript && (
              <details className="mb-8 rounded-sm border border-border/50 bg-card/40 p-4">
                <summary className="cursor-pointer font-heading text-sm font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  Lecture notes
                </summary>
                <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{lessonData.lesson.transcript}</p>
              </details>
            )}

            {lessonData.lesson.content && (
              <div className="gradient-card mb-8 rounded-xl border border-border/50 p-5 sm:p-8">
                <div className="prose prose-invert prose-sm max-w-none prose-headings:font-display prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-table:text-muted-foreground">
                  <LessonMarkdown content={lessonData.lesson.content} />
                </div>
              </div>
            )}

            {lessonData.resources.length > 0 && (
              <details className="mb-8 text-sm text-muted-foreground">
                <summary className="cursor-pointer font-heading text-sm font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  Sources and attribution
                </summary>
                <p className="mt-2 text-xs">Everything you need for this lesson is on this page. These are the sources our authors credited; they are not required reading.</p>
                <ul className="mt-2 space-y-2">
                  {lessonData.resources.map((r) => (
                    <li key={r.id} className="border-l border-border pl-3 text-xs">
                      <span className="text-foreground">{r.title}</span>
                      {r.source && <> · {r.source}</>}
                      {r.license && <> · {r.license}</>}
                      {r.attribution && <span className="block italic">{r.attribution}</span>}
                    </li>
                  ))}
                </ul>
              </details>
            )}

            <LessonTutor
              context={{
                lessonId: lessonData.lesson.id,
                courseTitle: courseData.course.title,
                moduleTitle: lessonData.module?.title,
                lessonTitle: lessonData.lesson.title,
              }}
            />

            {quiz ? (
              <LessonQuizRunner
                key={quiz.id}
                quiz={quiz}
                lessonId={lessonData.lesson.id}
                attempts={lessonData.attempts}
                enrolled={isEnrolled}
                onGraded={() => {
                  lessonQuery.refetch();
                  courseQuery.refetch();
                }}
              />
            ) : null}

            <div className="flex flex-col gap-4 border-t border-border/50 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {prev && (
                  <Link
                    to={`/portal/courses/${courseId}/lessons/${prev.id}`}
                    className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
                  >
                    <ArrowLeft size={16} /> Previous lesson
                  </Link>
                )}
              </div>

              {completed ? (
                <span className="flex items-center gap-2 font-heading text-sm text-primary">
                  <CheckCircle2 size={16} /> Lesson complete
                </span>
              ) : (
                <button
                  onClick={handleComplete}
                  disabled={!canComplete || markComplete.isPending}
                  title={!canComplete ? `Pass the knowledge check to complete this lesson` : ""}
                  className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <CheckCircle2 size={16} /> Mark lesson complete
                </button>
              )}

              <div>
                {next && (
                  <Link
                    to={`/portal/courses/${courseId}/lessons/${next.id}`}
                    className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
                  >
                    Next lesson <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default LessonPage;
