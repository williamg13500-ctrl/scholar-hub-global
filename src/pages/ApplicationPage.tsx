import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import Seo from "@/components/Seo";
import { PortalPageHeader } from "@/components/PortalLayout";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import {
  STATUS_LABEL,
  useApplicationEvents,
  useMyApplication,
  useSubmitApplication,
  useWithdrawApplication,
  type ApplicationStatus,
} from "@/hooks/useAdmissions";
import { admissionsPrograms } from "@/data/admissions";
import { getSchool } from "@/data/academy";

const TIMELINE: ApplicationStatus[] = ["submitted", "under_review", "accepted"];

const statusClass = (s: ApplicationStatus) =>
  s === "accepted"
    ? "bg-primary/15 text-primary"
    : s === "rejected" || s === "withdrawn"
      ? "bg-destructive/15 text-destructive"
      : "bg-secondary text-foreground";

const ApplicationPage = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: application, isLoading } = useMyApplication();
  const { data: events } = useApplicationEvents(application?.id);
  const submit = useSubmitApplication();
  const withdraw = useWithdrawApplication();

  const [programSlug, setProgramSlug] = useState(admissionsPrograms[0]?.slug ?? "");
  const [country, setCountry] = useState("");
  const [background, setBackground] = useState("");
  const [goals, setGoals] = useState("");
  const [prior, setPrior] = useState("");
  const [commitment, setCommitment] = useState("5-10 hours per week");

  const program = admissionsPrograms.find((p) => p.slug === programSlug);

  const canReapply =
    !application || application.status === "withdrawn" || application.status === "rejected";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!program) return;
    try {
      await submit.mutateAsync({
        program_slug: program.slug,
        program_name: program.name,
        school_slug: program.schoolSlug,
        level: program.level,
        full_name: profile?.full_name || user?.email || "Applicant",
        email: profile?.email || user?.email || "",
        country,
        background,
        goals,
        prior_experience: prior,
        time_commitment: commitment,
      });
      toast.success("Application submitted — admissions will review it.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit your application.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <Seo
        title="My application — Scholars University"
        description="Submit and track your Scholars University program application."
        path="/portal/application"
        noIndex
      />
      <PortalPageHeader
        title="My application"
        description="Apply to a program and follow the review decision here. Admissions records every step."
      />

      {isLoading && <p className="font-body text-sm text-muted-foreground">Loading…</p>}

      {application && (
        <div className="mb-8 rounded-lg border border-border bg-card">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
            <div>
              <h2 className="font-heading text-base font-semibold text-foreground">
                {application.program_name}
              </h2>
              <p className="mt-0.5 font-body text-xs text-muted-foreground">
                {getSchool(application.school_slug ?? "")?.name ?? "Scholars University"} ·{" "}
                {application.level} · submitted{" "}
                {new Date(application.created_at).toLocaleDateString()}
              </p>
            </div>
            <span
              className={`rounded px-2 py-1 font-heading text-[11px] font-semibold uppercase tracking-[0.1em] ${statusClass(application.status)}`}
            >
              {STATUS_LABEL[application.status]}
            </span>
          </div>

          {/* Status timeline */}
          <ol className="flex flex-wrap gap-4 border-b border-border px-5 py-4">
            {TIMELINE.map((step) => {
              const reached =
                events?.some((e) => e.event === step) ||
                (step === "submitted") ||
                application.status === step;
              return (
                <li key={step} className="flex items-center gap-2">
                  <span
                    className={`h-2 w-2 rounded-full ${reached ? "bg-primary" : "bg-border"}`}
                    aria-hidden
                  />
                  <span
                    className={`font-heading text-xs ${reached ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {STATUS_LABEL[step]}
                  </span>
                </li>
              );
            })}
          </ol>

          {application.status === "info_requested" && application.info_request && (
            <div className="border-b border-border px-5 py-4">
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                Admissions has asked for more information
              </p>
              <p className="mt-1 font-body text-sm text-foreground">{application.info_request}</p>
            </div>
          )}

          {application.status === "accepted" && (
            <div className="border-b border-border px-5 py-4">
              <p className="font-body text-sm text-foreground">
                You have been accepted. Your program courses are now in your portal.\n                {profile?.student_id && (\n                  <span className="mt-2 block font-heading font-semibold text-primary">Student ID: {profile.student_id}</span>\n                )}
              </p>
              <Link
                to="/portal/program"
                className="mt-3 inline-block rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground"
              >
                Open my program
              </Link>
            </div>
          )}

          <div className="px-5 py-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Activity
            </h3>
            <ul className="mt-3 space-y-2">
              {(events ?? []).map((e) => (
                <li key={e.id} className="font-body text-sm text-muted-foreground">
                  <span className="text-foreground">
                    {STATUS_LABEL[e.event as ApplicationStatus] ?? e.event}
                  </span>{" "}
                  · {new Date(e.created_at).toLocaleString()}
                  {e.note && <span className="block text-xs">{e.note}</span>}
                </li>
              ))}
              {(events ?? []).length === 0 && (
                <li className="font-body text-sm text-muted-foreground">No activity recorded yet.</li>
              )}
            </ul>
            {["submitted", "under_review", "info_requested"].includes(application.status) && (
              <button
                onClick={() => withdraw.mutate(application.id)}
                className="mt-4 rounded-md border border-border px-3 py-2 font-heading text-[13px] text-muted-foreground hover:text-foreground"
              >
                Withdraw application
              </button>
            )}
          </div>
        </div>
      )}

      {canReapply && (
        <form onSubmit={onSubmit} className="max-w-2xl space-y-4 rounded-lg border border-border bg-card p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">
            {application ? "Start a new application" : "Apply to a program"}
          </h2>

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Program
            </span>
            <select
              value={programSlug}
              onChange={(e) => setProgramSlug(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            >
              {admissionsPrograms.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {p.level}
                </option>
              ))}
            </select>
          </label>
          {program && (
            <p className="font-body text-xs text-muted-foreground">
              {program.summary} · {program.duration} · {program.delivery}
            </p>
          )}

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Country
            </span>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            />
          </label>

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Your background
            </span>
            <textarea
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              required
              rows={3}
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            />
          </label>

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              What you want to achieve
            </span>
            <textarea
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              required
              rows={3}
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            />
          </label>

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Prior experience (optional)
            </span>
            <textarea
              value={prior}
              onChange={(e) => setPrior(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            />
          </label>

          <label className="block">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              Weekly time commitment
            </span>
            <select
              value={commitment}
              onChange={(e) => setCommitment(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-secondary/40 px-3 py-2 font-body text-sm text-foreground"
            >
              <option>Under 5 hours per week</option>
              <option>5-10 hours per week</option>
              <option>10-20 hours per week</option>
              <option>20+ hours per week</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={submit.isPending}
            className="rounded-md bg-primary px-4 py-2 font-heading text-[13px] font-semibold text-primary-foreground disabled:opacity-60"
          >
            {submit.isPending ? "Submitting…" : "Submit application"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ApplicationPage;
