-- Access-rule tests for supabase/migrations_staged/001_secure_learning_rls.sql.
-- Run ONLY against a throwaway database (scripts/staging/run-local-rls-tests.sh).
-- Seeds its own rows inside a transaction and rolls everything back.
\set ON_ERROR_STOP on
BEGIN;

INSERT INTO public.courses (id, title, published) VALUES
  ('00000000-0000-0000-0000-0000000000c1', 'Fixture course A', true),
  ('00000000-0000-0000-0000-0000000000c2', 'Fixture course B', true);
INSERT INTO public.modules (id, course_id, title) VALUES
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Module A1'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000c2', 'Module B1');
INSERT INTO public.lessons (id, course_id, module_id, title, content, estimated_minutes, is_published) VALUES
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'A published', 'SECRET BODY A', 20, true),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'A draft', 'SECRET DRAFT A', 15, false),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000a2', 'B published', 'SECRET BODY B', 30, true);
INSERT INTO public.lesson_resources (lesson_id, title, url) VALUES
  ('00000000-0000-0000-0000-000000000011', 'Resource A', 'internal://a'),
  ('00000000-0000-0000-0000-000000000021', 'Resource B', 'internal://b');
INSERT INTO public.quizzes (id, lesson_id, title) VALUES
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-000000000011', 'Quiz A'),
  ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-000000000021', 'Quiz B');
INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, options, correct_answer, explanation) VALUES
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000000d1', 'QA?', '["x","y"]', 1, 'because'),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000000d2', 'QB?', '["x","y"]', 0, 'because');
-- u1 enrolled in A only, u2 not enrolled anywhere, u3 admin.
INSERT INTO public.enrollments (user_id, course_id) VALUES
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000c1');
INSERT INTO public.user_roles (user_id, role) VALUES ('00000000-0000-0000-0000-0000000000e3', 'admin');

CREATE FUNCTION pg_temp.n(_sql text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE _n integer;
BEGIN
  EXECUTE format('SELECT count(*) FROM (%s) t', _sql) INTO _n;
  RETURN _n;
EXCEPTION WHEN insufficient_privilege THEN
  RETURN -1; -- no table privilege at all
END $$;
CREATE FUNCTION pg_temp.expect(_label text, _got integer, _want integer) RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF _got IS DISTINCT FROM _want THEN RAISE EXCEPTION 'FAIL %: got %, want %', _label, _got, _want; END IF;
  RAISE NOTICE 'ok   %', _label;
END $fn$;
CREATE FUNCTION pg_temp.expect_error(_label text, _sql text, _want text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE _actual text;
BEGIN
  BEGIN
    EXECUTE _sql;
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS _actual = MESSAGE_TEXT;
    IF _actual = _want THEN
      RAISE NOTICE 'ok   %', _label;
      RETURN;
    END IF;
    RAISE EXCEPTION 'FAIL %: got error %, want %', _label, _actual, _want;
  END;
  RAISE EXCEPTION 'FAIL %: expected error % but statement succeeded', _label, _want;
END $fn$;
CREATE FUNCTION pg_temp.expect_quiz_result(
  _label text, _result jsonb, _passed boolean, _revealed boolean,
  _answer integer, _remaining integer
) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE _actual_answer text;
BEGIN
  IF (_result ->> 'passed')::boolean IS DISTINCT FROM _passed THEN
    RAISE EXCEPTION 'FAIL %: passed value was unexpected: %', _label, _result;
  END IF;
  IF (_result ->> 'answers_revealed')::boolean IS DISTINCT FROM _revealed THEN
    RAISE EXCEPTION 'FAIL %: answer reveal state was unexpected: %', _label, _result;
  END IF;
  _actual_answer := _result -> 'questions' -> 0 ->> 'correct_answer';
  IF _answer IS NULL THEN
    IF _actual_answer IS NOT NULL THEN
      RAISE EXCEPTION 'FAIL %: answer key was exposed: %', _label, _result;
    END IF;
  ELSIF _actual_answer IS NULL OR _actual_answer::integer IS DISTINCT FROM _answer THEN
    RAISE EXCEPTION 'FAIL %: answer key was not returned correctly: %', _label, _result;
  END IF;
  IF (_result ->> 'attempts_remaining')::integer IS DISTINCT FROM _remaining THEN
    RAISE EXCEPTION 'FAIL %: remaining attempts were unexpected: %', _label, _result;
  END IF;
  RAISE NOTICE 'ok   %', _label;
END $fn$;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA pg_temp TO anon, authenticated;

-- ---- Visitor (anon) -------------------------------------------------------
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '', true);
SELECT pg_temp.expect('visitor: lessons denied', pg_temp.n('SELECT id FROM public.lessons'), -1);
SELECT pg_temp.expect('visitor: lesson resources denied', pg_temp.n('SELECT id FROM public.lesson_resources'), -1);
SELECT pg_temp.expect('visitor: quizzes denied', pg_temp.n('SELECT id FROM public.quizzes'), -1);
SELECT pg_temp.expect('visitor: quiz questions denied', pg_temp.n('SELECT id FROM public.quiz_questions'), -1);
SELECT pg_temp.expect('visitor: answer-free question view denied', pg_temp.n('SELECT id FROM public.quiz_questions_public'), -1);
SELECT pg_temp.expect('visitor: course catalogue still public', pg_temp.n('SELECT id FROM public.courses'), 2);
SELECT pg_temp.expect('visitor: module outline still public', pg_temp.n('SELECT id FROM public.modules'), 2);
SELECT pg_temp.expect('visitor: availability counts cover both courses', pg_temp.n('SELECT * FROM public.course_teaching_summary()'), 2);
SELECT pg_temp.expect('visitor: counts published lessons only',
  (SELECT lesson_count FROM public.course_teaching_summary() WHERE course_id = '00000000-0000-0000-0000-0000000000c1'), 1);
RESET ROLE;

-- ---- Signed in, not enrolled ---------------------------------------------
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}', true);
SELECT pg_temp.expect('not enrolled: no lessons', pg_temp.n('SELECT id FROM public.lessons'), 0);
SELECT pg_temp.expect('not enrolled: no lesson by id', pg_temp.n($$SELECT id FROM public.lessons WHERE id = '00000000-0000-0000-0000-000000000011'$$), 0);
SELECT pg_temp.expect('not enrolled: no resources', pg_temp.n('SELECT id FROM public.lesson_resources'), 0);
SELECT pg_temp.expect('not enrolled: no quizzes', pg_temp.n('SELECT id FROM public.quizzes'), 0);
SELECT pg_temp.expect('not enrolled: no questions (view)', pg_temp.n('SELECT id FROM public.quiz_questions_public'), 0);
SELECT pg_temp.expect('not enrolled: no questions (base table)', pg_temp.n('SELECT id FROM public.quiz_questions'), 0);
DO $$ BEGIN
  PERFORM public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1]'::jsonb);
  RAISE EXCEPTION 'FAIL not enrolled: grade_quiz should refuse';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Enroll in this course first' THEN RAISE; END IF;
  RAISE NOTICE 'ok   not enrolled: grading refused';
END $$;
RESET ROLE;

-- ---- Enrolled in course A -------------------------------------------------
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}', true);
SELECT pg_temp.expect('enrolled: sees only the published lesson of own course', pg_temp.n('SELECT id FROM public.lessons'), 1);
SELECT pg_temp.expect('enrolled: reads own lesson body', pg_temp.n($$SELECT id FROM public.lessons WHERE content = 'SECRET BODY A'$$), 1);
SELECT pg_temp.expect('enrolled: other course lesson hidden', pg_temp.n($$SELECT id FROM public.lessons WHERE course_id = '00000000-0000-0000-0000-0000000000c2'$$), 0);
SELECT pg_temp.expect('enrolled: own resources only', pg_temp.n('SELECT id FROM public.lesson_resources'), 1);
SELECT pg_temp.expect('enrolled: own quizzes only', pg_temp.n('SELECT id FROM public.quizzes'), 1);
SELECT pg_temp.expect('enrolled: own questions via view', pg_temp.n('SELECT id FROM public.quiz_questions_public'), 1);
SELECT pg_temp.expect('enrolled: base question table (answers) hidden', pg_temp.n('SELECT correct_answer FROM public.quiz_questions'), 0);
SELECT pg_temp.expect('view exposes no answer or explanation column',
  (SELECT count(*)::integer FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'quiz_questions_public'
     AND column_name IN ('correct_answer', 'correct_answers', 'accepted_answers', 'explanation')), 0);
SELECT pg_temp.expect('enrolled: grading works and scores 100',
  (public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1]'::jsonb) ->> 'percent')::integer, 100);
SELECT pg_temp.expect('enrolled: attempt recorded', pg_temp.n('SELECT id FROM public.quiz_attempts'), 1);
RESET ROLE;

-- ---- Admin ----------------------------------------------------------------
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}', true);
SELECT pg_temp.expect('admin: all lessons incl. drafts', pg_temp.n('SELECT id FROM public.lessons'), 3);
SELECT pg_temp.expect('admin: all resources', pg_temp.n('SELECT id FROM public.lesson_resources'), 2);
SELECT pg_temp.expect('admin: all quizzes', pg_temp.n('SELECT id FROM public.quizzes'), 2);
SELECT pg_temp.expect('admin: questions with answers', pg_temp.n('SELECT correct_answer FROM public.quiz_questions'), 2);
SELECT pg_temp.expect('admin: question view', pg_temp.n('SELECT id FROM public.quiz_questions_public'), 2);
RESET ROLE;

ROLLBACK;
\echo ALL LEARNING ACCESS TESTS PASSED
