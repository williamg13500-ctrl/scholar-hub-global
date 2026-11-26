-- MANUAL ROLLBACK ONLY.
-- NEVER RUN THIS FILE AUTOMATICALLY OR AS PART OF A MIGRATION.
-- It restores only the policies and grants changed by
-- 20261126170000_enable_missing_rls.sql and removes only that migration's
-- uniquely named triggers/functions.
--
-- RLS is intentionally NOT disabled here. The inspected live database had
-- RLS enabled on these tables before this migration; ENABLE ROW LEVEL SECURITY
-- is a no-op there. Disabling it during rollback would remove pre-existing
-- protection. The RLS baseline must remain enabled.

DROP TRIGGER IF EXISTS zz_guard_profile_sensitive_columns_20261126170000
  ON public.profiles;
DROP FUNCTION IF EXISTS public.guard_profile_sensitive_columns_20261126170000();

DROP TRIGGER IF EXISTS zz_guard_student_enrollment_fields_20261126170000
  ON public.enrollments;
DROP FUNCTION IF EXISTS public.guard_student_enrollment_fields_20261126170000();

DROP POLICY IF EXISTS "Require published course for self-enrollment"
  ON public.enrollments;

-- Restore the exact direct-insert policy that existed before the hardening
-- migration. This intentionally restores the vulnerable behavior and should
-- be used only when deliberately rolling back the hardening change.
DO $rollback$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'quiz_attempts'
      AND policyname = 'Users insert own quiz attempts'
  ) THEN
    CREATE POLICY "Users insert own quiz attempts"
      ON public.quiz_attempts
      FOR INSERT
      TO public
      WITH CHECK (auth.uid() = user_id);
  END IF;
END;
$rollback$;

GRANT INSERT ON TABLE public.quiz_attempts TO authenticated;

-- Restore the six anonymous privileges removed by the hardening migration.
-- SELECT and MAINTAIN were not changed and are not mentioned here.
GRANT INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.application_events, public.applications,
            public.faculty_lectures, public.faculty_members
  TO anon;
