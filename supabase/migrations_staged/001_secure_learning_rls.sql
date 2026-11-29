-- STAGED DEVELOPMENT MIGRATION — DO NOT APPLY TO PRODUCTION WITHOUT OWNER AUTHORIZATION
-- WP1: Enforce enrolled-only access for full lesson bodies, resources, quizzes, and quiz questions.
-- Public visitors receive syllabus metadata via lessons_public and explicitly marked preview lessons only.

-- 1. Explicit preview flag on lessons (default false: all lessons protected unless marked preview)
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS is_preview boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.lessons.is_preview IS
  'When true and is_published = true, lesson content may be viewed as a public preview.';

-- 2. Public syllabus metadata view (no content, transcript, resources, video_url, or reading_url)
CREATE OR REPLACE VIEW public.lessons_public AS
SELECT
  l.id,
  l.course_id,
  l.module_id,
  l.title,
  l.slug,
  l.description,
  l.objective,
  l.estimated_minutes,
  l.order_index,
  l.is_preview
FROM public.lessons l
JOIN public.courses c ON c.id = l.course_id
WHERE l.is_published = true
  AND c.published = true;

REVOKE ALL ON public.lessons_public FROM PUBLIC;
GRANT SELECT ON public.lessons_public TO anon, authenticated, service_role;

-- 3. Restrict full lesson rows to admins, explicitly marked previews, or enrolled students
DROP POLICY IF EXISTS "Public can view published lessons" ON public.lessons;

CREATE POLICY "Public can view preview lessons"
  ON public.lessons
  FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    AND is_preview = true
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = lessons.course_id AND c.published = true
    )
  );

CREATE POLICY "Enrolled students view published lessons"
  ON public.lessons
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.course_id = lessons.course_id
        AND e.user_id = auth.uid()
    )
  );

-- 4. Restrict lesson_resources to admins, preview lessons, or enrolled students
DROP POLICY IF EXISTS "Anyone can view resources of published lessons" ON public.lesson_resources;

CREATE POLICY "Enrolled students view lesson resources"
  ON public.lesson_resources
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lessons l
      WHERE l.id = lesson_resources.lesson_id
        AND l.is_published = true
        AND (
          l.is_preview = true
          OR EXISTS (
            SELECT 1 FROM public.enrollments e
            WHERE e.course_id = l.course_id
              AND e.user_id = auth.uid()
          )
        )
    )
  );

-- 5. Restrict quizzes to enrolled students and hide legacy questions jsonb column from learners
DROP POLICY IF EXISTS "Signed-in users view quizzes of published lessons" ON public.quizzes;

CREATE POLICY "Enrolled students view quizzes of published lessons"
  ON public.quizzes
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.lessons l
      JOIN public.enrollments e ON e.course_id = l.course_id AND e.user_id = auth.uid()
      WHERE l.id = quizzes.lesson_id
        AND l.is_published = true
    )
  );

REVOKE SELECT ON public.quizzes FROM anon, authenticated;
GRANT SELECT (id, lesson_id, title, passing_score, created_at) ON public.quizzes TO authenticated;
GRANT ALL ON public.quizzes TO service_role;

-- 6. Safe enrolled-only quiz question delivery (never exposes correct_answer or explanation)
CREATE OR REPLACE FUNCTION public.get_quiz_questions(_quiz_id uuid)
RETURNS TABLE (
  id uuid,
  quiz_id uuid,
  lesson_id uuid,
  question text,
  question_type text,
  options jsonb,
  order_index integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _uid uuid := auth.uid();
  _lesson_id uuid;
  _course_id uuid;
  _published boolean;
BEGIN
  IF _uid IS NULL THEN
    RETURN;
  END IF;

  SELECT q.lesson_id INTO _lesson_id
  FROM public.quizzes q
  WHERE q.id = _quiz_id;

  IF _lesson_id IS NULL THEN
    RETURN;
  END IF;

  SELECT l.course_id, l.is_published INTO _course_id, _published
  FROM public.lessons l
  WHERE l.id = _lesson_id;

  IF NOT public.has_role(_uid, 'admin'::public.app_role) THEN
    IF _course_id IS NULL OR NOT _published THEN
      RETURN;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.user_id = _uid AND e.course_id = _course_id
    ) THEN
      RETURN;
    END IF;
  END IF;

  RETURN QUERY
  SELECT
    qq.id,
    qq.quiz_id,
    qq.lesson_id,
    qq.question,
    qq.question_type,
    qq.options,
    qq.order_index
  FROM public.quiz_questions qq
  WHERE qq.quiz_id = _quiz_id
  ORDER BY qq.order_index;
END;
$$;

REVOKE ALL ON FUNCTION public.get_quiz_questions(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_quiz_questions(uuid) TO authenticated, service_role;

-- 7. Replace broken security_invoker quiz_questions_public view so existing queries also enforce enrollment
DROP VIEW IF EXISTS public.quiz_questions_public;
CREATE VIEW public.quiz_questions_public AS
SELECT
  qq.id,
  qq.quiz_id,
  qq.lesson_id,
  qq.question,
  qq.question_type,
  qq.options,
  qq.order_index
FROM public.quiz_questions qq
JOIN public.lessons l ON l.id = qq.lesson_id
WHERE public.has_role(auth.uid(), 'admin'::public.app_role)
   OR (
     l.is_published = true
     AND EXISTS (
       SELECT 1 FROM public.enrollments e
       WHERE e.course_id = l.course_id
         AND e.user_id = auth.uid()
     )
   );

REVOKE ALL ON public.quiz_questions_public FROM PUBLIC, anon;
GRANT SELECT ON public.quiz_questions_public TO authenticated, service_role;