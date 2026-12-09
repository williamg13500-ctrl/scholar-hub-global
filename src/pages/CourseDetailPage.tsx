import { useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Lock,
  Award,
  ClipboardList,
  Clock,
  Target,
  AlertTriangle,
  Loader2,
  PlayCircle,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import Seo from "@/components/Seo";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useCourseAssignments } from "@/hooks/useAssignments";
import {
  useCourseDetail,
  useEnrollInCourse,
  useCourseCertificate,
  useIssueCertificate,
} from "@/hooks/useAcademy";

const CourseDetailPage = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user, loading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const query = useCourseDetail(courseId);
  const enroll = useEnrollInCourse();
  const { data: assignments = [] } = useCourseAssignments(query.data?.course.id);
  const certificateQuery = useCourseCertificate(query.data?.course.id);
  const issueCertificate = useIssueCertificate();

  const finishedCourseId =
    query.data && query.data.progressPct >= 100 ? query.data.course.id : null;
  const hasCertificate = !!certificateQuery.data;
  const certificateChecked = certificateQuery.isFetched;

  useEffect(() => {
    if (!finishedCourseId || !certificateChecked || hasCertificate) return;
    if (issueCertificate.isPending) return;
    issueCertificate.mutate(finishedCourseId, {
      onSuccess: (cert) => {
        if (cert) certificateQuery.refetch();
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedCourseId, certificateChecked, hasCertificate]);

  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;


  const data = query.data;
  const enrollmentStatus = data?.enrollment?.status ?? null;
  const isEnrolled = enrollmentStatus === "active" || isAdmin;

  const handleEnroll = async () => {
    if (!data) return;
    try {
      const result = await enroll.mutateAsync(data.course.id);
      await query.refetch();
      if (result.alreadyRequested) {
        toast.success(result.status === "active"
          ? "Your enrollment is already approved."
          : "Your enrollment request is already pending administrator approval.");
      } else {
        toast.success("Request submitted — lectures unlock after administrator approval.");
      }
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not enroll");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {data && (
        <Seo
          title={`${data.course.title} — Scholars University`}
          description={(data.course.description ?? `Study ${data.course.title} with lessons, exercises and graded knowledge checks at Scholars University.`).slice(0, 155)}
          path={`/portal/courses/${data.course.id}`}
          noIndex
        />
      )}
      <main className="container mx-auto px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <Link to="/portal/courses" className="inline-flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Back to courses
          </Link>
        </div>
        {query.isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 size={16} className="animate-spin" /> Loading course…
          </div>
        ) : query.isError ? (
          <div className="gradient-card rounded-xl border border-destructive/40 p-6">
            <div className="mb-2 flex items-center gap-2 font-heading text-foreground">
              <AlertTriangle size={18} className="text-destructive" /> Course content failed to load
            </div>
            <button
              onClick={() => query.refetch()}
              className="mt-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground"
            >
              Retry
            </button>
          </div>
        ) : !data ? (
          <p className="text-muted-foreground">Course not found.</p>
        ) : (
          <>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="mb-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 font-heading text-primary">
                  {data.course.subject ?? data.course.category}
                </span>
                <span className="rounded-full bg-secondary px-2.5 py-1 font-heading text-muted-foreground">
                  {data.course.level}
                </span>
                <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 font-heading text-muted-foreground">
                  <Clock size={11} /> {data.course.duration ?? `${data.course.estimated_minutes} min`}
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">{data.course.title}</h1>
              <p className="mt-2 max-w-3xl text-muted-foreground">{data.course.description}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {data.course.instructor_name} • {data.lessons.length} lessons • {data.modules.length} modules
              </p>
            </motion.div>

            {data.course.objectives?.length > 0 && (
              <div className="gradient-card mt-6 rounded-xl border border-border/50 p-5">
                <div className="mb-3 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
                  <Target size={16} className="text-primary" /> What you will be able to do
                </div>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {data.course.objectives.map((o) => (
                    <li key={o} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary" /> {o}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isEnrolled ? (
              <div className="gradient-card mt-6 rounded-xl border border-border/50 p-5">
                <div className="mb-2 flex justify-between text-sm text-muted-foreground">
                  <span>Course progress</span>
                  <span>
                    {data.completedCount}/{data.lessons.length} lessons complete • {data.progressPct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary">
                  <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${data.progressPct}%` }} />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  A lesson counts once you complete it and pass its knowledge check.
                </p>
                {data.nextLesson && data.progressPct < 100 && (
                  <Link
                    to={`/portal/courses/${data.course.id}/lessons/${data.nextLesson.id}`}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground"
                  >
                    <PlayCircle size={16} /> {data.completedCount === 0 ? "Start learning" : "Continue learning"}
                  </Link>
                )}
                {data.progressPct >= 100 && (
                  <div className="mt-4 space-y-3">
                    <p className="flex items-center gap-2 font-heading text-sm text-primary">
                      <Award size={16} /> Course completed
                      {data.enrollment?.completed_at &&
                        ` on ${new Date(data.enrollment.completed_at).toLocaleDateString()}`}
                    </p>
                    {certificateQuery.data ? (
                      <Link
                        to={`/certificates/${certificateQuery.data.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 font-heading text-sm font-semibold text-primary-foreground"
                      >
                        <Award size={16} /> View your certificate
                      </Link>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        {issueCertificate.isPending
                          ? "Issuing your certificate…"
                          : "Your certificate will be issued shortly."}
                      </p>
                    )}
                  </div>
                )}

              </div>
            ) : (
              <div className="gradient-card mt-6 rounded-xl border border-border/50 p-6 text-center">
                <Lock size={28} className="mx-auto mb-3 text-muted-foreground" />
                {enrollmentStatus === "pending" ? (
                  <p className="mb-2 text-muted-foreground">Your enrollment request is pending administrator review. Lectures remain locked until it is approved.</p>
                ) : enrollmentStatus ? (
                  <p className="mb-2 text-muted-foreground">
                    Your enrollment is {enrollmentStatus}. Lecture access is unavailable. Contact an administrator if you believe this is incorrect.
                  </p>
                ) : (
                  <>
                    <p className="mb-4 text-muted-foreground">Request enrollment. An administrator must approve your request before lectures and coursework unlock.</p>
                    <button
                      onClick={handleEnroll}
                      disabled={enroll.isPending}
                      className="rounded-lg bg-primary px-6 py-2 font-heading text-sm font-semibold text-primary-foreground disabled:opacity-60"
                    >
                      {enroll.isPending ? "Submitting…" : "Request enrollment"}
                    </button>
                  </>
                )}
              </div>
            )}

            <div className="mt-10">
              <h2 className="mb-4 font-display text-xl font-bold text-foreground">
                <BookOpen size={20} className="mr-2 inline" /> Curriculum
              </h2>
              <div className="space-y-6">
                {data.modules.map((m, mi) => (
                  <div key={m.id} className="rounded-xl border border-border/50 p-4 sm:p-5">
                    <div className="mb-1 font-heading text-sm font-semibold text-foreground">
                      {m.title}
                    </div>
                    {m.description && <p className="mb-3 text-xs text-muted-foreground">{m.description}</p>}
                    <div className="space-y-2">
                      {m.lessons.map((lesson) => {
                        const globalIndex = data.lessons.findIndex((l) => l.id === lesson.id);
                        const prev = globalIndex > 0 ? data.lessons[globalIndex - 1] : null;
                        const unlocked = !prev || prev.requirementsMet || prev.markedComplete;
                        const accessible = isEnrolled && unlocked;
                        return accessible ? (
                          <Link
                            key={lesson.id}
                            to={`/portal/courses/${data.course.id}/lessons/${lesson.id}`}
                            className="group flex items-center gap-3 rounded-lg border border-border/50 p-3 transition-all hover:border-primary/40"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              {lesson.requirementsMet ? <CheckCircle2 size={17} /> : <PlayCircle size={17} />}
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm text-foreground">{lesson.title}</div>
                              <div className="text-xs text-muted-foreground">
                                {lesson.estimated_minutes} min
                                {lesson.quiz ? " • knowledge check" : ""}
                                {lesson.quiz && lesson.bestQuizPercent !== null
                                  ? ` • Best quiz: ${lesson.bestQuizPercent}% (${lesson.quizPassed ? "Passed" : `Pass mark ${lesson.quiz.passing_score}%`})`
                                  : ""}
                                {lesson.requirementsMet
                                  ? " • completed"
                                  : lesson.markedComplete
                                    ? " • quiz still to pass"
                                    : ""}
                              </div>
                            </div>
                          </Link>
                        ) : (
                          <div
                            key={lesson.id}
                            className="flex items-center gap-3 rounded-lg border border-border/50 p-3 opacity-60"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                              <Circle size={17} />
                            </div>
                            <div className="flex-1">
                              <div className="font-heading text-sm text-muted-foreground">{lesson.title}</div>
                              <div className="text-xs text-muted-foreground">
                                {!isEnrolled ? "Enroll to unlock" : `Finish "${prev?.title}" first`}
                              </div>
                            </div>
                            <Lock size={14} className="text-muted-foreground" />
                          </div>
                        );
                      })}
                      {m.lessons.length === 0 && (
                        <p className="text-xs text-muted-foreground">No published lessons in this module yet.</p>
                      )}
                    </div>
                    {mi === data.modules.length - 1 && null}
                  </div>
                ))}
              </div>
            </div>

            {assignments.length > 0 && (
              <div className="mt-10">
                <h2 className="mb-4 font-display text-xl font-bold text-foreground">
                  <ClipboardList size={20} className="mr-2 inline" /> Projects ({assignments.length})
                </h2>
                <div className="space-y-3">
                  {assignments.map((a) => (
                    <Link
                      key={a.id}
                      to={`/portal/courses/${data.course.id}/assignments/${a.id}`}
                      className="gradient-card block rounded-xl border border-border/50 p-4 transition-colors hover:border-primary/40"
                    >
                      <div className="font-heading text-sm font-semibold text-foreground">{a.title}</div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 flex items-start gap-2 rounded-xl border border-border/50 p-4 text-xs text-muted-foreground">
              <Info size={14} className="mt-0.5 shrink-0 text-primary" />
              <span>
                Content source: {data.course.content_source}
                {data.course.license ? ` • ${data.course.license}` : ""}. Sources are credited for attribution inside
                each lesson.
              </span>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default CourseDetailPage;
