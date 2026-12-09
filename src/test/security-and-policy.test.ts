import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { unwrapAll } from "@/hooks/usePortalRecords";

describe("Error handling and production security policies", () => {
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

  it("production WP1 migration restricts teaching to enrolled learners and exposes only safe public counts", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations/20261209090000_secure_learning_rls.sql"),
      "utf8",
    );
    const statements = sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ").trim();
    expect(statements).toContain('DROP POLICY IF EXISTS "Public can view published lessons" ON public.lessons;');
    expect(statements).toContain('DROP POLICY IF EXISTS "Anyone can view resources of published lessons" ON public.lesson_resources;');
    expect(statements).toContain('DROP POLICY IF EXISTS "Signed-in users view quizzes of published lessons" ON public.quizzes;');
    const helper = statements.match(/CREATE OR REPLACE FUNCTION public\.is_enrolled_in_course\(_course_id uuid\).*?\$\$;/)?.[0];
    expect(helper).toContain("SECURITY DEFINER SET search_path TO 'public'");
    expect(helper).toContain("auth.uid() IS NOT NULL AND EXISTS");
    expect(helper).toContain("e.user_id = auth.uid() AND e.course_id = _course_id");
    expect(statements).toContain("REVOKE ALL ON FUNCTION public.is_enrolled_in_course(uuid) FROM PUBLIC, anon;");
    expect(statements).toContain("GRANT EXECUTE ON FUNCTION public.is_enrolled_in_course(uuid) TO authenticated, service_role;");
    for (const table of ["lessons", "lesson_resources", "quizzes"]) {
      const policy = statements.match(new RegExp(`CREATE POLICY "Enrolled students [^"]+" ON public\\.${table} FOR SELECT TO authenticated USING \\([^;]+;`))?.[0];
      expect(policy).toBeDefined();
      expect(policy).toContain("is_published = true");
      expect(policy).toContain(`public.is_enrolled_in_course(${table === "lessons" ? "course_id" : "l.course_id"})`);
      if (table !== "lessons") expect(policy).toContain(`l.id = ${table}.lesson_id`);
      expect(statements).toContain(`REVOKE ALL ON public.${table} FROM anon;`);
    }
    expect(statements).toContain('CREATE POLICY "Admins view quiz questions" ON public.quiz_questions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), \'admin\'::public.app_role));');
    expect(statements).toContain("REVOKE ALL ON public.quiz_questions FROM PUBLIC, anon, authenticated;");
    expect(statements).toContain("GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_questions TO authenticated;");
    const view = statements.match(/CREATE VIEW public\.quiz_questions_public .*?;/)?.[0];
    expect(view).toBe("CREATE VIEW public.quiz_questions_public WITH (security_invoker = false, security_barrier = true) AS SELECT qq.id, qq.quiz_id, qq.lesson_id, qq.question, qq.question_type, qq.options, qq.order_index, qq.created_at FROM public.quiz_questions qq JOIN public.lessons l ON l.id = qq.lesson_id WHERE public.has_role(auth.uid(), 'admin'::public.app_role) OR (l.is_published = true AND public.is_enrolled_in_course(l.course_id));");
    expect(statements).toContain("REVOKE ALL ON public.quiz_questions_public FROM PUBLIC, anon, authenticated;");
    expect(statements).toContain("GRANT SELECT ON public.quiz_questions_public TO authenticated, service_role;");
    expect(statements).not.toMatch(/GRANT SELECT ON public\.quiz_questions TO authenticated/);
    const summary = statements.match(/CREATE OR REPLACE FUNCTION public\.course_teaching_summary\(\).*?\$\$;/)?.[0];
    expect(summary).toContain("RETURNS TABLE (course_id uuid, lesson_count integer, total_minutes integer)");
    expect(summary).toContain("SECURITY DEFINER SET search_path TO 'public'");
    expect(summary).toContain("SELECT c.id, count(l.id)::integer, COALESCE(sum(l.estimated_minutes), 0)::integer");
    expect(summary).toContain("l.is_published = true");
    expect(summary).toContain("WHERE c.published = true GROUP BY c.id");
    expect(statements).toContain("REVOKE ALL ON FUNCTION public.course_teaching_summary() FROM PUBLIC;");
    expect(statements).toContain("GRANT EXECUTE ON FUNCTION public.course_teaching_summary() TO anon, authenticated, service_role;");
  });

  it("production WP2 migration blocks direct quiz_attempts inserts and enforces attempt cap + delayed reveal", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations/20261209090200_server_authoritative_quizzes.sql"),
      "utf8",
    );
    expect(sql).toMatch(/DROP POLICY IF EXISTS "Users insert own quiz attempts"/);
    expect(sql).toMatch(/REVOKE INSERT, UPDATE, DELETE ON public\.quiz_attempts/);
    expect(sql).toMatch(/max_attempts_per_day integer NOT NULL DEFAULT 3/);
    expect(sql).toMatch(/answers_revealed/);
    expect(sql).toMatch(/attempts_remaining/);
  });

  it("staged WP3 draft protects existing certificates and grants only intended RPC access", () => {
    const sql = readFileSync(
      join(process.cwd(), "supabase/migrations_staged/003_program_certificates_draft.sql"),
      "utf8",
    );
    const statements = sql.replace(/--[^\n]*/g, "").replace(/\s+/g, " ").trim();
    expect(statements).toContain("CREATE TYPE public.certificate_type AS ENUM ('course', 'program');");
    expect(statements).toContain("ADD COLUMN IF NOT EXISTS type public.certificate_type NOT NULL DEFAULT 'course'");
    expect(statements).toContain("ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;");
    expect(statements).toContain("REVOKE ALL ON public.certificates FROM anon;");
    expect(statements).toContain("REVOKE INSERT, UPDATE, DELETE ON public.certificates FROM authenticated;");
    expect(statements).toContain("GRANT SELECT ON public.certificates TO authenticated;");
    expect(statements).not.toMatch(/GRANT (?:ALL|[^;]*(?:INSERT|UPDATE|DELETE)) ON public\.certificates TO [^;]*(?:authenticated|anon)/);
    expect(statements).toContain('CREATE POLICY "Users can view their own certificates" ON public.certificates FOR SELECT TO authenticated USING (auth.uid() = user_id);');
    expect(statements).toContain('CREATE POLICY "Admins can view all certificates" ON public.certificates FOR SELECT TO authenticated USING (public.has_role(auth.uid(), \'admin\'::public.app_role));');
    expect(statements).not.toMatch(/CREATE POLICY [^;]+ ON public\.certificates FOR (?:ALL|INSERT|UPDATE|DELETE)/);
    for (const [name, signature, roles, revoked] of [
      ["issue_program_certificate", "uuid, text", "service_role", "PUBLIC, anon, authenticated"],
      ["revoke_certificate", "uuid, text", "authenticated, service_role", "PUBLIC, anon"],
      ["verify_certificate", "text", "anon, authenticated, service_role", "PUBLIC"],
    ]) {
      const fn = statements.match(new RegExp(`CREATE (?:OR REPLACE )?FUNCTION public\\.${name}\\([^]*?\\$\\$;`))?.[0];
      expect(fn).toBeDefined();
      expect(fn).toContain("SECURITY DEFINER SET search_path = public");
      expect(statements).toContain(`REVOKE ALL ON FUNCTION public.${name}(${signature}) FROM ${revoked};`);
      expect(statements.match(new RegExp(`GRANT EXECUTE ON FUNCTION public\\.${name}\\([^;]+;`, "g"))).toEqual([
        `GRANT EXECUTE ON FUNCTION public.${name}(${signature}) TO ${roles};`,
      ]);
      if (name === "issue_program_certificate") {
        expect(fn).toContain("IF coalesce(auth.jwt() ->> 'role', '') <> 'service_role' THEN");
        expect(fn).toContain("Program completion rules for ai-foundations are not yet approved; certificate issuance is fail-closed.");
        expect(fn).not.toMatch(/INSERT INTO public\.certificates/);
      }
      if (name === "revoke_certificate") {
        expect(fn).toContain("IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN");
        expect(fn).toContain("A revocation reason is required.");
      }
      if (name === "verify_certificate") {
        expect(fn).toContain("RETURNS TABLE ( recipient_name text, title text, type public.certificate_type, completed_at date, issued_at timestamptz, status public.certificate_status )");
        expect(fn).toContain("WHERE upper(c.certificate_number) = upper(btrim(code))");
      }
    }
  });
});