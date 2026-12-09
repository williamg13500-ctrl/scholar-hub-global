-- Production migration: server-authoritative quiz grading.
-- Quiz access requires an active, administrator-approved enrollment. Requires 005_approval_required_enrollment.sql
-- to be applied in the same release so is_enrolled_in_course() checks active status.

ALTER TABLE public.quizzes
  ADD COLUMN IF NOT EXISTS max_attempts_per_day integer NOT NULL DEFAULT 3;

ALTER TABLE public.quizzes
  DROP CONSTRAINT IF EXISTS quizzes_max_attempts_per_day_check;
ALTER TABLE public.quizzes
  ADD CONSTRAINT quizzes_max_attempts_per_day_check
  CHECK (max_attempts_per_day BETWEEN 1 AND 100);

DROP POLICY IF EXISTS "Users insert own quiz attempts" ON public.quiz_attempts;
REVOKE INSERT, UPDATE, DELETE ON public.quiz_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT ALL ON public.quiz_attempts TO service_role;

CREATE OR REPLACE FUNCTION public.grade_quiz(
  _lesson_id uuid,
  _answers jsonb,
  _quiz_id uuid DEFAULT NULL::uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _pass integer;
  _max_attempts integer;
  _attempts integer := 0;
  _total integer := 0;
  _score integer := 0;
  _percent integer := 0;
  _passed boolean := false;
  _reveal_answers boolean := false;
  _reveal jsonb := '[]'::jsonb;
  _q record;
  _i integer := 0;
  _elem jsonb;
  _given integer;
  _course uuid;
  _published boolean;
  _quiz_count integer;
  _is_admin boolean := false;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF _answers IS NULL OR jsonb_typeof(_answers) <> 'array' THEN
    RAISE EXCEPTION 'Answers must be an array';
  END IF;
  IF jsonb_array_length(_answers) > 200 THEN
    RAISE EXCEPTION 'Quiz answer payload is too large';
  END IF;

  SELECT count(*) INTO _quiz_count
  FROM public.quizzes q WHERE q.lesson_id = _lesson_id;
  IF _quiz_id IS NULL THEN
    IF _quiz_count <> 1 THEN
      RAISE EXCEPTION 'Specify a quiz ID for this lesson';
    END IF;
    SELECT q.id INTO _quiz_id
    FROM public.quizzes q
    WHERE q.lesson_id = _lesson_id;
  END IF;

  SELECT q.id, COALESCE(q.passing_score, 70), q.max_attempts_per_day
  INTO _quiz_id, _pass, _max_attempts
  FROM public.quizzes q
  WHERE q.lesson_id = _lesson_id AND q.id = _quiz_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Quiz not available'; END IF;

  SELECT l.course_id, l.is_published
  INTO _course, _published
  FROM public.lessons l WHERE l.id = _lesson_id;
  IF NOT FOUND OR NOT _published THEN RAISE EXCEPTION 'Quiz not available'; END IF;

  _is_admin := public.has_role(_uid, 'admin'::public.app_role);
  IF NOT _is_admin AND NOT public.is_enrolled_in_course(_course) THEN
    RAISE EXCEPTION 'Administrator approval is required before taking this quiz';
  END IF;

  -- Serialize attempts for this student+quiz so concurrent requests cannot
  -- race the rolling 24-hour cap. Hash collisions only serialize extra work.
  IF NOT _is_admin THEN
    PERFORM pg_advisory_xact_lock(
      hashtextextended(_uid::text || ':' || _quiz_id::text, 0)
    );
    SELECT count(*) INTO _attempts
    FROM public.quiz_attempts a
    WHERE a.user_id = _uid
      AND a.quiz_id = _quiz_id
      AND a.created_at >= now() - interval '24 hours';
    IF _attempts >= _max_attempts THEN
      RAISE EXCEPTION 'Attempt limit reached. Try again later.';
    END IF;
  END IF;

  SELECT count(*) INTO _total
  FROM public.quiz_questions qq WHERE qq.quiz_id = _quiz_id;
  IF _total = 0 OR jsonb_array_length(_answers) <> _total THEN
    RAISE EXCEPTION 'Answer count does not match the configured quiz';
  END IF;

  _total := 0;
  FOR _q IN
    SELECT qq.id, qq.correct_answer, qq.explanation,
           CASE WHEN jsonb_typeof(qq.options) = 'array' THEN jsonb_array_length(qq.options) ELSE 0 END AS option_count
    FROM public.quiz_questions qq
    WHERE qq.quiz_id = _quiz_id
    ORDER BY qq.order_index, qq.id
  LOOP
    _elem := _answers -> _i;
    IF _elem IS NULL OR jsonb_typeof(_elem) = 'null' THEN
      _given := NULL;
    ELSIF jsonb_typeof(_elem) = 'number' AND (_elem #>> '{}') ~ '^(0|[1-9][0-9]*)$' THEN
      _given := (_elem #>> '{}')::integer;
      IF _given < 0 OR _given >= _q.option_count THEN
        RAISE EXCEPTION 'Answer index out of range at position %', _i;
      END IF;
    ELSE
      RAISE EXCEPTION 'Answer must be an integer option index at position %', _i;
    END IF;

    IF _q.correct_answer IS NOT NULL AND _given = _q.correct_answer THEN
      _score := _score + 1;
    END IF;
    _total := _total + 1;
    _reveal := _reveal || jsonb_build_array(jsonb_build_object(
      'id', _q.id,
      'correct_answer', _q.correct_answer,
      'explanation', _q.explanation,
      'is_correct', (_q.correct_answer IS NOT NULL AND _given = _q.correct_answer)
    ));
    _i := _i + 1;
  END LOOP;

  _percent := round((_score::numeric / _total) * 100);
  _passed := _percent >= _pass;
  _reveal_answers := _is_admin OR _passed OR ((_attempts + 1) >= _max_attempts);

  IF NOT _reveal_answers THEN
    SELECT COALESCE(jsonb_agg(
      jsonb_build_object(
        'id', x.value -> 'id',
        'correct_answer', NULL,
        'explanation', NULL,
        'is_correct', x.value -> 'is_correct'
      ) ORDER BY x.ordinality
    ), '[]'::jsonb)
    INTO _reveal
    FROM jsonb_array_elements(_reveal) WITH ORDINALITY AS x(value, ordinality);
  END IF;

  INSERT INTO public.quiz_attempts
    (user_id, lesson_id, quiz_id, answers, score, total, percent, passed)
  VALUES
    (_uid, _lesson_id, _quiz_id, _answers, _score, _total, _percent, _passed);

  RETURN jsonb_build_object(
    'score', _score,
    'total', _total,
    'percent', _percent,
    'passed', _passed,
    'passing_score', _pass,
    'answers_revealed', _reveal_answers,
    'attempts_remaining', CASE WHEN _is_admin THEN NULL ELSE GREATEST(0, _max_attempts - (_attempts + 1)) END,
    'questions', _reveal
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) TO authenticated, service_role;
