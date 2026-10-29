-- Lesson progress: server decides completion.
CREATE OR REPLACE FUNCTION public.guard_lesson_progress()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _course uuid; _published boolean; _first_open timestamptz;
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  NEW.user_id := auth.uid();
  SELECT course_id, is_published INTO _course, _published FROM public.lessons WHERE id = NEW.lesson_id;
  IF _course IS NULL OR NOT _published THEN RAISE EXCEPTION 'Lesson not available'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.enrollments e WHERE e.user_id = auth.uid() AND e.course_id = _course) THEN
    RAISE EXCEPTION 'Enroll in this course first';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.created_at := now();
    _first_open := NULL;
  ELSE
    NEW.created_at := OLD.created_at;
    _first_open := OLD.created_at;
    IF OLD.completed AND NOT NEW.completed THEN
      NEW.completed := true; NEW.completed_at := OLD.completed_at; NEW.progress_percent := 100;
      RETURN NEW;
    END IF;
    IF OLD.completed THEN
      NEW.completed_at := OLD.completed_at; NEW.progress_percent := 100;
      RETURN NEW;
    END IF;
  END IF;

  IF NEW.completed THEN
    IF _first_open IS NULL OR _first_open > now() - interval '30 seconds' THEN
      RAISE EXCEPTION 'Spend a little time with the lesson before marking it complete';
    END IF;
    IF EXISTS (SELECT 1 FROM public.quizzes q WHERE q.lesson_id = NEW.lesson_id)
       AND NOT EXISTS (SELECT 1 FROM public.quiz_attempts a JOIN public.quizzes q ON q.id = a.quiz_id
                       WHERE q.lesson_id = NEW.lesson_id AND a.user_id = auth.uid() AND a.passed) THEN
      RAISE EXCEPTION 'Pass the lesson quiz before marking it complete';
    END IF;
    NEW.completed_at := now();
    NEW.progress_percent := 100;
  ELSE
    NEW.completed_at := NULL;
    NEW.progress_percent := LEAST(GREATEST(COALESCE(NEW.progress_percent, 0), 0), 99);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER guard_lesson_progress BEFORE INSERT OR UPDATE ON public.lesson_progress
  FOR EACH ROW EXECUTE FUNCTION public.guard_lesson_progress();

-- Enrollments: only the server recalculation may change progress/completion.
CREATE OR REPLACE FUNCTION public.guard_enrollment_progress()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role)
     OR current_setting('app.progress_recalc', true) = 'on' THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.progress := 0; NEW.completed_at := NULL;
  ELSE
    NEW.progress := OLD.progress; NEW.completed_at := OLD.completed_at;
    NEW.user_id := OLD.user_id; NEW.course_id := OLD.course_id;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER guard_enrollment_progress BEFORE INSERT OR UPDATE ON public.enrollments
  FOR EACH ROW EXECUTE FUNCTION public.guard_enrollment_progress();

CREATE OR REPLACE FUNCTION public.recalc_course_progress(_user_id uuid, _course_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE total integer; done integer; pct integer;
BEGIN
  SELECT count(*) INTO total FROM public.lessons WHERE course_id = _course_id AND is_published;
  IF total = 0 THEN RETURN; END IF;
  SELECT count(*) INTO done
  FROM public.lessons l
  JOIN public.lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = _user_id AND lp.completed
  WHERE l.course_id = _course_id AND l.is_published
    AND (NOT EXISTS (SELECT 1 FROM public.quizzes q WHERE q.lesson_id = l.id)
      OR EXISTS (SELECT 1 FROM public.quiz_attempts a JOIN public.quizzes q ON q.id = a.quiz_id
                 WHERE q.lesson_id = l.id AND a.user_id = _user_id AND a.passed));
  pct := LEAST(100, ROUND((done::numeric / total::numeric) * 100));
  PERFORM set_config('app.progress_recalc', 'on', true);
  UPDATE public.enrollments
     SET progress = pct,
         completed_at = CASE WHEN pct >= 100 THEN COALESCE(completed_at, now()) ELSE NULL END
   WHERE user_id = _user_id AND course_id = _course_id;
  PERFORM set_config('app.progress_recalc', 'off', true);
END;
$function$;

-- Certificates: issued only by the server after recomputing progress.
DROP POLICY IF EXISTS "Users can insert their own certificate when course complete" ON public.certificates;

CREATE OR REPLACE FUNCTION public.issue_certificate(_course_id uuid)
RETURNS public.certificates LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _uid uuid := auth.uid(); _cert public.certificates; _pct integer;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;
  SELECT * INTO _cert FROM public.certificates WHERE user_id = _uid AND course_id = _course_id;
  IF _cert.id IS NOT NULL THEN RETURN _cert; END IF;
  PERFORM public.recalc_course_progress(_uid, _course_id);
  SELECT progress INTO _pct FROM public.enrollments WHERE user_id = _uid AND course_id = _course_id;
  IF COALESCE(_pct, 0) < 100 THEN RETURN NULL; END IF;
  INSERT INTO public.certificates (user_id, course_id, certificate_number)
  VALUES (_uid, _course_id, 'SU-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))
  ON CONFLICT DO NOTHING;
  SELECT * INTO _cert FROM public.certificates WHERE user_id = _uid AND course_id = _course_id;
  RETURN _cert;
END;
$$;
REVOKE ALL ON FUNCTION public.issue_certificate(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.issue_certificate(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.guard_lesson_progress() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_enrollment_progress() FROM PUBLIC, anon, authenticated;