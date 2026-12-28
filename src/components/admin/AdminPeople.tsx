import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { STATUS_LABEL, type ApplicationStatus } from "@/hooks/useAdmissions";
import { FILTER_LABEL, countByStage, filterPeople, personStage, type PeopleFilter, type PersonRow } from "@/lib/adminPeople";

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : null);
const STAGE_TEXT = { enrolled: "Enrolled", applicant: "Applicant", registered: "Registered" } as const;

/** Admin-only: AdminGuard protects the page and the database function re-checks the admin role. */
const AdminPeople = () => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PeopleFilter>("all");
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-people-overview"],
    queryFn: async (): Promise<PersonRow[]> => {
      const { data, error } = await supabase.rpc("admin_people_overview");
      if (error) throw error;
      return data ?? [];
    },
  });
  const rows = useMemo(() => data ?? [], [data]);
  const counts = useMemo(() => countByStage(rows), [rows]);
  const shown = useMemo(() => filterPeople(rows, query, filter), [rows, query, filter]);

  if (isLoading) return <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading people…</div>;
  if (error) return <p className="text-sm text-destructive">The people overview is not available yet. It needs the admin overview database function to be applied, and you must be signed in as an administrator.</p>;

  return (
    <div>
      <h2 className="font-display text-xl font-bold text-foreground mb-1">People ({counts.total})</h2>
      <p className="text-xs text-muted-foreground mb-4">
        {counts.enrolled} enrolled · {counts.applicant} applicants not yet enrolled · {counts.registered} registered only · {counts.neverSignedIn} never signed in
      </p>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <Input aria-label="Search people" placeholder="Search name, email or student ID" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filter people" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={filter} onChange={(e) => setFilter(e.target.value as PeopleFilter)}>
          {(Object.keys(FILTER_LABEL) as PeopleFilter[]).map((key) => <option key={key} value={key}>{FILTER_LABEL[key]}</option>)}
        </select>
      </div>
      <div className="space-y-3">
        {shown.map((p) => (
          <div key={p.user_id} className="gradient-card rounded-xl border border-border/50 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-heading text-sm font-semibold text-foreground">{p.full_name || "Unnamed"} <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[11px] font-normal text-muted-foreground">{STAGE_TEXT[personStage(p)]}</span></h3>
                <p className="text-xs text-muted-foreground">{p.email}{p.student_id ? ` · Student ID ${p.student_id}` : ""}</p>
              </div>
              <div className="text-right text-xs text-muted-foreground font-heading">
                <div>Last sign-in: {fmt(p.last_sign_in_at) ?? "Never"}</div>
                <div>Registered: {fmt(p.registered_at)}</div>
              </div>
            </div>
            <div className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
              <div>
                Application: {p.application_count > 0
                  ? `${STATUS_LABEL[p.latest_application_status as ApplicationStatus] ?? p.latest_application_status} — ${p.latest_application_program}${p.application_count > 1 ? ` (${p.application_count} applications)` : ""}`
                  : "None"}
              </div>
              <div>Enrolments: {p.enrollment_count} {p.enrollment_count === 1 ? "course" : "courses"}</div>
            </div>
          </div>
        ))}
        {!shown.length && <p className="text-sm text-muted-foreground">No one matches this search and filter.</p>}
      </div>
    </div>
  );
};

export default AdminPeople;
