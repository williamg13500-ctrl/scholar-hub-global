-- LEARNING PATHS
CREATE TABLE public.learning_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  code text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  outcomes text[] NOT NULL DEFAULT '{}',
  icon text NOT NULL DEFAULT 'GraduationCap',
  order_index integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.learning_paths TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.learning_paths TO authenticated;
GRANT ALL ON public.learning_paths TO service_role;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published paths" ON public.learning_paths FOR SELECT USING (published = true OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage paths" ON public.learning_paths FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_learning_paths_updated_at BEFORE UPDATE ON public.learning_paths FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.path_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path_id uuid NOT NULL REFERENCES public.learning_paths(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (path_id, course_id)
);
GRANT SELECT ON public.path_courses TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.path_courses TO authenticated;
GRANT ALL ON public.path_courses TO service_role;
ALTER TABLE public.path_courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view path courses" ON public.path_courses FOR SELECT USING (true);
CREATE POLICY "Admins manage path courses" ON public.path_courses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- COURSES enrichment
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Software Development',
  ADD COLUMN IF NOT EXISTS skills text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS icon text NOT NULL DEFAULT 'BookOpen',
  ADD COLUMN IF NOT EXISTS published boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS order_index integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS courses_slug_key ON public.courses(slug);
CREATE POLICY "Admins manage courses" ON public.courses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
GRANT INSERT, UPDATE, DELETE ON public.courses TO authenticated;
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Admins manage departments" ON public.departments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
GRANT INSERT, UPDATE, DELETE ON public.departments TO authenticated;

-- LESSONS enrichment
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS objective text,
  ADD COLUMN IF NOT EXISTS resources jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS estimated_minutes integer NOT NULL DEFAULT 10;

-- QUIZZES enrichment
ALTER TABLE public.quizzes ADD COLUMN IF NOT EXISTS passing_score integer NOT NULL DEFAULT 70;
ALTER TABLE public.quiz_questions
  ADD COLUMN IF NOT EXISTS question_type text NOT NULL DEFAULT 'single',
  ADD COLUMN IF NOT EXISTS correct_answers integer[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS accepted_answers text[] NOT NULL DEFAULT '{}';

-- ASSIGNMENTS enrichment (projects)
ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS objective text,
  ADD COLUMN IF NOT EXISTS requirements text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS skills text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS instructions text;

-- PROGRESS RECALCULATION
CREATE OR REPLACE FUNCTION public.recalc_course_progress(_user_id uuid, _course_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total integer;
  done integer;
  pct integer;
BEGIN
  SELECT count(*) INTO total FROM public.lessons WHERE course_id = _course_id;
  IF total = 0 THEN RETURN; END IF;
  SELECT count(*) INTO done
  FROM public.lesson_progress lp
  JOIN public.lessons l ON l.id = lp.lesson_id
  WHERE lp.user_id = _user_id AND l.course_id = _course_id AND lp.completed = true;
  pct := LEAST(100, ROUND((done::numeric / total::numeric) * 100));
  UPDATE public.enrollments SET progress = pct WHERE user_id = _user_id AND course_id = _course_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.on_lesson_progress_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _course_id uuid;
  _lesson uuid;
  _user uuid;
BEGIN
  _lesson := COALESCE(NEW.lesson_id, OLD.lesson_id);
  _user := COALESCE(NEW.user_id, OLD.user_id);
  SELECT course_id INTO _course_id FROM public.lessons WHERE id = _lesson;
  IF _course_id IS NOT NULL THEN
    PERFORM public.recalc_course_progress(_user, _course_id);
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS lesson_progress_recalc ON public.lesson_progress;
CREATE TRIGGER lesson_progress_recalc
AFTER INSERT OR UPDATE OR DELETE ON public.lesson_progress
FOR EACH ROW EXECUTE FUNCTION public.on_lesson_progress_change();

-- CONTACT MESSAGES
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intent text NOT NULL DEFAULT 'general',
  name text NOT NULL,
  email text NOT NULL,
  company text,
  project_type text,
  budget_range text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a message" ON public.contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins read messages" ON public.contact_messages FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage messages" ON public.contact_messages FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_contact_messages_updated_at BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- CERTIFICATE VERIFICATION (public, minimal data)
CREATE OR REPLACE FUNCTION public.verify_certificate(_certificate_number text)
RETURNS TABLE (certificate_number text, student_name text, course_title text, issued_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.certificate_number,
         COALESCE(p.full_name, 'AI Scholar Student'),
         co.title,
         c.issued_at
  FROM public.certificates c
  JOIN public.courses co ON co.id = c.course_id
  LEFT JOIN public.profiles p ON p.user_id = c.user_id
  WHERE upper(c.certificate_number) = upper(_certificate_number)
$$;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;