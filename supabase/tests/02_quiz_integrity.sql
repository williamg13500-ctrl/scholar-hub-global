-- Isolated staging SQL quiz-integrity verification (WP2).
-- Run against a STAGING database ONLY after applying 002_server_authoritative_quizzes.sql.
-- Verifies: direct forged inserts into quiz_attempts fail, unenrolled grading fails,
-- wrong answer-array length fails, and valid enrolled grading succeeds server-side.

BEGIN;

DO $$
DECLARE
  _enrolled_uid uuid;
  _unenrolled_uid uuid;
  _course_id uuid;
  _lesson_id uuid;
  _quiz_id uuid;
  _res jsonb;
  _blocked boolean := false;
BEGIN
  SELECT c.id INTO _course_id FROM public.courses c WHERE c.slug = 'staging-ai-101' LIMIT 1;
  IF _course_id IS NULL THEN
    RAISE EXCEPTION 'Run scripts/staging/seed.ts in staging before executing 02_quiz_integrity.sql';
  END IF;

  SELECT l.id INTO _lesson_id FROM public.lessons l WHERE l.course_id = _course_id LIMIT 1;
  SELECT q.id INTO _quiz_id FROM public.quizzes q WHERE q.lesson_id = _lesson_id LIMIT 1;
  SELECT id INTO _enrolled_uid FROM auth.users WHERE email = 'student.a@staging.scholars.test';
  SELECT id INTO _unenrolled_uid FROM auth.users WHERE email = 'student.c@staging.scholars.test';

  -- 1. Direct forged INSERT into quiz_attempts must fail
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claim.sub', _enrolled_uid::text, true);

  BEGIN
    INSERT INTO public.quiz_attempts (user_id, lesson_id, quiz_id, answers, score, total, percent, passed)
    VALUES (_enrolled_uid, _lesson_id, _quiz_id, '[1]'::jsonb, 1, 1, 100, true);
  EXCEPTION WHEN insufficient_privilege THEN
    _blocked := true;
  END;
  IF NOT _blocked THEN
    RAISE EXCEPTION 'FAIL: authenticated user was able to forge a direct INSERT into quiz_attempts';
  END IF;

  -- 2. Unenrolled student calling grade_quiz must be rejected
  _blocked := false;
  PERFORM set_config('request.jwt.claim.sub', _unenrolled_uid::text, true);
  BEGIN
    PERFORM public.grade_quiz(_lesson_id, '[1]'::jsonb, _quiz_id);
  EXCEPTION WHEN OTHERS THEN
    _blocked := true;
  END;
  IF NOT _blocked THEN
    RAISE EXCEPTION 'FAIL: unenrolled student was allowed to grade_quiz';
  END IF;

  -- 3. Enrolled student with wrong answer count must be rejected
  _blocked := false;
  PERFORM set_config('request.jwt.claim.sub', _enrolled_uid::text, true);
  BEGIN
    PERFORM public.grade_quiz(_lesson_id, '[1, 2, 3]'::jsonb, _quiz_id);
  EXCEPTION WHEN OTHERS THEN
    _blocked := true;
  END;
  IF NOT _blocked THEN
    RAISE EXCEPTION 'FAIL: grade_quiz accepted mismatched answer count';
  END IF;

  -- 4. Failing first attempt must NOT reveal correct_answer (delayed reveal policy)
  _res := public.grade_quiz(_lesson_id, '[0]'::jsonb, _quiz_id);
  IF COALESCE((_res ->> 'passed')::boolean, true) <> false THEN
    RAISE EXCEPTION 'FAIL: expected wrong answer to fail, got %', _res;
  END IF;
  IF COALESCE((_res ->> 'answers_revealed')::boolean, true) <> false THEN
    RAISE EXCEPTION 'FAIL: answer key was revealed before pass or attempt cap';
  END IF;
  IF (_res -> 'questions' -> 0 ->> 'correct_answer') IS NOT NULL THEN
    RAISE EXCEPTION 'FAIL: correct_answer leaked on non-passing attempt with remaining retries';
  END IF;

  -- 5. Enrolled student with valid passing answer is graded server-side and reveals explanations
  _res := public.grade_quiz(_lesson_id, '[1]'::jsonb, _quiz_id);
  IF COALESCE((_res ->> 'passed')::boolean, false) <> true THEN
    RAISE EXCEPTION 'FAIL: expected valid enrolled quiz attempt to pass, got %', _res;
  END IF;
  IF COALESCE((_res ->> 'answers_revealed')::boolean, false) <> true THEN
    RAISE EXCEPTION 'FAIL: expected answers_revealed=true after passing';
  END IF;

  RESET ROLE;
  RAISE NOTICE 'PASS: 02_quiz_integrity.sql checks succeeded';
END $$;

ROLLBACK;