-- ============================================================================
-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN WITHOUT EXPLICIT OWNER APPROVAL.
-- File: supabase/migrations_staged/005_admin_people_overview.sql
--
-- Purpose: give administrators a read-only overview of registered accounts,
-- last sign-in, application status and course enrolments as distinct facts.
--
-- Security:
--   * Reads auth.users only inside this SECURITY DEFINER function.
--   * Re-checks the caller's admin role and returns only displayed fields.
--   * Does not create tables, alter policies or expose auth secrets.
--   * Execution is revoked from PUBLIC and anon; authenticated callers still
--     pass the in-function administrator check.
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.admin_people_overview()
RETURNS TABLE (
  user_id uuid,
  full_name text,
  email text,
  student_id text,
  registered_at timestamptz,
  last_sign_in_at timestamptz,
  application_count integer,
  latest_application_status text,
  latest_application_program text,
  latest_application_at timestamptz,
  enrollment_count integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'admin only' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    p.user_id,
    p.full_name,
    p.email,
    p.student_id,
    p.created_at,
    u.last_sign_in_at,
    COALESCE(a.application_count, 0)::integer,
    a.status,
    a.program_name,
    a.created_at,
    COALESCE(e.enrollment_count, 0)::integer
  FROM public.profiles p
  LEFT JOIN auth.users u ON u.id = p.user_id
  LEFT JOIN LATERAL (
    SELECT count(*) OVER () AS application_count, ap.status, ap.program_name, ap.created_at
    FROM public.applications ap
    WHERE ap.user_id = p.user_id
    ORDER BY ap.created_at DESC
    LIMIT 1
  ) a ON true
  LEFT JOIN (
    SELECT en.user_id, count(*) AS enrollment_count
    FROM public.enrollments en
    GROUP BY en.user_id
  ) e ON e.user_id = p.user_id
  ORDER BY p.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_people_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_people_overview() TO authenticated;

COMMIT;
