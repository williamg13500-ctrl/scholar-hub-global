import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type EnrollmentStatus = "pending" | "active" | "rejected" | "suspended" | "withdrawn" | "completed";
type EnrollmentRow = {
  id: string;
  user_id: string;
  course_id: string;
  status: EnrollmentStatus;
  requested_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  decision_note: string | null;
};
type CourseRow = { id: string; title: string };
type ProfileRow = { user_id: string; full_name: string | null; email: string | null };
type ReviewStatus = "active" | "rejected" | "suspended";

const FILTERS: Array<"pending" | "active" | "rejected" | "suspended" | "withdrawn" | "completed" | "all"> = [
  "pending", "active", "rejected", "suspended", "withdrawn", "completed", "all",
];

const EnrollmentReviewQueue = () => {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const queue = useQuery({
    queryKey: ["enrollment-review"],
    queryFn: async () => {
      const { data: enrollments, error } = await supabase
        .from("enrollments")
        .select("id,user_id,course_id,status,requested_at,reviewed_at,reviewed_by,decision_note")
        .order("requested_at", { ascending: false });
      if (error) throw error;
      const rows = (enrollments ?? []) as EnrollmentRow[];
      const userIds = [...new Set(rows.map((row) => row.user_id))];
      const courseIds = [...new Set(rows.map((row) => row.course_id))];
      const [profilesRes, coursesRes] = await Promise.all([
        userIds.length
          ? supabase.from("profiles").select("user_id,full_name,email").in("user_id", userIds)
          : Promise.resolve({ data: [], error: null }),
        courseIds.length
          ? supabase.from("courses").select("id,title").in("id", courseIds)
          : Promise.resolve({ data: [], error: null }),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (coursesRes.error) throw coursesRes.error;
      const profiles = new Map(((profilesRes.data ?? []) as ProfileRow[]).map((p) => [p.user_id, p]));
      const courses = new Map(((coursesRes.data ?? []) as CourseRow[]).map((c) => [c.id, c]));
      return rows.map((row) => ({
        ...row,
        student: profiles.get(row.user_id) ?? null,
        course: courses.get(row.course_id) ?? null,
      }));
    },
  });

  const review = useMutation({
    mutationFn: async ({ id, status, note }: { id: string; status: ReviewStatus; note: string }) => {
      const { data, error } = await supabase
        .from("enrollments")
        .update({ status, decision_note: note || null })
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) throw error;
      if (!data) throw new Error("The enrollment was not updated. Check administrator permissions.");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["enrollment-review"] });
      await qc.invalidateQueries({ queryKey: ["enrollments"] });
      toast.success("Enrollment decision saved.");
    },
    onError: (error: Error) => toast.error(error.message || "Could not update enrollment."),
  });

  const rows = (queue.data ?? []).filter((row) => filter === "all" || row.status === filter);

  return (
    <section aria-labelledby="enrollment-review-heading" className="space-y-4">
      <div>
        <h2 id="enrollment-review-heading" className="font-heading text-lg font-semibold text-foreground">Enrollment requests</h2>
        <p className="font-body text-xs text-muted-foreground">Only administrators can approve or change enrollment status. Students receive lecture access only while status is active.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter enrollment requests">
        {FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
            className={`rounded-md px-3 py-1.5 font-heading text-xs capitalize ${filter === status ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
          >
            {status}
          </button>
        ))}
      </div>
      {queue.isLoading && <p role="status" className="text-sm text-muted-foreground">Loading enrollment requests…</p>}
      {queue.isError && <p role="alert" className="text-sm text-destructive">Enrollment requests could not be loaded. Refresh to retry.</p>}
      {!queue.isLoading && !queue.isError && rows.length === 0 && (
        <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">No enrollment requests in this view.</p>
      )}
      <div className="space-y-3">
        {rows.map((row) => (
          <article key={row.id} className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-heading text-sm font-semibold text-foreground">{row.student?.full_name || "Student profile unavailable"}</p>
                <p className="text-xs text-muted-foreground">{row.student?.email || row.user_id}</p>
                <p className="mt-1 text-sm text-foreground">{row.course?.title || row.course_id}</p>
                <p className="mt-1 text-xs text-muted-foreground">Requested {new Date(row.requested_at).toLocaleString()}</p>
              </div>
              <span className="rounded bg-secondary px-2 py-1 text-xs capitalize text-foreground">{row.status}</span>
            </div>
            {row.decision_note && <p className="text-xs text-muted-foreground">Previous reviewer note: {row.decision_note}</p>}
            <label className="block text-xs font-medium text-foreground" htmlFor={`enrollment-note-${row.id}`}>Reviewer note</label>
            <textarea
              id={`enrollment-note-${row.id}`}
              rows={2}
              value={notes[row.id] ?? row.decision_note ?? ""}
              onChange={(event) => setNotes((current) => ({ ...current, [row.id]: event.target.value }))}
              className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
              placeholder="Optional note for the enrollment record"
            />
            <div className="flex flex-wrap gap-2">
              {row.status !== "active" && (
                <button type="button" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "active", note: notes[row.id] ?? row.decision_note ?? "" })} className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60">
                  {row.status === "suspended" ? "Reactivate" : "Approve"}
                </button>
              )}
              {row.status !== "rejected" && row.status !== "active" && (
                <button type="button" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "rejected", note: notes[row.id] ?? row.decision_note ?? "" })} className="rounded-md border border-destructive/40 px-3 py-2 text-xs text-destructive disabled:opacity-60">
                  Reject
                </button>
              )}
              {row.status === "active" && (
                <button type="button" disabled={review.isPending} onClick={() => review.mutate({ id: row.id, status: "suspended", note: notes[row.id] ?? row.decision_note ?? "" })} className="rounded-md border border-border px-3 py-2 text-xs text-foreground disabled:opacity-60">
                  Suspend access
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default EnrollmentReviewQueue;
