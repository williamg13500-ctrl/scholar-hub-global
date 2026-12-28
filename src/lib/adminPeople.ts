/** Keep account registration, applications and actual course enrolments as distinct facts. */
export type PersonRow = {
  user_id: string;
  full_name: string | null;
  email: string | null;
  student_id: string | null;
  registered_at: string;
  last_sign_in_at: string | null;
  application_count: number;
  latest_application_status: string | null;
  latest_application_program: string | null;
  latest_application_at: string | null;
  enrollment_count: number;
};

export type PersonStage = "enrolled" | "applicant" | "registered";
export type PeopleFilter = "all" | PersonStage | "never_signed_in";

export const personStage = (p: Pick<PersonRow, "enrollment_count" | "application_count">): PersonStage =>
  p.enrollment_count > 0 ? "enrolled" : p.application_count > 0 ? "applicant" : "registered";

export const FILTER_LABEL: Record<PeopleFilter, string> = {
  all: "Everyone",
  registered: "Registered only",
  applicant: "Applicants (not enrolled)",
  enrolled: "Enrolled students",
  never_signed_in: "Never signed in",
};

export const filterPeople = (rows: PersonRow[], query: string, filter: PeopleFilter): PersonRow[] => {
  const q = query.trim().toLowerCase();
  return rows.filter((p) => {
    if (filter === "never_signed_in" && p.last_sign_in_at !== null) return false;
    if ((filter === "registered" || filter === "applicant" || filter === "enrolled") && personStage(p) !== filter) return false;
    if (!q) return true;
    return [p.full_name, p.email, p.student_id].some((v) => (v ?? "").toLowerCase().includes(q));
  });
};

export const countByStage = (rows: PersonRow[]) => ({
  total: rows.length,
  registered: rows.filter((p) => personStage(p) === "registered").length,
  applicant: rows.filter((p) => personStage(p) === "applicant").length,
  enrolled: rows.filter((p) => personStage(p) === "enrolled").length,
  neverSignedIn: rows.filter((p) => p.last_sign_in_at === null).length,
});
