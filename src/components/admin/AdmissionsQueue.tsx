import { useState } from "react";
import { toast } from "sonner";
import {
  STATUS_LABEL,
  useAdmissionsQueue,
  useReviewApplication,
  type Application,
  type ApplicationStatus,
} from "@/hooks/useAdmissions";
import { programCourseSlugs } from "@/data/admissions";

const FILTERS: { key: "open" | "all" | ApplicationStatus; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Not accepted" },
  { key: "all", label: "All" },
];

const OPEN: ApplicationStatus[] = ["submitted", "under_review", "info_requested"];

const AdmissionsQueue = () => {
  const { data, isLoading, error } = useAdmissionsQueue();
  const review = useReviewApplication();
  const [filter, setFilter] = useState<"open" | "all" | ApplicationStatus>("open");
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const rows = (data ?? []).filter((a) =>
    filter === "all" ? true : filter === "open" ? OPEN.includes(a.status) : a.status === filter,
  );

  const act = async (app: Application, status: "under_review" | "info_requested" | "accepted" | "rejected") => {
    if (status === "info_requested" && !note.trim()) {
      toast.error("Add a note describing what the applicant must provide.");
      return;
    }
    try {
      const result = await review.mutateAsync({
        applicationId: app.id,
        status,
        note: note.trim() || undefined,
        courseSlugs: status === "accepted" ? programCourseSlugs(app.program_slug) : [],
      });
      setNote("");
      toast.success(
        status === "accepted"
          ? `Accepted — student ID ${result?.student_id ?? "pending"}; ${result?.enrolled_courses ?? 0} course enrolment(s) created.`
          : `Application marked "${STATUS_LABEL[status]}".`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not record the decision.");
    }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-md px-3 py-1.5 font-heading text-[13px] ${
              filter === f.key ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading applications…</p>}
      {error && <p className="font-body text-sm text-destructive">Could not load the admissions queue.</p>}
      {!isLoading && rows.length === 0 && (
        <p className="rounded-lg border border-border bg-card p-6 font-body text-sm text-muted-foreground">
          No applications in this view.
        </p>
      )}

      <div className="space-y-3">
        {rows.map((app) => (
          <div key={app.id} className="rounded-lg border border-border bg-card">
            <button
              onClick={() => {
                setOpenId(openId === app.id ? null : app.id);
                setNote("");
              }}
              className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left"
            >
              <span>
                <span className="font-heading text-sm font-semibold text-foreground">{app.full_name}</span>
                <span className="ml-2 font-body text-xs text-muted-foreground">
                  {app.program_name} · {new Date(app.created_at).toLocaleDateString()}
                </span>
              </span>
              <span className="rounded bg-secondary px-2 py-1 font-heading text-[11px] uppercase tracking-[0.1em] text-foreground">
                {STATUS_LABEL[app.status]}
              </span>
            </button>

            {openId === app.id && (
              <div className="space-y-3 border-t border-border px-4 py-4">
                <dl className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["Email", app.email],
                    ["Country", app.country ?? "—"],
                    ["Level", app.level ?? "—"],
                    ["Time commitment", app.time_commitment ?? "—"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                        {k}
                      </dt>
                      <dd className="font-body text-sm text-foreground">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div>
                  <p className="font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Background
                  </p>
                  <p className="font-body text-sm text-foreground">{app.background}</p>
                </div>
                <div>
                  <p className="font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                    Goals
                  </p>
                  <p className="font-body text-sm text-foreground">{app.goals}</p>
                </div>
                {app.prior_experience && (
                  <div>
                    <p className="font-heading text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      Prior experience
                    </p>
                    <p className="font-body text-sm text-foreground">{app.prior_experience}</p>
                  </div>
                )}
                {app.admin_notes && (
                  <p className="font-body text-xs text-muted-foreground">
                    Last reviewer note: {app.admin_notes}
                  </p>
                )}

                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder="Reviewer note (required when requesting information)"
                  className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => act(app, "under_review")}
                    disabled={review.isPending}
                    className="rounded-md border border-border px-3 py-2 font-heading text-[13px] text-foreground disabled:opacity-60"
                  >
                    Mark under review
                  </button>
                  <button
                    onClick={() => act(app, "info_requested")}
                    disabled={review.isPending}
                    className="rounded-md border border-border px-3 py-2 font-heading text-[13px] text-foreground disabled:opacity-60"
                  >
                    Request information
                  </button>
                  <button
                    onClick={() => act(app, "accepted")}
                    disabled={review.isPending}
                    className="rounded-md bg-primary px-3 py-2 font-heading text-[13px] font-semibold text-primary-foreground disabled:opacity-60"
                  >
                    Accept &amp; enrol
                  </button>
                  <button
                    onClick={() => act(app, "rejected")}
                    disabled={review.isPending}
                    className="rounded-md border border-destructive/40 px-3 py-2 font-heading text-[13px] text-destructive disabled:opacity-60"
                  >
                    Decline
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdmissionsQueue;
