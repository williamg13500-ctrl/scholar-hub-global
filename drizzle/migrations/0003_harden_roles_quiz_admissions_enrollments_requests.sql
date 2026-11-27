CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
      AND (_user_id = auth.uid() OR auth.uid() IS NULL)
  )
$function$;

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

CREATE OR REPLACE FUNCTION public.guard_application_insert()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  NEW.status := 'submitted';
  NEW.admin_notes := NULL; NEW.info_request := NULL;
  NEW.reviewed_by := NULL; NEW.reviewed_at := NULL; NEW.decided_at := NULL;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER guard_application_insert BEFORE INSERT ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.guard_application_insert();

CREATE OR REPLACE FUNCTION public.guard_project_request_insert()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  NEW.status := 'new';
  NEW.admin_notes := NULL;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER guard_project_request_insert BEFORE INSERT ON public.project_requests
  FOR EACH ROW EXECUTE FUNCTION public.guard_project_request_insert();

CREATE POLICY "Enrollment only in published courses" ON public.enrollments
  AS RESTRICTIVE FOR INSERT TO public
  WITH CHECK (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR EXISTS (SELECT 1 FROM public.courses c WHERE c.id = enrollments.course_id AND c.published = true)
  );