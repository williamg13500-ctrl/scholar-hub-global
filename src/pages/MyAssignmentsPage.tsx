import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useMyAssignments, AssignmentRow } from "@/hooks/usePortalRecords";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "outstanding", label: "Outstanding" },
  { key: "submitted", label: "Submitted" },
  { key: "graded", label: "Graded" },
] as const;

const statusStyles: Record<AssignmentRow["status"], { label: string; cls: string }> = {
  not_started: { label: "Not started", cls: "bg-secondary text-muted-foreground" },
  draft: { label: "Draft saved", cls: "bg-secondary text-foreground" },
  submitted: { label: "Submitted", cls: "bg-primary/15 text-primary" },
  graded: { label: "Graded", cls: "bg-primary/20 text-primary" },
};

const MyAssignmentsPage = () => {
  const { data: rows, isLoading, error } = useMyAssignments();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");

  const visible = (rows ?? []).filter((r) => {
    if (filter === "all") return true;
    if (filter === "outstanding") return r.status === "not_started" || r.status === "draft";
    return r.status === filter;
  });

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo title="Assignments — Scholars University" description="Assignments across your enrolled courses." path="/portal/assignments" noIndex />
      <PortalPageHeader
        title="Assignments"
        description="Every published assignment across the courses you are enrolled in."
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-md px-3 py-1.5 font-heading text-[13px] transition-colors ${
              filter === f.key
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading assignments…</p>}
      {error && <p className="font-body text-sm text-destructive">We could not load your assignments.</p>}

      {!isLoading && !error && visible.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-8 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">Nothing here yet</p>
          <p className="mx-auto mt-1 max-w-md font-body text-sm text-muted-foreground">
            {rows && rows.length > 0
              ? "No assignments match this filter."
              : "Assignments appear once you enrol in a course that has them."}
          </p>
          <Link
            to="/portal/courses"
            className="mt-4 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground"
          >
            Go to my courses
          </Link>
        </div>
      )}

      {visible.length > 0 && (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {visible.map((a) => {
            const chip = statusStyles[a.status];
            return (
              <li key={a.id}>
                <Link
                  to={`/portal/courses/${a.courseId}/assignments/${a.id}`}
                  className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-sm font-semibold text-foreground">
                      {a.title}
                    </p>
                    <p className="truncate font-body text-xs text-muted-foreground">
                      {a.courseTitle}
                      {a.dueAt && ` · due ${new Date(a.dueAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  {a.status === "graded" && a.grade !== null && (
                    <span className="font-body text-xs text-muted-foreground">
                      {a.grade}
                      {a.maxPoints ? ` / ${a.maxPoints}` : ""}
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-1 font-heading text-[11px] ${chip.cls}`}>
                    {chip.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default MyAssignmentsPage;
