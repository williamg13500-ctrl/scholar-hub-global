-- ============================================================================
-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN AGAINST PRODUCTION WITHOUT
-- EXPLICIT OWNER APPROVAL.
-- File: supabase/migrations_staged/001_secure_learning_rls.sql
--
-- Rule enforced: lesson teaching content (lesson rows, lesson resources,
-- quizzes and quiz questions) is readable only by
--   * a signed-in student enrolled in the lesson's course (published lessons), or
--   * an administrator.
-- Visitors and signed-in users without an enrollment get nothing.
-- Correct answers and explanations are never readable by students; they are
-- returned only by public.grade_quiz after an attempt is graded.
--
-- Unchanged on purpose: courses, modules (course-level outline only),
-- enrollments, lesson_progress, quiz_attempts, grade_quiz, certificates.
-- No preview flag and no public lesson view exist in this design.
-- Test harness exists; run it in a non-root PostgreSQL environment before release.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Step 1. Enrollment helper (runs as owner so policies do not depend on the
--         caller's own view of enrollments; always scoped to auth.uid()).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_enrolled_in_course(_course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.enrollments e
    WHERE e.user_id = auth.uid() AND e.course_id = _course_id
  )
$$;

REVOKE ALL ON FUNCTION public.is_enrolled_in_course(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_enrolled_in_course(uuid) TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Step 2. lessons: enrolled students (published lessons) and admins only.
--         Existing admin policies are kept as they are.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public can view published lessons" ON public.lessons;
DROP POLICY IF EXISTS "Enrolled students view published lessons" ON public.lessons;

CREATE POLICY "Enrolled students view published lessons"
  ON public.lessons
  FOR SELECT
  TO authenticated
  USING (is_published = true AND public.is_enrolled_in_course(course_id));

REVOKE ALL ON public.lessons FROM anon;

-- ---------------------------------------------------------------------------
-- Step 3. lesson_resources: same rule, through the parent lesson.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can view resources of published lessons" ON public.lesson_resources;
DROP POLICY IF EXISTS "Enrolled students view lesson resources" ON public.lesson_resources;

CREATE POLICY "Enrolled students view lesson resources"
  ON public.lesson_resources
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_resources.lesson_id
        AND l.is_published = true
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

REVOKE ALL ON public.lesson_resources FROM anon;

-- ---------------------------------------------------------------------------
-- Step 4. quizzes: same rule, through the parent lesson.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Signed-in users view quizzes of published lessons" ON public.quizzes;
DROP POLICY IF EXISTS "Enrolled students view quizzes of published lessons" ON public.quizzes;

CREATE POLICY "Enrolled students view quizzes of published lessons"
  ON public.quizzes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = quizzes.lesson_id
        AND l.is_published = true
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

REVOKE ALL ON public.quizzes FROM anon;

-- ---------------------------------------------------------------------------
-- Step 5. quiz_questions: the base table holds correct answers, so students
--         never read it. Admins may read it (they already write it).
-- ---------------------------------------------------------------------------
-- A prior migration granted prompt-column reads to every signed-in user and
-- left an unrestricted SELECT policy in place. Remove both. The base table
-- remains inaccessible to client roles; admins and enrolled students use the
-- answer-free, row-filtered view below.
DROP POLICY IF EXISTS "Anyone can view quiz question prompts" ON public.quiz_questions;
DROP POLICY IF EXISTS "Anyone can view quiz questions" ON public.quiz_questions;
DROP POLICY IF EXISTS "Admins view quiz questions" ON public.quiz_questions;

-- Client roles need table privileges for PostgREST, but row-level security
-- must make the answer-bearing base table administrator-only. Students read
-- prompts from quiz_questions_public, which deliberately omits answer fields.
REVOKE ALL ON public.quiz_questions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_questions TO authenticated;
CREATE POLICY "Admins view quiz questions"
  ON public.quiz_questions
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- ---------------------------------------------------------------------------
-- Step 6. quiz_questions_public: answer-free questions for enrolled students.
--         The view runs as its owner (it must read the base table students
--         cannot), filters every row by enrollment or admin role, and is a
--         security barrier so caller-supplied predicates cannot see rows the
--         filter removes. It exposes no answer or explanation column.
-- ---------------------------------------------------------------------------
DROP VIEW IF EXISTS public.quiz_questions_public;

CREATE VIEW public.quiz_questions_public
WITH (security_invoker = false, security_barrier = true) AS
SELECT
  qq.id,
  qq.quiz_id,
  qq.lesson_id,
  qq.question,
  qq.question_type,
  qq.options,
  qq.order_index,
  qq.created_at
FROM public.quiz_questions qq
JOIN public.lessons l ON l.id = qq.lesson_id
WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
   OR (l.is_published = true AND public.is_enrolled_in_course(l.course_id));

REVOKE ALL ON public.quiz_questions_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_questions_public TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Step 7. Public availability counts. The public catalogue needs to know
--         whether a published course has teaching; it gets numbers only —
--         no lesson ids, titles, objectives or content.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.course_teaching_summary()
RETURNS TABLE (course_id uuid, lesson_count integer, total_minutes integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT c.id,
         count(l.id)::integer,
         COALESCE(sum(l.estimated_minutes), 0)::integer
  FROM public.courses c
  JOIN public.lessons l ON l.course_id = c.id AND l.is_published = true
  JOIN public.modules m ON m.id = l.module_id AND m.course_id = c.id
  WHERE c.published = true
  GROUP BY c.id
$$;

REVOKE ALL ON FUNCTION public.course_teaching_summary() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.course_teaching_summary() TO anon, authenticated, service_role;
