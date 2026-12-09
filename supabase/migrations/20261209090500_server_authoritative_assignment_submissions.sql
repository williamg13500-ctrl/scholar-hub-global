-- Production migration: apply after 20261209090400_active_enrollment_coursework_rls.sql.
-- Final submission and grading state transitions must not be client-controlled.
-- Students can save drafts; active students submit through submit_assignment();
-- administrators grade through grade_submission().

CREATE OR REPLACE FUNCTION public.guard_submission_workflow()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF (
      NEW.status <> 'draft'
      OR NEW.grade IS NOT NULL
      OR NEW.feedback IS NOT NULL
      OR NEW.graded_at IS NOT NULL
      OR NEW.submitted_at IS NOT NULL
    ) AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role') THEN
      RAISE EXCEPTION 'Use the secure submission RPC for final submission and grading';
    END IF;
  ELSIF (
    NEW.status IS DISTINCT FROM OLD.status
    OR NEW.grade IS DISTINCT FROM OLD.grade
    OR NEW.feedback IS DISTINCT FROM OLD.feedback
    OR NEW.graded_at IS DISTINCT FROM OLD.graded_at
    OR NEW.submitted_at IS DISTINCT FROM OLD.submitted_at
  ) AND current_user NOT IN ('postgres', 'supabase_admin', 'service_role') THEN
    RAISE EXCEPTION 'Use the secure submission RPC for final submission and grading';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS submissions_workflow_guard ON public.submissions;
CREATE TRIGGER submissions_workflow_guard
  BEFORE INSERT OR UPDATE ON public.submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_submission_workflow();

CREATE OR REPLACE FUNCTION public.submit_assignment(_assignment_id uuid)
RETURNS public.submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _course_id uuid;
  _published boolean;
  _submission public.submissions%ROWTYPE;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT a.course_id, a.published
  INTO _course_id, _published
  FROM public.assignments a
  WHERE a.id = _assignment_id;

  IF NOT FOUND OR NOT _published THEN
    RAISE EXCEPTION 'Assignment not available';
  END IF;
  IF NOT public.is_enrolled_in_course(_course_id) THEN
    RAISE EXCEPTION 'Administrator approval is required before submitting coursework';
  END IF;

  SELECT s.*
  INTO _submission
  FROM public.submissions s
  WHERE s.assignment_id = _assignment_id
    AND s.user_id = _uid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Save a draft before submitting';
  END IF;
  IF _submission.status <> 'draft' THEN
    RAISE EXCEPTION 'Submission already finalized';
  END IF;

  UPDATE public.submissions
  SET status = 'submitted',
      submitted_at = now(),
      updated_at = now(),
      grade = NULL,
      feedback = NULL,
      graded_at = NULL
  WHERE id = _submission.id
  RETURNING * INTO _submission;

  RETURN _submission;
END;
$function$;

CREATE OR REPLACE FUNCTION public.grade_submission(
  _submission_id uuid,
  _grade numeric,
  _feedback text DEFAULT NULL
)
RETURNS public.submissions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _max_points integer;
  _submission public.submissions%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator access required to grade submissions';
  END IF;
  IF _grade IS NULL THEN
    RAISE EXCEPTION 'A grade is required';
  END IF;

  SELECT a.max_points
  INTO _max_points
  FROM public.submissions s
  JOIN public.assignments a ON a.id = s.assignment_id
  WHERE s.id = _submission_id
  FOR UPDATE OF s;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Submission not found';
  END IF;
  IF _grade < 0 OR _grade > _max_points THEN
    RAISE EXCEPTION 'Grade must be between 0 and %', _max_points;
  END IF;

  SELECT * INTO _submission
  FROM public.submissions
  WHERE id = _submission_id;

  IF _submission.status <> 'submitted' THEN
    RAISE EXCEPTION 'Only submitted work can be graded';
  END IF;

  UPDATE public.submissions
  SET grade = _grade,
      feedback = NULLIF(_feedback, ''),
      status = 'graded',
      graded_at = now(),
      updated_at = now()
  WHERE id = _submission_id
  RETURNING * INTO _submission;

  RETURN _submission;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_assignment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_assignment(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.grade_submission(uuid, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.grade_submission(uuid, numeric, text) TO authenticated, service_role;
