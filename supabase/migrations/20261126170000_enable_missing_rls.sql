-- Scholars University security hardening.
-- This migration mirrors the already-enabled live RLS baseline and adds only
-- the missing protections confirmed by live catalog inspection.
-- It does not modify quiz_questions_public, its grants, or prompt-read policy.

-- These tables are already RLS-enabled in the live database. In repository
-- replay, these statements reproduce that state and are harmless when repeated.
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

-- Profile identity and academic-status columns are server/admin controlled.
-- SECURITY INVOKER is intentional: current_user remains 'postgres' only when
-- invoked through the existing postgres-owned SECURITY DEFINER RPC/trigger
-- paths (handle_new_user, review_application), not for ordinary PostgREST users.
CREATE OR REPLACE FUNCTION public.guard_profile_sensitive_columns_20261126170000()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF current_user = 'postgres'
     OR auth.role() = 'service_role'
     OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- A user-created profile can contain editable presentation fields only.
    -- Identity, email and academic standing are derived from the auth context
    -- or assigned by trusted server-side workflows.
    NEW.id := pg_catalog.gen_random_uuid();
    NEW.user_id := auth.uid();
    NEW.created_at := pg_catalog.now();
    NEW.email := auth.jwt() ->> 'email';
    NEW.account_type := 'student'::public.account_type;
    NEW.program_status := NULL;
    NEW.program_slug := NULL;
    NEW.student_id := NULL;
  ELSE
    NEW.id := OLD.id;
    NEW.user_id := OLD.user_id;
    NEW.created_at := OLD.created_at;
    NEW.email := OLD.email;
    NEW.account_type := OLD.account_type;
    NEW.program_status := OLD.program_status;
    NEW.program_slug := OLD.program_slug;
    -- student_id remains protected by the existing guard_profile_student_id trigger.
  END IF;

  RETURN NEW;
END;
$function$;

DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_trigger
    WHERE tgrelid = 'public.profiles'::regclass
      AND tgname = 'zz_guard_profile_sensitive_columns_20261126170000'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER zz_guard_profile_sensitive_columns_20261126170000
    BEFORE INSERT OR UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_profile_sensitive_columns_20261126170000();
  END IF;
END;
$migration$;

-- Students may update only last_lesson_id. The existing
-- guard_enrollment_progress trigger runs first alphabetically; this guard
-- runs afterwards and explicitly permits the trusted app.progress_recalc path.
CREATE OR REPLACE FUNCTION public.guard_student_enrollment_fields_20261126170000()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  IF current_user = 'postgres'
     OR auth.role() = 'service_role'
     OR current_setting('app.progress_recalc', true) = 'on'
     OR (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'admin'::public.app_role)) THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.id := pg_catalog.gen_random_uuid();
    NEW.user_id := auth.uid();
    NEW.enrolled_at := pg_catalog.now();
    NEW.progress := 0;
    NEW.completed_at := NULL;
    NEW.last_lesson_id := NULL;
  ELSE
    NEW.id := OLD.id;
    NEW.user_id := OLD.user_id;
    NEW.course_id := OLD.course_id;
    NEW.enrolled_at := OLD.enrolled_at;
    NEW.progress := OLD.progress;
    NEW.completed_at := OLD.completed_at;
    -- last_lesson_id is the sole student-editable enrollment field.
  END IF;

  RETURN NEW;
END;
$function$;

DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_trigger
    WHERE tgrelid = 'public.enrollments'::regclass
      AND tgname = 'zz_guard_student_enrollment_fields_20261126170000'
      AND NOT tgisinternal
  ) THEN
    CREATE TRIGGER zz_guard_student_enrollment_fields_20261126170000
    BEFORE INSERT OR UPDATE ON public.enrollments
    FOR EACH ROW
    EXECUTE FUNCTION public.guard_student_enrollment_fields_20261126170000();
  END IF;
END;
$migration$;

-- The existing permissive self-enrollment policy checks ownership only.
-- A restrictive policy adds the published-course requirement without
-- replacing or dropping any pre-existing catalogue or enrollment policy.
DO $migration$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'enrollments'
      AND policyname = 'Require published course for self-enrollment'
  ) THEN
    CREATE POLICY "Require published course for self-enrollment"
      ON public.enrollments
      AS RESTRICTIVE
      FOR INSERT
      TO public
      WITH CHECK (
        public.has_role(auth.uid(), 'admin'::public.app_role)
        OR (
          auth.uid() = user_id
          AND EXISTS (
            SELECT 1
            FROM public.courses AS c
            WHERE c.id = enrollments.course_id
              AND c.published = true
          )
        )
      );
  END IF;
END;
$migration$;

-- Quiz attempts must be created by grade_quiz(), the SECURITY DEFINER RPC.
-- Remove only the known direct-self-insert policy and the corresponding
-- authenticated INSERT grant. UPDATE/DELETE were not granted to authenticated
-- in the inspected live ACL, so they are deliberately left untouched.
DROP POLICY IF EXISTS "Users insert own quiz attempts" ON public.quiz_attempts;
REVOKE INSERT ON TABLE public.quiz_attempts FROM authenticated;

-- Defense in depth only: no anon write policies exist on these four tables.
-- Preserve SELECT and the existing MAINTAIN privilege; do not touch any
-- authenticated/service_role grants or quiz_questions_public.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.application_events, public.applications,
            public.faculty_lectures, public.faculty_members
  FROM anon;
