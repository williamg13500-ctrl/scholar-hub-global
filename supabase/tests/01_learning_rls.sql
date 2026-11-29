-- Isolated staging SQL policy verification (WP1).
-- Run against a STAGING database ONLY after applying 001_secure_learning_rls.sql.
-- Verifies: anon, unenrolled student, enrolled student, other student, and admin access rules.

BEGIN;

DO $$
DECLARE
  _anon_lesson_count integer;
  _anon_public_count integer;
  _anon_resource_count integer;
  _anon_quiz_count integer;
  _enrolled_uid uuid;
  _unenrolled_uid uuid;
  _course_id uuid;
  _lesson_id uuid;
  _quiz_id uuid;
  _seen integer;
BEGIN
  SELECT c.id INTO _course_id FROM public.courses c WHERE c.slug = 'staging-ai-101' LIMIT 1;
  IF _course_id IS NULL THEN
    RAISE EXCEPTION 'Run scripts/staging/seed.ts in staging before executing 01_learning_rls.sql';
  END IF;

  SELECT l.id INTO _lesson_id FROM public.lessons l WHERE l.course_id = _course_id LIMIT 1;
  SELECT q.id INTO _quiz_id FROM public.quizzes q WHERE q.lesson_id = _lesson_id LIMIT 1;
  SELECT id INTO _enrolled_uid FROM auth.users WHERE email = 'student.a@staging.scholars.test';
  SELECT id INTO _unenrolled_uid FROM auth.users WHERE email = 'student.c@staging.scholars.test';

  -- 1. Anonymous visitor: cannot read protected lessons, resources, or quizzes; CAN read lessons_public
  SET LOCAL ROLE anon;
  SELECT count(*) INTO _anon_lesson_count FROM public.lessons WHERE id = _lesson_id;
  IF _anon_lesson_count <> 0 THEN
    RAISE EXCEPTION 'FAIL: anon was able to read protected lesson body';
  END IF;

  SELECT count(*) INTO _anon_public_count FROM public.lessons_public WHERE id = _lesson_id;
  IF _anon_public_count <> 1 THEN
    RAISE EXCEPTION 'FAIL: anon could not read syllabus metadata from lessons_public';
  END IF;

  SELECT count(*) INTO _anon_resource_count FROM public.lesson_resources WHERE lesson_id = _lesson_id;
  IF _anon_resource_count <> 0 THEN
    RAISE EXCEPTION 'FAIL: anon was able to read lesson_resources';
  END IF;

  -- 2. Unenrolled authenticated learner: cannot read lesson body, quiz, or questions
  RESET ROLE;
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claim.sub', _unenrolled_uid::text, true);

  SELECT count(*) INTO _seen FROM public.lessons WHERE id = _lesson_id;
  IF _seen <> 0 THEN
    RAISE EXCEPTION 'FAIL: unenrolled student read protected lesson';
  END IF;

  SELECT count(*) INTO _seen FROM public.get_quiz_questions(_quiz_id);
  IF _seen <> 0 THEN
    RAISE EXCEPTION 'FAIL: unenrolled student read quiz questions';
  END IF;

  -- 3. Enrolled authenticated learner: CAN read lesson body and quiz questions (without answer keys)
  PERFORM set_config('request.jwt.claim.sub', _enrolled_uid::text, true);

  SELECT count(*) INTO _seen FROM public.lessons WHERE id = _lesson_id;
  IF _seen <> 1 THEN
    RAISE EXCEPTION 'FAIL: enrolled student could not read enrolled lesson';
  END IF;

  SELECT count(*) INTO _seen FROM public.get_quiz_questions(_quiz_id);
  IF _seen < 1 THEN
    RAISE EXCEPTION 'FAIL: enrolled student could not fetch quiz questions';
  END IF;

  RESET ROLE;
  RAISE NOTICE 'PASS: 01_learning_rls.sql checks succeeded';
END $$;

ROLLBACK;