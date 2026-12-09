-- LOCAL THROWAWAY DATABASE ONLY. A hand-written copy of the parts of the live
-- schema that the learning-access rules touch (tables, live policies, live
-- quiz_questions_public view, has_role, grade_quiz), so staged migrations can
-- be exercised without any connection to the real backend. No real data.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;

CREATE SCHEMA auth;
CREATE TABLE auth.users (id uuid PRIMARY KEY);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT NULLIF(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub', '')::uuid
$$;
GRANT USAGE ON SCHEMA auth TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, role public.app_role NOT NULL);
CREATE TABLE public.courses (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, published boolean NOT NULL DEFAULT false);
CREATE TABLE public.modules (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES public.courses(id), title text NOT NULL, order_index integer NOT NULL DEFAULT 0);
CREATE TABLE public.lessons (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), course_id uuid NOT NULL REFERENCES public.courses(id), module_id uuid REFERENCES public.modules(id),
  title text NOT NULL, content text, objective text, estimated_minutes integer NOT NULL DEFAULT 10, order_index integer NOT NULL DEFAULT 0, is_published boolean NOT NULL DEFAULT false);
CREATE TABLE public.lesson_resources (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lesson_id uuid NOT NULL REFERENCES public.lessons(id), title text NOT NULL, url text NOT NULL);
CREATE TABLE public.quizzes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lesson_id uuid NOT NULL REFERENCES public.lessons(id), title text NOT NULL, questions jsonb NOT NULL DEFAULT '[]', passing_score integer NOT NULL DEFAULT 70, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.quiz_questions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lesson_id uuid NOT NULL, quiz_id uuid REFERENCES public.quizzes(id), question text NOT NULL, options jsonb NOT NULL DEFAULT '[]',
  correct_answer integer NOT NULL, explanation text, order_index integer NOT NULL DEFAULT 0, question_type text NOT NULL DEFAULT 'single', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.enrollments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, course_id uuid NOT NULL REFERENCES public.courses(id));
CREATE TABLE public.faculty_lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  course_id uuid REFERENCES public.courses(id),
  published boolean NOT NULL DEFAULT false
);
CREATE TABLE public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id),
  title text NOT NULL,
  published boolean NOT NULL DEFAULT false,
  max_points integer NOT NULL DEFAULT 100
);
CREATE TABLE public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  assignment_id uuid NOT NULL REFERENCES public.assignments(id),
  content text NOT NULL DEFAULT '',
  file_url text,
  status text NOT NULL DEFAULT 'draft',
  submitted_at timestamptz,
  grade numeric,
  feedback text,
  graded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id),
  completed boolean NOT NULL DEFAULT false
);
CREATE TABLE public.quiz_attempts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, lesson_id uuid NOT NULL, quiz_id uuid, answers jsonb NOT NULL, score integer NOT NULL, total integer NOT NULL, percent integer NOT NULL, passed boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now());

-- Legacy broad table grants (the live project predates explicit grants).
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;

CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
    AND (_user_id = auth.uid() OR auth.uid() IS NULL))
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Stub for the live internal helper. The staged approval migration must revoke
-- client execution because it accepts arbitrary user/course identifiers.
CREATE FUNCTION public.recalc_course_progress(_user_id uuid, _course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  RETURN;
END;
$$;
GRANT EXECUTE ON FUNCTION public.recalc_course_progress(uuid, uuid) TO PUBLIC;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Live policies, copied as they were read on 2026-12-08.
CREATE POLICY "Anyone can view published courses" ON public.courses FOR SELECT USING (published = true);
CREATE POLICY "Anyone can view modules of published courses" ON public.modules FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = modules.course_id AND c.published = true));
CREATE POLICY "Admins manage modules" ON public.modules FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public can view published lessons" ON public.lessons FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can view all lessons" ON public.lessons FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert lessons" ON public.lessons FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update lessons" ON public.lessons FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete lessons" ON public.lessons FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Anyone can view resources of published lessons" ON public.lesson_resources FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.lessons l WHERE l.id = lesson_resources.lesson_id AND l.is_published = true));
CREATE POLICY "Admins manage lesson resources" ON public.lesson_resources FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Signed-in users view quizzes of published lessons" ON public.quizzes FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.lessons l WHERE l.id = quizzes.lesson_id AND l.is_published = true));
CREATE POLICY "Admins view all quizzes" ON public.quizzes FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins insert quizzes" ON public.quizzes FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage quiz questions insert" ON public.quiz_questions FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage quiz questions update" ON public.quiz_questions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage quiz questions delete" ON public.quiz_questions FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users can view own enrollments" ON public.enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Anyone reads published lectures" ON public.faculty_lectures FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Admins read all lectures" ON public.faculty_lectures FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage lectures" ON public.faculty_lectures FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Published assignments are viewable by everyone" ON public.assignments FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Users view own submissions" ON public.submissions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can submit their own work for published assignments" ON public.submissions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.assignments a WHERE a.id = submissions.assignment_id AND a.published = true));
CREATE POLICY "Users can update their own submissions while still in draft" ON public.submissions FOR UPDATE TO authenticated
  USING (auth.uid() = user_id AND status = 'draft') WITH CHECK (auth.uid() = user_id AND status = 'draft');
CREATE POLICY "Admins manage submissions" ON public.submissions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users view own progress" ON public.lesson_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own progress" ON public.lesson_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own progress" ON public.lesson_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own progress" ON public.lesson_progress FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can enroll themselves" ON public.enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users view own quiz attempts" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);

CREATE VIEW public.quiz_questions_public WITH (security_invoker = true) AS
  SELECT id, quiz_id, lesson_id, question, question_type, options, order_index, created_at FROM public.quiz_questions;
GRANT SELECT ON public.quiz_questions_public TO anon, authenticated;

-- Live grade_quiz, copied unchanged.
CREATE OR REPLACE FUNCTION public.grade_quiz(_lesson_id uuid, _answers jsonb, _quiz_id uuid DEFAULT NULL::uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _pass integer := 70; _total integer := 0; _score integer := 0; _percent integer := 0;
  _passed boolean := false; _reveal jsonb := '[]'::jsonb; _q record; _i integer := 0;
  _given integer; _correct boolean; _qid uuid; _course uuid; _published boolean;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT q.id, COALESCE(q.passing_score, 70) INTO _qid, _pass
  FROM public.quizzes q
  WHERE q.lesson_id = _lesson_id AND (_quiz_id IS NULL OR q.id = _quiz_id)
  LIMIT 1;
  IF _qid IS NULL THEN RAISE EXCEPTION 'Quiz not available'; END IF;
  SELECT course_id, is_published INTO _course, _published FROM public.lessons WHERE id = _lesson_id;
  IF NOT public.has_role(_uid, 'admin'::public.app_role) THEN
    IF _course IS NULL OR NOT _published THEN RAISE EXCEPTION 'Quiz not available'; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.enrollments e WHERE e.user_id = _uid AND e.course_id = _course) THEN
      RAISE EXCEPTION 'Enroll in this course first';
    END IF;
  END IF;
  _pass := COALESCE(_pass, 70);
  FOR _q IN
    SELECT id, correct_answer, explanation FROM public.quiz_questions
    WHERE quiz_id = _qid OR (quiz_id IS NULL AND _quiz_id IS NULL AND lesson_id = _lesson_id)
    ORDER BY order_index
  LOOP
    _given := NULLIF(_answers -> _i, 'null'::jsonb)::text::integer;
    _correct := _given IS NOT NULL AND _given = _q.correct_answer;
    IF _correct THEN _score := _score + 1; END IF;
    _total := _total + 1;
    _reveal := _reveal || jsonb_build_object('id', _q.id, 'correct_answer', _q.correct_answer,
      'explanation', _q.explanation, 'is_correct', _correct);
    _i := _i + 1;
  END LOOP;
  _percent := CASE WHEN _total > 0 THEN round((_score::numeric / _total) * 100) ELSE 0 END;
  _passed := _percent >= _pass;
  INSERT INTO public.quiz_attempts (user_id, lesson_id, quiz_id, answers, score, total, percent, passed)
  VALUES (_uid, _lesson_id, _qid, _answers, _score, _total, _percent, _passed);
  RETURN jsonb_build_object('score', _score, 'total', _total, 'percent', _percent,
    'passed', _passed, 'passing_score', _pass, 'questions', _reveal);
END;
$function$;
