-- 1) Lock down the raw table
DROP POLICY IF EXISTS "Anyone can view quiz questions" ON public.quiz_questions;
REVOKE SELECT ON public.quiz_questions FROM anon, authenticated;

-- 2) Safe surface: questions without answer keys
CREATE OR REPLACE VIEW public.quiz_questions_public
WITH (security_invoker = false) AS
SELECT id, quiz_id, lesson_id, question, question_type, options, order_index, created_at
FROM public.quiz_questions;

GRANT SELECT ON public.quiz_questions_public TO anon, authenticated;

-- 3) Server-side grading; reveals answers only in the response
CREATE OR REPLACE FUNCTION public.grade_quiz(
  _lesson_id uuid,
  _answers jsonb,
  _quiz_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _pass integer := 70;
  _total integer := 0;
  _score integer := 0;
  _percent integer := 0;
  _passed boolean := false;
  _reveal jsonb := '[]'::jsonb;
  _q record;
  _i integer := 0;
  _given integer;
  _correct boolean;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT COALESCE(passing_score, 70) INTO _pass
  FROM public.quizzes
  WHERE (_quiz_id IS NOT NULL AND id = _quiz_id)
     OR (_quiz_id IS NULL AND lesson_id = _lesson_id)
  LIMIT 1;
  _pass := COALESCE(_pass, 70);

  FOR _q IN
    SELECT id, correct_answer, explanation
    FROM public.quiz_questions
    WHERE (_quiz_id IS NOT NULL AND quiz_id = _quiz_id)
       OR (_quiz_id IS NULL AND lesson_id = _lesson_id)
    ORDER BY order_index
  LOOP
    _given := NULLIF(_answers -> _i, 'null'::jsonb)::text::integer;
    _correct := _given IS NOT NULL AND _given = _q.correct_answer;
    IF _correct THEN _score := _score + 1; END IF;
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

  INSERT INTO public.quiz_attempts (user_id, lesson_id, quiz_id, answers, score, total, percent, passed)
  VALUES (_uid, _lesson_id, _quiz_id, _answers, _score, _total, _percent, _passed);

  RETURN jsonb_build_object(
    'score', _score,
    'total', _total,
    'percent', _percent,
    'passed', _passed,
    'passing_score', _pass,
    'questions', _reveal
  );
END;
$$;

REVOKE ALL ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grade_quiz(uuid, jsonb, uuid) TO authenticated;