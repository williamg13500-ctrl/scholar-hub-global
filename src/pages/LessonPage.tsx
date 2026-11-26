import { useEffect } from "react";
import { useParams, Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import LessonMarkdown from "@/components/lesson/LessonMarkdown";
import { toSafeVideoEmbed } from "@/lib/video-embed";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Target,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";
import LessonQuizRunner from "@/components/LessonQuiz";
import LessonTutor from "@/components/LessonTutor";
import { useAuth } from "@/hooks/useAuth";
import {
  useCourseDetail,
  useLessonDetail,
  useMarkLessonComplete,
  useIssueCertificate,

  useTouchLesson,
} from "@/hooks/useAcademy";

const LessonPage = () => {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const courseQuery = useCourseDetail(courseId);
  const lessonQuery = useLessonDetail(lessonId);
  const markComplete = useMarkLessonComplete();
  const issueCertificate = useIssueCertificate();

  const touch = useTouchLesson();

  const lessonData = lessonQuery.data;
  const courseData = courseQuery.data;
  const rawVideo = lessonData?.lesson?.video_url ?? null;
  const videoSrc = toSafeVideoEmbed(rawVideo);
  useEffect(() => {
    if (rawVideo && !videoSrc) console.warn("[LessonPage] Video URL rejected: host not allowed or malformed");
  }, [rawVideo, videoSrc]);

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
  const canComplete = !quiz || quizPassed;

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
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-4 py-4 sm:px-6">
          <Link to={`/portal/courses/${courseId}`} className="flex items-center gap-3">
            <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">SCHOLARS UNIVERSITY</span>
          </Link>
          <Link
            to={`/portal/courses/${courseId}`}
            className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft size={16} /> Back to course
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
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
            This lesson does not exist or is not published.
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

            {lessonData.lesson.objective && (
              <div className="mb-6 rounded-xl border border-primary/25 bg-primary/5 p-4">
                <div className="mb-1 flex items-center gap-2 font-heading text-sm font-semibold text-primary">
                  <Target size={15} /> Learning objective
                </div>
                <p className="text-sm text-muted-foreground">{lessonData.lesson.objective}</p>
              </div>
            )}

            {videoSrc && (
              <div className="mb-8">
                <div className="aspect-video overflow-hidden rounded-xl border border-border/50">
                  <iframe
                    src={videoSrc}
                    title={`Lesson video: ${lessonData.lesson.title}`}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                    allowFullScreen
                    allow="encrypted-media; picture-in-picture; fullscreen"
                  />
                </div>
                {lessonData.lesson.video_caption_note && (
                  <p className="mt-2 text-xs text-muted-foreground">{lessonData.lesson.video_caption_note}</p>
                )}
                {lessonData.lesson.transcript && (
                  <details className="mt-3 rounded-2xl border border-border/50 bg-card/40 p-4">
                    <summary className="cursor-pointer font-heading text-sm font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                      Transcript
                    </summary>
                    <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{lessonData.lesson.transcript}</p>
                  </details>
                )}
              </div>
            )}

            {lessonData.lesson.content && (
              <div className="gradient-card mb-8 rounded-xl border border-border/50 p-5 sm:p-8">
                <div className="prose prose-invert prose-sm max-w-none prose-headings:font-display prose-headings:text-foreground prose-p:text-muted-foreground prose-li:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-table:text-muted-foreground">
                  <LessonMarkdown content={lessonData.lesson.content} />
                </div>
              </div>
            )}

            {lessonData.resources.length > 0 && (
              <div className="mb-8">
                <h2 className="mb-3 font-display text-lg font-bold text-foreground">Further reading</h2>
                <div className="space-y-3">
                  {lessonData.resources.map((r) => (
                    <a
                      key={r.id}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gradient-card block rounded-xl border border-border/50 p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-heading text-sm font-semibold text-foreground">{r.title}</span>
                        <ExternalLink size={15} className="shrink-0 text-primary" />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {r.source && <>Source: {r.source} • </>}
                        {r.license}
                      </p>
                      {r.attribution && (
                        <p className="mt-1 text-xs italic text-muted-foreground">{r.attribution}</p>
                      )}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <LessonTutor
              context={{
                courseTitle: courseData.course.title,
                moduleTitle: lessonData.module?.title,
                lessonTitle: lessonData.lesson.title,
                objective: lessonData.lesson.objective,
                lessonContent: lessonData.lesson.content?.slice(0, 6000) ?? null,
                previousLessons: lessons.slice(0, Math.max(index, 0)).map((l) => l.title),
              }}
            />

            {quiz ? (
              <LessonQuizRunner
                quiz={quiz}
                lessonId={lessonData.lesson.id}
                attempts={lessonData.attempts}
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
