-- STAGED DEVELOPMENT MIGRATION — DO NOT APPLY TO PRODUCTION WITHOUT OWNER AUTHORIZATION
-- WP2: Prevent direct client inserts into quiz_attempts and harden server-authoritative grading.
-- Owner rule: cap attempts (3/day default) and reveal answer keys only after passing or exhausting attempts.

-- 0. Configurable daily attempt cap on quizzes (default 3 per 24h window)
ALTER TABLE public.quizzes
  ADD COLUMN IF NOT EXISTS max_attempts_per_day integer NOT NULL DEFAULT 3;

-- 1. Remove direct client insert ability on quiz_attempts (only grade_quiz may write attempts)
DROP POLICY IF EXISTS "Users insert own quiz attempts" ON public.quiz_attempts;

REVOKE INSERT, UPDATE, DELETE ON public.quiz_attempts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT ALL ON public.quiz_attempts TO service_role;

-- 2. Harden grade_quiz: validate payload type/length, require enrollment, grade strictly server-side
CREATE OR REPLACE FUNCTION public.grade_quiz(
  _lesson_id uuid,
  _answers jsonb,
  _quiz_id uuid DEFAULT NULL::uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _pass integer := 70;
  _max_attempts integer := 3;
  _attempts_today integer := 0;
  _reveal_answers boolean := false;
  _total integer := 0;
  _score integer := 0;
  _percent integer := 0;
  _passed boolean := false;
  _reveal jsonb := '[]'::jsonb;
  _q record;
  _i integer := 0;
  _elem jsonb;
  _given integer;
  _correct boolean;
  _qid uuid;
  _course uuid;
  _published boolean;
  _expected_count integer := 0;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _answers IS NULL OR jsonb_typeof(_answers) <> 'array' THEN
    RAISE EXCEPTION 'Answers must be submitted as an array';
  END IF;

  SELECT q.id, COALESCE(q.passing_score, 70), COALESCE(q.max_attempts_per_day, 3)
  INTO _qid, _pass, _max_attempts
  FROM public.quizzes q
  WHERE q.lesson_id = _lesson_id
    AND (_quiz_id IS NULL OR q.id = _quiz_id)
  LIMIT 1;

  IF _qid IS NULL THEN
    RAISE EXCEPTION 'Quiz not available';
  END IF;

  SELECT course_id, is_published INTO _course, _published
  FROM public.lessons
  WHERE id = _lesson_id;

  IF NOT public.has_role(_uid, 'admin'::public.app_role) THEN
    IF _course IS NULL OR NOT _published THEN
      RAISE EXCEPTION 'Quiz not available';
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM public.enrollments e
      WHERE e.user_id = _uid AND e.course_id = _course
    ) THEN
      RAISE EXCEPTION 'Enroll in this course first';
    END IF;

    SELECT count(*) INTO _attempts_today
    FROM public.quiz_attempts a
    WHERE a.user_id = _uid
      AND a.quiz_id = _qid
      AND a.created_at >= now() - interval '24 hours';

    IF _attempts_today >= _max_attempts THEN
      RAISE EXCEPTION 'Daily attempt limit (%) reached for this quiz. Try again in 24 hours.', _max_attempts;
    END IF;
  END IF;

  SELECT count(*) INTO _expected_count
  FROM public.quiz_questions
  WHERE quiz_id = _qid;

  IF _expected_count = 0 THEN
    RAISE EXCEPTION 'Quiz has no questions configured';
  END IF;

  IF jsonb_array_length(_answers) <> _expected_count THEN
    RAISE EXCEPTION 'Answer count (%) does not match quiz question count (%)',
      jsonb_array_length(_answers), _expected_count;
  END IF;

  FOR _q IN
    SELECT id, correct_answer, explanation
    FROM public.quiz_questions
    WHERE quiz_id = _qid
    ORDER BY order_index
  LOOP
    _elem := _answers -> _i;
    IF _elem IS NULL OR jsonb_typeof(_elem) = 'null' THEN
      _given := NULL;
    ELSIF jsonb_typeof(_elem) = 'number' THEN
      _given := (_elem::text)::integer;
    ELSE
      RAISE EXCEPTION 'Invalid answer value at position %', _i;
    END IF;

    _correct := _given IS NOT NULL AND _given = _q.correct_answer;
    IF _correct THEN
      _score := _score + 1;
    END IF;
    _total := _total + 1;
    _reveal := _reveal || jsonb_build_object(
      'id', _q.id,
      'correct_answer', _q.correct_answer,
      'explanation', _q.explanation,
      'is_correct', _correct
    );
    _i := _i + 1;
  END LOOP;

  _percent := CASE WHEN _total > 0 THEN round((_score::numeric / _total) * 100) ELSE 0 END;
  _passed := _percent >= _pass;
  _reveal_answers := _passed OR ((_attempts_today + 1) >= _max_attempts) OR public.has_role(_uid, 'admin'::public.app_role);

  IF NOT _reveal_answers THEN
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', elem -> 'id',
        'correct_answer', NULL,
        'explanation', NULL,
        'is_correct', elem -> 'is_correct'
      )
    ) INTO _reveal
    FROM jsonb_array_elements(_reveal) AS elem;
  END IF;

  INSERT INTO public.quiz_attempts (user_id, lesson_id, quiz_id, answers, score, total, percent, passed)
  VALUES (_uid, _lesson_id, _qid, _answers, _score, _total, _percent, _passed);

  RETURN jsonb_build_object(
    'score', _score,
    'total', _total,
    'percent', _percent,
    'passed', _passed,
    'passing_score', _pass,
    'answers_revealed', _reveal_answers,
    'attempts_remaining', GREATEST(0, _max_attempts - (_attempts_today + 1)),
    'questions', _reveal
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) TO authenticated, service_role;