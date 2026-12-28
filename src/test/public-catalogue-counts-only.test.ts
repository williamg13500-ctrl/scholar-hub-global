import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("public course catalogue receives counts only", () => {
  const hook = read("src/hooks/usePublishedTeaching.ts");
  const publicHook = hook.slice(0, hook.indexOf("export const useCourseLessonTitles"));

  it("the public teaching hook gets counts from the summary function and never queries lessons", () => {
    expect(publicHook).toContain('supabase.rpc("course_teaching_summary")');
    expect(publicHook).not.toMatch(/from\("lessons"\)/);
  });

  it("lesson titles are fetched by a separate hook that only runs for signed-in users", () => {
    expect(hook).toContain("enabled: enabled && !!courseId");
    const page = read("src/pages/CourseCatalogDetailPage.tsx");
    expect(page).toContain("useCourseLessonTitles(earlyTeaching?.id, !!user)");
  });

  it("the staged summary function returns numbers only and is additive", () => {
    const sql = read("supabase/migrations_staged/001a_course_teaching_summary.sql");
    const s = sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ");
    expect(sql.split("\n")[1]).toBe("-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN WITHOUT EXPLICIT OWNER APPROVAL.");
    expect(s).toContain("RETURNS TABLE (course_id uuid, lesson_count integer, total_minutes integer)");
    expect(s).not.toMatch(/CREATE POLICY|ALTER TABLE|DROP /);
    expect(s).toContain("GRANT EXECUTE ON FUNCTION public.course_teaching_summary() TO anon, authenticated, service_role;");
  });

  it("001 no longer claims to be locally verified", () => {
    const sql = read("supabase/migrations_staged/001_secure_learning_rls.sql");
    expect(sql).not.toMatch(/Verified locally/);
    expect(sql).toContain("NOT YET VERIFIED");
  });
  it("the portal course catalogue also uses the counts function, so it keeps working once lessons are enrolled-only", () => {
    const academy = read("src/hooks/useAcademy.ts");
    const catalog = academy.slice(academy.indexOf("export const useCatalog"), academy.indexOf("export const useCourseDetail"));
    expect(catalog).toContain('db.rpc("course_teaching_summary")');
    expect(catalog).not.toMatch(/from\("lessons"\)/);
  });
});
