-- STAGED DEVELOPMENT MIGRATION — NOT APPLIED TO ANY DATABASE.
-- WP1: Enrollment requires administrator approval before learning access.
-- Apply only after the frontend and all access checks are updated and tested.
--
-- Existing enrollment rows are intentionally backfilled to 'pending'. Review
-- and approve legitimate existing students explicitly; do not bulk-activate
-- records without verifying their eligibility.

ALTER TABLE public.enrollments
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS requested_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS decision_note text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.enrollments'::regclass
      AND conname = 'enrollments_status_check'
  ) THEN
    ALTER TABLE public.enrollments
      ADD CONSTRAINT enrollments_status_check
      CHECK (status IN ('pending', 'active', 'rejected', 'suspended', 'withdrawn', 'completed'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS enrollments_active_user_course_idx
  ON public.enrollments (user_id, course_id)
  WHERE status = 'active';

-- Remove self-service policies that let students grant themselves access,
-- edit their own approval state, or delete the audit trail.
DROP POLICY IF EXISTS "Users can enroll themselves" ON public.enrollments;
DROP POLICY IF EXISTS "Enrollment only in published courses" ON public.enrollments;
DROP POLICY IF EXISTS "Users can update own enrollments" ON public.enrollments;
DROP POLICY IF EXISTS "Users can delete own enrollments" ON public.enrollments;
DROP POLICY IF EXISTS "Users can view own enrollments" ON public.enrollments;
DROP POLICY IF EXISTS "Students request enrollment pending" ON public.enrollments;
DROP POLICY IF EXISTS "Students view own enrollment requests" ON public.enrollments;
DROP POLICY IF EXISTS "Admins manage enrollment requests" ON public.enrollments;

CREATE POLICY "Students view own enrollment requests"
  ON public.enrollments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Students request enrollment pending"
  ON public.enrollments
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'pending'
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
    AND decision_note IS NULL
    AND EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = enrollments.course_id AND c.published = true
    )
  );

CREATE POLICY "Admins manage enrollment requests"
  ON public.enrollments
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- All learning-content RLS policies using this helper now require approval.
-- This function is intentionally the single source of truth for course access.
CREATE OR REPLACE FUNCTION public.is_enrolled_in_course(_course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.enrollments e
    WHERE e.user_id = auth.uid()
      AND e.course_id = _course_id
      AND e.status = 'active'
  )
$function$;

REVOKE ALL ON FUNCTION public.is_enrolled_in_course(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_enrolled_in_course(uuid) TO authenticated, service_role;

-- Progress recalculation accepts an arbitrary user/course pair and is an internal
-- helper for the SECURITY DEFINER certificate issuer, not a client RPC.
REVOKE ALL ON FUNCTION public.recalc_course_progress(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.recalc_course_progress(uuid, uuid) TO service_role;

-- Record the reviewing administrator whenever an approval state changes.
CREATE OR REPLACE FUNCTION public.set_enrollment_review_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> 'pending' THEN
      RAISE EXCEPTION 'New enrollment requests must begin as pending';
    END IF;
    NEW.requested_at := now();
    NEW.reviewed_by := NULL;
    NEW.reviewed_at := NULL;
    NEW.decision_note := NULL;
  ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
    NEW.reviewed_by := auth.uid();
    NEW.reviewed_at := now();
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS enrollment_review_audit ON public.enrollments;
CREATE TRIGGER enrollment_review_audit
  BEFORE INSERT OR UPDATE OF status ON public.enrollments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_enrollment_review_audit();

-- Note: course_teaching_summary() and frontend public-catalogue queries must
-- also be updated separately to avoid exposing lesson-level metadata.
-- Note: staged 002_server_authoritative_quizzes.sql must call
-- is_enrolled_in_course(_course) rather than checking enrollment existence.
