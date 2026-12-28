import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { countByStage, filterPeople, personStage, type PersonRow } from "./adminPeople";

const row = (over: Partial<PersonRow>): PersonRow => ({
  user_id: "u", full_name: "Test Person", email: "t@example.org", student_id: null, registered_at: "2026-01-01T00:00:00Z",
  last_sign_in_at: "2026-02-01T00:00:00Z", application_count: 0, latest_application_status: null, latest_application_program: null,
  latest_application_at: null, enrollment_count: 0, ...over,
});
const people = [
  row({ user_id: "a", full_name: "Amina Registered", email: "amina@example.org", last_sign_in_at: null }),
  row({ user_id: "b", full_name: "Bruno Applicant", email: "bruno@example.org", application_count: 1, latest_application_status: "submitted" }),
  row({ user_id: "c", full_name: "Chloe Enrolled", email: "chloe@example.org", student_id: "SU-0042", application_count: 1, enrollment_count: 3 }),
];

describe("admin people overview", () => {
  it("keeps registered, applicant and enrolled apart", () => {
    expect(people.map(personStage)).toEqual(["registered", "applicant", "enrolled"]);
    expect(personStage(row({ application_count: 2 }))).toBe("applicant");
    expect(personStage(row({ enrollment_count: 1, application_count: 0 }))).toBe("enrolled");
  });
  it("filters by stage and by never signed in", () => {
    expect(filterPeople(people, "", "enrolled").map((p) => p.user_id)).toEqual(["c"]);
    expect(filterPeople(people, "", "applicant").map((p) => p.user_id)).toEqual(["b"]);
    expect(filterPeople(people, "", "registered").map((p) => p.user_id)).toEqual(["a"]);
    expect(filterPeople(people, "", "never_signed_in").map((p) => p.user_id)).toEqual(["a"]);
    expect(filterPeople(people, "", "all")).toHaveLength(3);
  });
  it("searches name, email and student id, case-insensitively, together with a filter", () => {
    expect(filterPeople(people, "BRUNO", "all").map((p) => p.user_id)).toEqual(["b"]);
    expect(filterPeople(people, "su-0042", "all").map((p) => p.user_id)).toEqual(["c"]);
    expect(filterPeople(people, "example.org", "enrolled").map((p) => p.user_id)).toEqual(["c"]);
    expect(filterPeople(people, "nobody", "all")).toEqual([]);
  });
  it("counts each group", () => {
    expect(countByStage(people)).toEqual({ total: 3, registered: 1, applicant: 1, enrolled: 1, neverSignedIn: 1 });
  });
});

describe("staged admin_people_overview migration", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations_staged/005_admin_people_overview.sql"), "utf8");
  const code = sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ");
  it("is staged, admin-checked, and exposes no auth secrets", () => {
    expect(sql.split("\n")[1]).toBe("-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN WITHOUT EXPLICIT OWNER APPROVAL.");
    expect(code).toContain("SECURITY DEFINER");
    expect(code).toContain("NOT public.has_role(auth.uid(), 'admin')");
    expect(code).toContain("RAISE EXCEPTION 'admin only'");
    expect(code).toContain("REVOKE ALL ON FUNCTION public.admin_people_overview() FROM PUBLIC, anon;");
    expect(code).toContain("GRANT EXECUTE ON FUNCTION public.admin_people_overview() TO authenticated;");
    expect(code).toContain("SET search_path = ''");
    expect(code).not.toMatch(/encrypted_password|raw_user_meta_data|raw_app_meta_data|confirmation_token|recovery_token/);
    expect(code).not.toMatch(/CREATE POLICY|ALTER TABLE|DROP |GRANT .* TO anon/);
  });
});
