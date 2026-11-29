import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAssignment, useMySubmission, useSaveSubmission } from "@/hooks/useAssignments";
import { motion } from "framer-motion";
import { ArrowLeft, FileText, CheckCircle2, Clock, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";

interface Course {
  id: string;
  title: string;
}

const AssignmentPage = () => {
  const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();
  const { user, loading } = useAuth();
  const { data: assignment, isLoading: assignmentLoading } = useAssignment(assignmentId);
  const { data: submission, isLoading: submissionLoading } = useMySubmission(assignmentId);
  const save = useSaveSubmission();

  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [content, setContent] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  useEffect(() => {
    if (!courseId || !user) return;
    (async () => {
      const [{ data: c }, { data: e }] = await Promise.all([
        supabase.from("courses").select("id, title").eq("id", courseId).single(),
        supabase.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", courseId).maybeSingle(),
      ]);
      setCourse(c as Course | null);
      setIsEnrolled(!!e);
    })();
  }, [courseId, user]);

  useEffect(() => {
    if (submission) {
      setContent(submission.content || "");
      setFileUrl(submission.file_url || "");
    }
  }, [submission]);

  if (loading || assignmentLoading || submissionLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  const isLocked = !isEnrolled || !assignment?.published;
  const isSubmitted = submission?.status === "submitted" || submission?.status === "graded";
  const isGraded = submission?.status === "graded";
  const dueOver = assignment?.due_date && new Date(assignment.due_date) < new Date();

  const handleSave = async (status: "draft" | "submitted") => {
    if (!assignmentId) return;
    if (!content.trim() && !fileUrl.trim()) {
      toast.error("Please provide a submission");
      return;
    }
    try {
      await save.mutateAsync({ assignmentId, content, fileUrl, status });
      toast.success(status === "submitted" ? "Assignment submitted!" : "Draft saved");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not save submission");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl">
        <div className="container mx-auto flex items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <img src={mascotLogo} alt="Scholars University" className="h-9 w-9 rounded-full" />
            <span className="font-display text-base font-bold tracking-wider text-primary">SCHOLARS UNIVERSITY</span>
          </Link>
          <Link to={`/portal/courses/${courseId}`} className="flex items-center gap-2 font-heading text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft size={16} /> Back to course
          </Link>
        </div>
      </header>

      <main className="container mx-auto max-w-3xl px-6 py-10">
        {!course || !assignment ? (
          <p className="text-muted-foreground">Assignment not found.</p>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="text-xs font-heading text-primary mb-1">{course.title}</div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground">{assignment.title}</h1>

            <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
              {assignment.due_date && (
                <div className="flex items-center gap-1.5">
                  <Clock size={16} className={dueOver ? "text-destructive" : "text-primary"} />
                  <span className={dueOver ? "text-destructive" : ""}>Due {new Date(assignment.due_date).toLocaleString()}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <FileText size={16} className="text-primary" />
                <span>{assignment.max_points} points</span>
              </div>
              {isGraded && submission?.grade !== null && (
                <div className="flex items-center gap-1.5 text-primary">
                  <CheckCircle2 size={16} />
                  <span className="font-semibold">Grade: {submission.grade}/{assignment.max_points}</span>
                </div>
              )}
            </div>

            {isLocked && (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-border/50 bg-secondary/50 p-4 text-sm text-muted-foreground">
                <AlertCircle size={18} />
                {!isEnrolled ? "Enroll in this course to access this assignment." : "This assignment is not yet published."}
              </div>
            )}

            <div className="mt-6 gradient-card rounded-xl border border-border/50 p-6">
              <h2 className="font-heading text-sm font-semibold text-foreground mb-2">Description</h2>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {assignment.description || "No additional instructions."}
              </p>
            </div>

            {assignment.instructions && <section className="mt-6 space-y-2">
              <h2 className="font-heading text-sm font-semibold text-foreground">Instructions</h2>
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">{assignment.instructions}</p>
            </section>}
            {assignment.requirements.length > 0 && <section className="mt-6 space-y-2">
              <h2 className="font-heading text-sm font-semibold text-foreground">Submission requirements</h2>
              <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">{assignment.requirements.map((requirement, index) => <li key={index}>{requirement}</li>)}</ul>
              <p className="text-xs text-muted-foreground">These are requirements, not a point-weighted rubric. This assignment is marked out of {assignment.max_points} points; feedback appears after review.</p>
            </section>}

            {isGraded && submission?.feedback && (
              <div className="mt-6 gradient-card rounded-xl border border-primary/30 p-6">
                <h2 className="font-heading text-sm font-semibold text-primary mb-2">Instructor Feedback</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{submission.feedback}</p>
              </div>
            )}

            {isEnrolled && assignment.published && (
              <div className="mt-6 gradient-card rounded-xl border border-border/50 p-6 space-y-4">
                <h2 className="font-heading text-sm font-semibold text-foreground">
                  {isSubmitted ? "Your Submission" : "Submit Your Work"}
                </h2>

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your answer here..."
                  rows={8}
                  disabled={isSubmitted}
                  className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none disabled:opacity-60"
                />

                <input
                  type="url"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="Optional link to your work (Google Drive, GitHub, etc.)"
                  disabled={isSubmitted}
                  className="w-full rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none disabled:opacity-60"
                />

                {!isSubmitted ? (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleSave("draft")}
                      disabled={save.isPending}
                      className="rounded-lg border border-border px-4 py-2 font-heading text-sm text-muted-foreground transition-all hover:text-foreground disabled:opacity-50"
                    >
                      {save.isPending ? <Loader2 size={16} className="animate-spin" /> : "Save Draft"}
                    </button>
                    <button
                      onClick={() => handleSave("submitted")}
                      disabled={save.isPending}
                      className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-heading text-sm font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
                    >
                      {save.isPending ? <Loader2 size={16} className="animate-spin" /> : "Submit Assignment"}
                    </button>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-primary" />
                    Submitted on {submission?.submitted_at ? new Date(submission.submitted_at).toLocaleString() : "—"}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default AssignmentPage;
