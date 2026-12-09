-- ============================================================================
-- STAGED MIGRATION — NOT APPLIED. DO NOT RUN WITHOUT EXPLICIT OWNER APPROVAL.
-- File: supabase/migrations_staged/004_lectures_signed_in_only.sql
--
-- Rule enforced: standalone lectures (public.faculty_lectures) are readable
-- only by signed-in users. Visitors (the anon role) get nothing.
--   * Signed-in users read published lectures.
--   * Administrators keep their existing read-all / insert / update / delete
--     policies, which this file does not touch.
--
-- This file is independent of the other staged files and changes no other
-- table, function, grant or policy.
-- ============================================================================

BEGIN;

-- Step 1: remove the policy that let visitors read published lectures.
DROP POLICY IF EXISTS "Anyone reads published lectures" ON public.faculty_lectures;

-- Step 2: signed-in users may read published lectures.
DROP POLICY IF EXISTS "Signed-in users read published lectures" ON public.faculty_lectures;
CREATE POLICY "Signed-in users read published lectures"
  ON public.faculty_lectures
  FOR SELECT
  TO authenticated
  USING (published = true);

-- Step 3: visitors lose table access entirely.
REVOKE SELECT ON public.faculty_lectures FROM anon;

-- Unchanged on purpose (created in 20261029140000_faculty_and_lectures_admin.sql):
--   "Admins read all lectures", "Admins insert lectures",
--   "Admins update lectures", "Admins delete lectures",
--   the authenticated and service_role grants, and row-level security itself.

COMMIT;
