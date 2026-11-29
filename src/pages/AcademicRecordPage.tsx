import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useAcademicRecord } from "@/hooks/usePortalRecords";

const statusChip = (completed: boolean, progress: number) => {
  if (completed) return { label: "Completed", cls: "bg-primary/15 text-primary" };
  if (progress > 0) return { label: "In progress", cls: "bg-secondary text-foreground" };
  return { label: "Enrolled", cls: "bg-secondary text-muted-foreground" };
};

const AcademicRecordPage = () => {
  const { data: rows, isLoading, error } = useAcademicRecord();

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo title="Academic record — Scholars University" description="Your enrolled courses, progress and recorded grades." path="/portal/record" noIndex />
      <PortalPageHeader
        title="Academic record"
        description="Every course you are enrolled in, with recorded progress and any grades released by your instructor."
      />

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading your record…</p>}
      {error && (
        <p className="font-body text-sm text-destructive">
          We could not load your record. Please refresh and try again.
        </p>
      )}

      {!isLoading && !error && rows && rows.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">No enrolments yet</p>
          <p className="mx-auto mt-1 max-w-md font-body text-sm text-muted-foreground">
            Your record fills in as soon as you enrol in your first course.
          </p>
          <Link
            to="/portal/courses"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground"
          >
            Browse courses
          </Link>
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-border font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Quizzes</th>
                <th className="px-4 py-3">Graded work</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const chip = statusChip(r.completed, r.progress);
                return (
                  <tr key={r.courseId} className="border-b border-border/60 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        to={`/portal/courses/${r.courseId}`}
                        className="font-heading text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {r.title}
                      </Link>
                      {r.subject && (
                        <div className="font-body text-xs text-muted-foreground">{r.subject}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-muted-foreground">
                      {r.level ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                          <div className="h-full bg-primary" style={{ width: `${r.progress}%` }} />
                        </div>
                        <span className="font-body text-xs text-muted-foreground">{r.progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-muted-foreground">
                      {r.totalQuizzes > 0
                        ? `${r.quizzesPassed} / ${r.totalQuizzes} passed`
                        : "No quizzes"}
                    </td>
                    <td className="px-4 py-3 font-body text-sm text-muted-foreground">
                      {r.gradedPoints !== null
                        ? `${r.gradedPoints} / ${r.possiblePoints}`
                        : "No grades released"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 font-heading text-[11px] ${chip.cls}`}>
                        {chip.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 font-body text-xs text-muted-foreground">
        Scholars University is not an accredited degree-awarding body. This record reflects course
        completion and released grades only; no grade point average is calculated.
      </p>
    </div>
  );
};

export default AcademicRecordPage;
