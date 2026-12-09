-- Approval lifecycle and standalone lecture access matrix.
-- Run only through scripts/staging/run-local-rls-tests.sh on a throwaway database.
\set ON_ERROR_STOP on
BEGIN;

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-0000-0000-0000000000e1'),
  ('00000000-0000-0000-0000-0000000000e2'),
  ('00000000-0000-0000-0000-0000000000e3'),
  ('00000000-0000-0000-0000-0000000000e4'),
  ('00000000-0000-0000-0000-0000000000e5'),
  ('00000000-0000-0000-0000-0000000000e6'),
  ('00000000-0000-0000-0000-0000000000e7');

INSERT INTO public.courses (id, title, published) VALUES
  ('00000000-0000-0000-0000-0000000000c1', 'Approval course A', true),
  ('00000000-0000-0000-0000-0000000000c2', 'Approval course B', true);
INSERT INTO public.modules (id, course_id, title) VALUES
  ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000c1', 'Module A'),
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000c2', 'Module B');
INSERT INTO public.lessons (id, course_id, module_id, title, content, is_published) VALUES
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'Lesson A', 'PRIVATE A', true),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000a2', 'Lesson B', 'PRIVATE B', true);
INSERT INTO public.faculty_lectures (id, title, course_id, published) VALUES
  ('00000000-0000-0000-0000-0000000000f1', 'Lecture A', '00000000-0000-0000-0000-0000000000c1', true),
  ('00000000-0000-0000-0000-0000000000f2', 'Lecture B', '00000000-0000-0000-0000-0000000000c2', true),
  ('00000000-0000-0000-0000-0000000000f3', 'Unassigned lecture', NULL, false);
INSERT INTO public.quizzes (id, lesson_id, title) VALUES
  ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-000000000011', 'Quiz A'),
  ('00000000-0000-0000-0000-0000000000d2', '00000000-0000-0000-0000-000000000021', 'Quiz B');
INSERT INTO public.quiz_questions (lesson_id, quiz_id, question, options, correct_answer, explanation) VALUES
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-0000000000d1', 'Question A?', '["no","yes"]', 1, 'A explanation'),
  ('00000000-0000-0000-0000-000000000021', '00000000-0000-0000-0000-0000000000d2', 'Question B?', '["no","yes"]', 1, 'B explanation');
INSERT INTO public.assignments (id, course_id, title, published) VALUES
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c1', 'Assignment A', true),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000c2', 'Assignment B', true);
INSERT INTO public.submissions (user_id, assignment_id, status) VALUES
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000b1', 'draft'),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000b1', 'draft');
INSERT INTO public.lesson_progress (user_id, lesson_id) VALUES
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-000000000011'),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-000000000011');
INSERT INTO public.enrollments (user_id, course_id, status) VALUES
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000c1', 'pending'),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000c1', 'pending'),
  ('00000000-0000-0000-0000-0000000000e3', '00000000-0000-0000-0000-0000000000c2', 'pending'),
  ('00000000-0000-0000-0000-0000000000e5', '00000000-0000-0000-0000-0000000000c1', 'pending'),
  ('00000000-0000-0000-0000-0000000000e6', '00000000-0000-0000-0000-0000000000c1', 'pending'),
  ('00000000-0000-0000-0000-0000000000e7', '00000000-0000-0000-0000-0000000000c1', 'pending');
INSERT INTO public.user_roles (user_id, role)
VALUES ('00000000-0000-0000-0000-0000000000e4', 'admin');

-- Seed lifecycle states through the same administrator review path used in production.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e4","role":"authenticated"}', true);
UPDATE public.enrollments
SET status = CASE user_id
  WHEN '00000000-0000-0000-0000-0000000000e2' THEN 'active'
  WHEN '00000000-0000-0000-0000-0000000000e3' THEN 'suspended'
  WHEN '00000000-0000-0000-0000-0000000000e5' THEN 'rejected'
  WHEN '00000000-0000-0000-0000-0000000000e6' THEN 'withdrawn'
  WHEN '00000000-0000-0000-0000-0000000000e7' THEN 'completed'
  ELSE status
END
WHERE user_id IN (
  '00000000-0000-0000-0000-0000000000e2',
  '00000000-0000-0000-0000-0000000000e3',
  '00000000-0000-0000-0000-0000000000e5',
  '00000000-0000-0000-0000-0000000000e6',
  '00000000-0000-0000-0000-0000000000e7'
);
RESET ROLE;

CREATE FUNCTION pg_temp.n(_sql text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE _n integer;
BEGIN
  EXECUTE format('SELECT count(*) FROM (%s) t', _sql) INTO _n;
  RETURN _n;
EXCEPTION WHEN insufficient_privilege THEN
  RETURN -1;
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

-- Internal progress recalculation must never be exposed as a client RPC.
DO $$
BEGIN
  IF has_function_privilege('anon', 'public.recalc_course_progress(uuid, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FAIL anon can execute internal progress recalculation';
  END IF;
  IF has_function_privilege('authenticated', 'public.recalc_course_progress(uuid, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FAIL authenticated users can execute internal progress recalculation';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.recalc_course_progress(uuid, uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'FAIL service_role cannot execute internal progress recalculation';
  END IF;
  RAISE NOTICE 'ok   progress recalculation is service-role only';
END $$;

-- Anonymous visitors cannot read standalone lectures or lesson bodies.
SET LOCAL ROLE anon;
SELECT set_config('request.jwt.claims', '', true);
SELECT pg_temp.expect('anon: lecture table denied', pg_temp.n('SELECT id FROM public.faculty_lectures'), -1);
SELECT pg_temp.expect('anon: lessons denied', pg_temp.n('SELECT id FROM public.lessons'), -1);
RESET ROLE;

-- Pending, rejected, suspended, withdrawn and completed are all locked.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}', true);
SELECT pg_temp.expect('pending: no lesson content', pg_temp.n('SELECT id FROM public.lessons'), 0);
SELECT pg_temp.expect('pending: no standalone lecture', pg_temp.n('SELECT id FROM public.faculty_lectures'), 0);
SELECT pg_temp.expect('pending: no assignments', pg_temp.n('SELECT id FROM public.assignments'), 0);
SELECT pg_temp.expect('pending: no quiz questions', pg_temp.n('SELECT id FROM public.quiz_questions_public'), 0);
SELECT pg_temp.expect('pending: no lesson progress', pg_temp.n('SELECT id FROM public.lesson_progress'), 0);
DO $$
DECLARE _changed integer;
BEGIN
  UPDATE public.enrollments SET status = 'active'
  WHERE user_id = auth.uid() AND course_id = '00000000-0000-0000-0000-0000000000c1';
  GET DIAGNOSTICS _changed = ROW_COUNT;
  IF _changed <> 0 THEN RAISE EXCEPTION 'FAIL pending student self-activated'; END IF;
END $$;
DO $$
BEGIN
  INSERT INTO public.enrollments (user_id, course_id, status)
  VALUES (auth.uid(), '00000000-0000-0000-0000-0000000000c2', 'active');
  RAISE EXCEPTION 'FAIL student inserted an active enrollment';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'New enrollment requests must begin as pending' THEN RAISE; END IF;
  RAISE NOTICE 'ok   student cannot insert active enrollment';
END $$;
DO $$
BEGIN
  PERFORM public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1]'::jsonb);
  RAISE EXCEPTION 'FAIL pending student graded a quiz';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Administrator approval is required before taking this quiz' THEN RAISE; END IF;
  RAISE NOTICE 'ok   pending student cannot grade quiz';
END $$;
DO $$
BEGIN
  INSERT INTO public.submissions (user_id, assignment_id, status)
  VALUES (auth.uid(), '00000000-0000-0000-0000-0000000000b1', 'draft');
  RAISE EXCEPTION 'FAIL pending student submitted coursework';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'ok   pending student cannot submit coursework';
END $$;
DO $$
BEGIN
  INSERT INTO public.lesson_progress (user_id, lesson_id)
  VALUES (auth.uid(), '00000000-0000-0000-0000-000000000011');
  RAISE EXCEPTION 'FAIL pending student created lesson progress';
EXCEPTION WHEN insufficient_privilege THEN
  RAISE NOTICE 'ok   pending student cannot create lesson progress';
END $$;
DO $$
BEGIN
  PERFORM public.submit_assignment('00000000-0000-0000-0000-0000000000b1');
  RAISE EXCEPTION 'FAIL pending student submitted an assignment';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Administrator approval is required before submitting coursework' THEN RAISE; END IF;
  RAISE NOTICE 'ok   pending student cannot submit assignment';
END $$;
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e5","role":"authenticated"}', true);
SELECT pg_temp.expect('rejected: no lecture', pg_temp.n('SELECT id FROM public.faculty_lectures'), 0);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e3","role":"authenticated"}', true);
SELECT pg_temp.expect('suspended: no lecture', pg_temp.n('SELECT id FROM public.faculty_lectures'), 0);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e6","role":"authenticated"}', true);
SELECT pg_temp.expect('withdrawn: no lecture', pg_temp.n('SELECT id FROM public.faculty_lectures'), 0);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e7","role":"authenticated"}', true);
SELECT pg_temp.expect('completed: no lecture', pg_temp.n('SELECT id FROM public.faculty_lectures'), 0);
RESET ROLE;

-- Active students see only the lecture and lesson for their own course.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e2","role":"authenticated"}', true);
SELECT pg_temp.expect('active: own lecture only', pg_temp.n('SELECT id FROM public.faculty_lectures'), 1);
SELECT pg_temp.expect('active: own lesson only', pg_temp.n('SELECT id FROM public.lessons'), 1);
SELECT pg_temp.expect('active: own assignments only', pg_temp.n('SELECT id FROM public.assignments'), 1);
SELECT pg_temp.expect('active: own quiz question view', pg_temp.n('SELECT id FROM public.quiz_questions_public'), 1);
SELECT pg_temp.expect('active: base answer table hidden', pg_temp.n('SELECT correct_answer FROM public.quiz_questions'), 0);
SELECT pg_temp.expect_error(
  'quiz answer index is range-checked',
  $$SELECT public.grade_quiz('00000000-0000-0000-0000-000000000011', '[2]'::jsonb)$$,
  'Answer index out of range at position 0'
);
SELECT pg_temp.expect_error(
  'quiz answer count is validated',
  $$SELECT public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1,0]'::jsonb)$$,
  'Answer count does not match the configured quiz'
);
SELECT pg_temp.expect_quiz_result(
  'failed quiz attempt hides answer key',
  public.grade_quiz('00000000-0000-0000-0000-000000000011', '[0]'::jsonb),
  false, false, NULL, 2
);
SELECT pg_temp.expect_quiz_result(
  'passing quiz attempt reveals answer key',
  public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1]'::jsonb),
  true, true, 1, 1
);
SELECT pg_temp.expect_quiz_result(
  'final allowed attempt reveals answer key',
  public.grade_quiz('00000000-0000-0000-0000-000000000011', '[0]'::jsonb),
  false, true, 1, 0
);
SELECT pg_temp.expect_error(
  'rolling quiz attempt cap is enforced',
  $$SELECT public.grade_quiz('00000000-0000-0000-0000-000000000011', '[1]'::jsonb)$$,
  'Attempt limit reached. Try again later.'
);
DO $$
BEGIN
  INSERT INTO public.submissions (user_id, assignment_id, status, submitted_at)
  VALUES (auth.uid(), '00000000-0000-0000-0000-0000000000b1', 'submitted', now());
  RAISE EXCEPTION 'FAIL student directly inserted a submitted record';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Use the secure submission RPC for final submission and grading' THEN RAISE; END IF;
  RAISE NOTICE 'ok   student cannot insert a finalized submission directly';
END $$;
INSERT INTO public.lesson_progress (user_id, lesson_id)
VALUES (auth.uid(), '00000000-0000-0000-0000-000000000011');
DO $$
DECLARE _submission public.submissions%ROWTYPE;
BEGIN
  _submission := public.submit_assignment('00000000-0000-0000-0000-0000000000b1');
  IF _submission.status <> 'submitted' OR _submission.submitted_at IS NULL THEN
    RAISE EXCEPTION 'FAIL secure submit RPC did not finalize the draft';
  END IF;
END $$;
DO $$
DECLARE _changed integer;
BEGIN
  UPDATE public.submissions
  SET status = 'graded', grade = 100
  WHERE user_id = auth.uid()
    AND assignment_id = '00000000-0000-0000-0000-0000000000b1';
  GET DIAGNOSTICS _changed = ROW_COUNT;
  IF _changed <> 0 THEN RAISE EXCEPTION 'FAIL student directly graded a submission'; END IF;
  RAISE NOTICE 'ok   student cannot directly finalize or grade a submission';
END $$;
DO $$
BEGIN
  PERFORM public.grade_submission(
    (SELECT id FROM public.submissions WHERE user_id = auth.uid() AND assignment_id = '00000000-0000-0000-0000-0000000000b1'),
    80,
    'Student cannot self-grade'
  );
  RAISE EXCEPTION 'FAIL student invoked admin grading RPC';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Administrator access required to grade submissions' THEN RAISE; END IF;
  RAISE NOTICE 'ok   only administrators can grade submissions';
END $$;
SELECT pg_temp.expect('active: cannot read unassigned lecture', pg_temp.n($$SELECT id FROM public.faculty_lectures WHERE course_id IS NULL$$), 0);
RESET ROLE;

-- Admin can review every row and approve the pending request with audit attribution.
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e4","role":"authenticated"}', true);
SELECT pg_temp.expect('admin: all lectures including unassigned drafts', pg_temp.n('SELECT id FROM public.faculty_lectures'), 3);
DO $$
BEGIN
  UPDATE public.faculty_lectures
  SET published = true
  WHERE id = '00000000-0000-0000-0000-0000000000f3';
  RAISE EXCEPTION 'FAIL published lecture without course was allowed';
EXCEPTION WHEN check_violation THEN
  RAISE NOTICE 'ok   cannot publish lecture without course assignment';
END $$;
UPDATE public.enrollments
SET status = 'active', decision_note = 'Approved after eligibility review'
WHERE user_id = '00000000-0000-0000-0000-0000000000e1'
  AND course_id = '00000000-0000-0000-0000-0000000000c1';
DO $$
BEGIN
  UPDATE public.submissions
  SET grade = 100, status = 'graded', graded_at = now()
  WHERE user_id = '00000000-0000-0000-0000-0000000000e2'
    AND assignment_id = '00000000-0000-0000-0000-0000000000b1';
  RAISE EXCEPTION 'FAIL admin direct grading bypassed RPC';
EXCEPTION WHEN raise_exception THEN
  IF SQLERRM <> 'Use the secure submission RPC for final submission and grading' THEN RAISE; END IF;
  RAISE NOTICE 'ok   administrator grading transitions require the RPC';
END $$;
DO $$
DECLARE _graded public.submissions%ROWTYPE;
BEGIN
  _graded := public.grade_submission(
    (SELECT id FROM public.submissions
     WHERE user_id = '00000000-0000-0000-0000-0000000000e2'
       AND assignment_id = '00000000-0000-0000-0000-0000000000b1'),
    85,
    'Good work'
  );
  IF _graded.status <> 'graded' OR _graded.grade <> 85 OR _graded.feedback <> 'Good work' THEN
    RAISE EXCEPTION 'FAIL administrator grading RPC did not record the grade';
  END IF;
END $$;
RESET ROLE;

SELECT pg_temp.expect('approval: reviewer audit recorded',
  (SELECT count(*)::integer FROM public.enrollments
   WHERE user_id = '00000000-0000-0000-0000-0000000000e1'
     AND status = 'active'
     AND reviewed_by = '00000000-0000-0000-0000-0000000000e4'
     AND reviewed_at IS NOT NULL
     AND decision_note = 'Approved after eligibility review'), 1);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000e1","role":"authenticated"}', true);
SELECT pg_temp.expect('approved: lecture becomes visible', pg_temp.n('SELECT id FROM public.faculty_lectures'), 1);
SELECT pg_temp.expect('approved: lesson becomes visible', pg_temp.n('SELECT id FROM public.lessons'), 1);
RESET ROLE;

ROLLBACK;
\echo ALL ENROLLMENT APPROVAL ACCESS TESTS PASSED
