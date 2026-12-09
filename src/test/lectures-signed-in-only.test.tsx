import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const auth = { user: null as null | { id: string }, loading: false, session: null, signOut: vi.fn() };
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => auth,
  AuthProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock("@/hooks/useUserRole", () => ({ useIsAdmin: () => ({ isAdmin: false, isLoading: false }) }));

import App from "@/App";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("lectures are for signed-in users only", () => {
  beforeEach(() => {
    auth.user = null;
  });

  it("sends a visitor who opens /lectures to sign-in, remembering the portal lectures page", async () => {
    window.history.pushState({}, "", "/lectures");
    render(<App />);
    await waitFor(() => expect(window.location.pathname).toBe("/auth"));
    // ProtectedRoute stores the page to return to in router state.
    expect(window.history.state?.usr?.from?.pathname).toBe("/portal/lectures");
  });

  it("routes /lectures as a redirect and ships no public lecture page", () => {
    const app = read("src/App.tsx");
    expect(app).toContain('<Route path="/lectures" element={<Navigate to="/portal/lectures" replace />} />');
    expect(app).toContain('<Route path="/portal/lectures" element={<Portal><LecturesPage /></Portal>} />');
    expect(app).not.toContain("PublicLecturesPage");
    expect(existsSync(join(process.cwd(), "src/pages/PublicLecturesPage.tsx"))).toBe(false);
    expect(existsSync(join(process.cwd(), "src/hooks/usePublicLectures.ts"))).toBe(false);
  });

  it("hides lecture links from visitors in the header and footer", () => {
    render(<MemoryRouter><Navbar /><Footer /></MemoryRouter>);
    expect(document.querySelector('a[href="/lectures"]')).toBeNull();
    expect(document.querySelector('a[href="/portal/lectures"]')).toBeNull();
    expect(screen.queryByText("Lectures")).toBeNull();
  });

  it("shows the footer lecture link to signed-in users, pointing at the portal", () => {
    auth.user = { id: "u1" };
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Lectures" })).toHaveAttribute("href", "/portal/lectures");
  });

  it("marks the header lecture link signed-in only and never links to /lectures", () => {
    const nav = read("src/components/Navbar.tsx");
    expect(nav).toContain('{ label: "Lecture library", to: "/portal/lectures", hint: "Lectures for signed-in students", signedInOnly: true }');
    expect(nav).not.toContain('to: "/lectures"');
    expect(read("src/components/Footer.tsx")).not.toContain('to: "/lectures"');
  });

  it("keeps lectures out of the sitemap and tells crawlers to stay out", () => {
    expect(read("scripts/generate-sitemap.ts")).not.toContain("/lectures");
    expect(read("public/sitemap.xml")).not.toContain("/lectures");
    const critical = read("scripts/verify-production-sitemap.mjs").match(/const criticalPaths = \[[^]*?\];/)?.[0];
    expect(critical).toBeDefined();
    expect(critical).not.toContain("/lectures");
    const robots = read("public/robots.txt").split(/\r?\n/).map((l) => l.trim());
    expect(robots).toContain("Disallow: /lectures");
    expect(robots).toContain("Disallow: /portal/lectures");
  });

  it("public course and program pages expose aggregate teaching availability, not lesson metadata", () => {
    const course = read("src/pages/CourseCatalogDetailPage.tsx");
    expect(course).toContain('{user && ["AI-101", "AI-110", "AI-201"].includes(course.code) && <Suspense');
    expect(course).toContain("teaching.lesson_count");
    expect(course).toContain("Individual lecture titles, module contents, assignments and assessment instructions are shown only inside the student portal after administrator-approved enrollment.");
    expect(course).not.toContain("teaching.modules");
    expect(course).not.toContain("teaching.lessons");
    expect(course).not.toContain("teaching.assignments");
    expect(read("src/pages/ProgramDetailPage.tsx")).toContain('{user && program.slug === "ai-foundations" && <Suspense');
  });

  it("the signed-in lectures page also lists published standalone lectures", () => {
    const page = read("src/pages/LecturesPage.tsx");
    expect(page).toContain("useMyLectures()");
    expect(page).toContain("useLectureRows({ onlyPublished: true })");
  });
});

describe("production migration 20261209090300: standalone lectures require active enrollment", () => {
  const path = "supabase/migrations/20261209090300_lectures_signed_in_only.sql";
  const sql = read(path);
  const statements = sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ").trim();

  it("is tracked as a production migration and follows the enrollment approval migration", () => {
    expect(sql.split("\n")[0]).toBe(
      "-- Production migration: standalone lectures require an active course enrollment.",
    );
    expect(sql).toContain("-- Apply after 20261209090100_approval_required_enrollment.sql.");
    expect(existsSync(join(process.cwd(), "supabase/migrations/20261209090300_lectures_signed_in_only.sql"))).toBe(true);
    expect(existsSync(join(process.cwd(), "supabase/migrations_staged/004_lectures_signed_in_only.sql"))).toBe(false);
  });

  it("replaces visitor access with active-enrollment access and revokes inherited public access", () => {
    expect(statements).toContain('DROP POLICY IF EXISTS "Anyone reads published lectures" ON public.faculty_lectures;');
    expect(statements).toContain(
      'CREATE POLICY "Active students read published lectures" ON public.faculty_lectures FOR SELECT TO authenticated USING ( public.has_role(auth.uid(), \'admin\'::public.app_role) OR (published = true AND course_id IS NOT NULL AND public.is_enrolled_in_course(course_id)) );',
    );
    expect(statements).toContain("REVOKE SELECT ON public.faculty_lectures FROM PUBLIC, anon;");
    expect(statements).toContain("ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE RESTRICT;");
  });

  it("creates exactly one policy, grants nothing, and never mentions anon except to revoke", () => {
    expect(statements.match(/CREATE POLICY/g)).toHaveLength(1);
    expect(statements).not.toMatch(/\bGRANT\b/);
    expect(statements).not.toMatch(/TO[^;]*\banon\b/);
    expect(statements.match(/REVOKE SELECT ON public\.faculty_lectures FROM PUBLIC, anon;/g)).toHaveLength(1);
    expect(statements.replace("REVOKE SELECT ON public.faculty_lectures FROM PUBLIC, anon;", "")).not.toMatch(/\bPUBLIC\b/);
  });

  it("keeps the admin policies and row-level security in place", () => {
    const dropped = [...statements.matchAll(/DROP POLICY IF EXISTS "([^"]+)"/g)].map((m) => m[1]);
    expect(dropped.sort()).toEqual(["Active students read published lectures", "Anyone reads published lectures", "Signed-in users read published lectures"]);
    expect(statements).not.toMatch(/DISABLE ROW LEVEL SECURITY/);
    expect(statements).not.toMatch(/Admins (read all|insert|update|delete) lectures/);
    const live = read("supabase/migrations/20261029140000_faculty_and_lectures_admin.sql");
    for (const name of ["Admins read all lectures", "Admins insert lectures", "Admins update lectures", "Admins delete lectures"]) {
      expect(live).toContain(`CREATE POLICY "${name}" ON public.faculty_lectures`);
    }
  });

  it("touches only public.faculty_lectures", () => {
    const tables = [...statements.matchAll(/\bON (public\.\w+)/g)].map((m) => m[1]);
    expect(new Set(tables)).toEqual(new Set(["public.faculty_lectures"]));
  });
});
