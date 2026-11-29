import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { unwrapAll } from "@/hooks/usePortalRecords";

describe("Error handling and staged security policies", () => {
  it("unwrapAll throws the first backend error instead of swallowing it", () => {
    const err = new Error("permission denied");
    expect(() =>
      unwrapAll([
        { data: [], error: null },
        { data: null, error: err },
      ]),
    ).toThrow("permission denied");
  });

  it("AI Tutor edge function enforces in-platform learning and formative-only grading", () => {
    const src = readFileSync(join(process.cwd(), "supabase/functions/chat/index.ts"), "utf8");
    expect(src).toMatch(/never link or direct students to YouTube/i);
    expect(src).toMatch(/formative study guidance only/i);
    expect(src).toMatch(/never present AI responses as official lecturer grades/i);
  });

  it("staged WP1 migration restricts lessons/resources/quizzes to enrolled learners and keeps public metadata view", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations_staged/001_secure_learning_rls.sql"),
      "utf8",
    );
    expect(sql).toMatch(/DROP POLICY IF EXISTS "Public can view published lessons"/);
    expect(sql).toMatch(/CREATE OR REPLACE VIEW public\.lessons_public/);
    expect(sql).toMatch(/CREATE OR REPLACE FUNCTION public\.get_quiz_questions/);
    expect(sql).toMatch(/REVOKE SELECT ON public\.quizzes FROM anon, authenticated/);
  });

  it("staged WP2 migration blocks direct quiz_attempts inserts and enforces attempt cap + delayed reveal", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations_staged/002_server_authoritative_quizzes.sql"),
      "utf8",
    );
    expect(sql).toMatch(/DROP POLICY IF EXISTS "Users insert own quiz attempts"/);
    expect(sql).toMatch(/REVOKE INSERT, UPDATE, DELETE ON public\.quiz_attempts/);
    expect(sql).toMatch(/max_attempts_per_day integer NOT NULL DEFAULT 3/);
    expect(sql).toMatch(/answers_revealed/);
    expect(sql).toMatch(/attempts_remaining/);
  });

  it("staged WP3 draft includes explicit GRANTs and RLS on every new public table", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations_staged/003_program_certificates_draft.sql"),
      "utf8",
    );
    for (const table of [
      "program_versions",
      "program_course_requirements",
      "program_assessment_requirements",
      "program_certificates",
    ]) {
      expect(sql).toContain(`CREATE TABLE IF NOT EXISTS public.${table}`);
      expect(sql).toContain(`GRANT ALL ON public.${table} TO service_role`);
      expect(sql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY`);
    }
    expect(sql).toMatch(/certificate_type text NOT NULL DEFAULT 'course'/);
    expect(sql).toMatch(/certificate_type text NOT NULL DEFAULT 'program'/);
  });
});