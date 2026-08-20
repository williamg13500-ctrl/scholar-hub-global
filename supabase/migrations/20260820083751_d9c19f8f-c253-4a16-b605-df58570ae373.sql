-- 1. Course metadata
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS subject text,
  ADD COLUMN IF NOT EXISTS thumbnail text,
  ADD COLUMN IF NOT EXISTS estimated_minutes integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS instructor_name text NOT NULL DEFAULT 'AI Scholar Academy',
  ADD COLUMN IF NOT EXISTS content_source text NOT NULL DEFAULT 'AI Scholar Original',
  ADD COLUMN IF NOT EXISTS license text,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS objectives text[] NOT NULL DEFAULT '{}';

UPDATE public.courses SET subject = COALESCE(subject, category), status = CASE WHEN published THEN 'published' ELSE 'draft' END;

-- 2. Modules
CREATE TABLE IF NOT EXISTS public.modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.modules TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.modules TO authenticated;
GRANT ALL ON public.modules TO service_role;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can view modules" ON public.modules;
CREATE POLICY "Anyone can view modules" ON public.modules FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage modules" ON public.modules;
CREATE POLICY "Admins manage modules" ON public.modules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER update_modules_updated_at BEFORE UPDATE ON public.modules
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Lessons
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS module_id uuid REFERENCES public.modules(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS reading_url text,
  ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;

-- backfill one module per existing course, attach its lessons
INSERT INTO public.modules (course_id, title, description, order_index)
SELECT c.id, 'Module 1 — ' || c.title, c.description, 1
FROM public.courses c
WHERE NOT EXISTS (SELECT 1 FROM public.modules m WHERE m.course_id = c.id);

UPDATE public.lessons l
SET module_id = m.id
FROM public.modules m
WHERE l.module_id IS NULL AND m.course_id = l.course_id;

-- 4. Lesson resources with attribution
CREATE TABLE IF NOT EXISTS public.lesson_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  title text NOT NULL,
  resource_type text NOT NULL DEFAULT 'link',
  url text NOT NULL,
  source text,
  license text,
  attribution text,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.lesson_resources TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_resources TO authenticated;
GRANT ALL ON public.lesson_resources TO service_role;
ALTER TABLE public.lesson_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view lesson resources" ON public.lesson_resources FOR SELECT USING (true);
CREATE POLICY "Admins manage lesson resources" ON public.lesson_resources FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 5. Quizzes / questions / attempts
ALTER TABLE public.quiz_questions
  ADD COLUMN IF NOT EXISTS quiz_id uuid REFERENCES public.quizzes(id) ON DELETE CASCADE;
UPDATE public.quiz_questions q SET quiz_id = z.id
FROM public.quizzes z WHERE q.quiz_id IS NULL AND z.lesson_id = q.lesson_id;

ALTER TABLE public.quiz_attempts
  ADD COLUMN IF NOT EXISTS quiz_id uuid REFERENCES public.quizzes(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS passed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS percent integer NOT NULL DEFAULT 0;
UPDATE public.quiz_attempts a SET quiz_id = z.id
FROM public.quizzes z WHERE a.quiz_id IS NULL AND z.lesson_id = a.lesson_id;

-- 6. Progress
ALTER TABLE public.lesson_progress
  ADD COLUMN IF NOT EXISTS progress_percent integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_opened_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.enrollments
  ADD COLUMN IF NOT EXISTS completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_lesson_id uuid;

-- 7. Real progress calculation: a lesson counts only when completed AND its quiz (if any) passed
CREATE OR REPLACE FUNCTION public.recalc_course_progress(_user_id uuid, _course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE total integer; done integer; pct integer;
BEGIN
  SELECT count(*) INTO total FROM public.lessons WHERE course_id = _course_id AND is_published;
  IF total = 0 THEN RETURN; END IF;

  SELECT count(*) INTO done
  FROM public.lessons l
  JOIN public.lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = _user_id AND lp.completed
  WHERE l.course_id = _course_id AND l.is_published
    AND (
      NOT EXISTS (SELECT 1 FROM public.quizzes q WHERE q.lesson_id = l.id)
      OR EXISTS (
        SELECT 1 FROM public.quiz_attempts a
        JOIN public.quizzes q ON q.id = a.quiz_id
        WHERE q.lesson_id = l.id AND a.user_id = _user_id AND a.passed
      )
    );

  pct := LEAST(100, ROUND((done::numeric / total::numeric) * 100));
  UPDATE public.enrollments
     SET progress = pct,
         completed_at = CASE WHEN pct >= 100 THEN COALESCE(completed_at, now()) ELSE NULL END
   WHERE user_id = _user_id AND course_id = _course_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.on_quiz_attempt_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _course_id uuid;
BEGIN
  SELECT l.course_id INTO _course_id FROM public.lessons l WHERE l.id = NEW.lesson_id;
  IF _course_id IS NOT NULL THEN
    PERFORM public.recalc_course_progress(NEW.user_id, _course_id);
  END IF;
  RETURN NULL;
END;
$$;
DROP TRIGGER IF EXISTS quiz_attempt_recalc ON public.quiz_attempts;
CREATE TRIGGER quiz_attempt_recalc AFTER INSERT ON public.quiz_attempts
  FOR EACH ROW EXECUTE FUNCTION public.on_quiz_attempt_change();