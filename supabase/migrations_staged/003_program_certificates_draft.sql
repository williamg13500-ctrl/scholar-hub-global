-- ============================================================================
-- STAGED DRAFT MIGRATION — DO NOT APPLY WITHOUT EXPLICIT OWNER APPROVAL
-- File: supabase/migrations_staged/003_program_certificates_draft.sql
--
-- Goal:
--   Extend the existing public.certificates table in place (single-table
--   design) so every existing course certificate stays valid and verifiable,
--   new per-course certificate issuance is stopped, and new certificates are
--   issued only for program completion (fail-closed until academic rules for
--   AI Foundations are approved).
--
-- Notes on live schema compatibility:
--   - Keeps existing public.certificates.certificate_number (no verification_code).
--   - Keeps public.certificates.user_id as plain uuid (no FK to auth.users).
--   - Uses program_slug (no public.programs table exists yet; valid program
--     slugs currently live in frontend catalog code, e.g. 'ai-foundations').
--   - Making course_id nullable (DROP NOT NULL) and replacing verify_certificate
--     return columns require owner approval before applying to live DB.
-- ============================================================================

-- ============================================================================
-- STEP 1: Create certificate enums (idempotent)
-- ============================================================================
DO $$
BEGIN
  CREATE TYPE public.certificate_type AS ENUM ('course', 'program');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.certificate_status AS ENUM ('active', 'revoked');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================================
-- STEP 2: Extend public.certificates in place (additive columns first)
-- ============================================================================
ALTER TABLE public.certificates
  ADD COLUMN IF NOT EXISTS type public.certificate_type NOT NULL DEFAULT 'course',
  ADD COLUMN IF NOT EXISTS program_slug text,
  ADD COLUMN IF NOT EXISTS recipient_name text,
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS completed_at date,
  ADD COLUMN IF NOT EXISTS status public.certificate_status NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS revoked_at timestamptz,
  ADD COLUMN IF NOT EXISTS revoked_reason text;

-- Allow course_id to be NULL for program certificates.
-- NOTE: DROP NOT NULL is classified as a backward-incompatible change in
-- Lovable Cloud and will require explicit permission when applied.
ALTER TABLE public.certificates
  ALTER COLUMN course_id DROP NOT NULL;

COMMENT ON COLUMN public.certificates.type IS
  'Distinguishes legacy course-completion certificates (course) from program-completion certificates (program).';
COMMENT ON COLUMN public.certificates.program_slug IS
  'Program slug for program-completion certificates (e.g. ai-foundations). Validated by format constraint and explicit allowlist in issue_program_certificate until a public.programs table exists.';
COMMENT ON COLUMN public.certificates.status IS
  'Certificate lifecycle status: active or revoked. Certificates are never deleted.';

-- Enforce type <-> target reference integrity:
--   course  => course_id IS NOT NULL AND program_slug IS NULL
--   program => program_slug IS NOT NULL AND course_id IS NULL
ALTER TABLE public.certificates
  DROP CONSTRAINT IF EXISTS cert_type_matches_ref;

ALTER TABLE public.certificates
  ADD CONSTRAINT cert_type_matches_ref CHECK (
    (type = 'course'  AND course_id IS NOT NULL AND program_slug IS NULL) OR
    (type = 'program' AND program_slug IS NOT NULL AND course_id IS NULL)
  );

-- Basic slug format guard (since no public.programs table exists yet;
-- authoritative program allowlisting is enforced in issue_program_certificate).
ALTER TABLE public.certificates
  DROP CONSTRAINT IF EXISTS cert_program_slug_format;

ALTER TABLE public.certificates
  ADD CONSTRAINT cert_program_slug_format CHECK (
    program_slug IS NULL OR program_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'
  );

-- One program certificate per user per program_slug.
CREATE UNIQUE INDEX IF NOT EXISTS one_program_cert_per_user
  ON public.certificates (user_id, program_slug)
  WHERE type = 'program';

-- ============================================================================
-- STEP 3: Backfill existing rows without altering certificate_number or dates
-- ============================================================================
-- All existing rows are legacy course certificates (type='course', status='active').
-- Snapshot fields are populated from real live tables:
--   recipient_name <- public.profiles.full_name (fallback: email, then generic label)
--   title          <- public.courses.title
--   completed_at   <- public.enrollments.completed_at::date (fallback: issued_at::date)
UPDATE public.certificates c
SET
  type = 'course',
  status = 'active',
  recipient_name = COALESCE(
    NULLIF(btrim(c.recipient_name), ''),
    NULLIF(btrim(p.full_name), ''),
    NULLIF(btrim(p.email), ''),
    'Scholars University Student'
  ),
  title = COALESCE(
    NULLIF(btrim(c.title), ''),
    co.title,
    'Completed Course'
  ),
  completed_at = COALESCE(
    c.completed_at,
    e.completed_at::date,
    c.issued_at::date
  )
FROM public.courses co
LEFT JOIN public.profiles p ON p.user_id = c.user_id
LEFT JOIN public.enrollments e ON e.user_id = c.user_id AND e.course_id = c.course_id
WHERE c.course_id = co.id
  AND (c.recipient_name IS NULL OR c.title IS NULL OR c.completed_at IS NULL);

-- ============================================================================
-- STEP 4: Tighten snapshot columns to NOT NULL (only after backfill succeeds)
-- ============================================================================
ALTER TABLE public.certificates
  ALTER COLUMN recipient_name SET NOT NULL,
  ALTER COLUMN title SET NOT NULL,
  ALTER COLUMN completed_at SET NOT NULL;

-- ============================================================================
-- STEP 5: Prevent deletion of issued certificates (trigger + no DELETE policy)
-- ============================================================================
-- Note: Live public.certificates currently has NO delete-prevention trigger.
-- This trigger enforces "never delete issued certificates" at the database
-- layer, including against admins and service_role.
CREATE OR REPLACE FUNCTION public.prevent_certificate_delete()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION
    'Issued certificates cannot be deleted. Revoke by setting status = ''revoked'', revoked_at, and revoked_reason.';
END;
$$;

DROP TRIGGER IF EXISTS prevent_certificate_delete ON public.certificates;
CREATE TRIGGER prevent_certificate_delete
  BEFORE DELETE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_certificate_delete();

-- ============================================================================
-- STEP 6: Lock down RLS & table privileges
-- ============================================================================
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Keep certificates closed to anonymous table reads; public verification goes
-- only through public.verify_certificate(code text).
REVOKE ALL ON public.certificates FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.certificates FROM authenticated;
GRANT SELECT ON public.certificates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.certificates TO service_role;

-- Replace existing broad policies so students can ONLY SELECT their own rows
-- and no role (not even admin) has a DELETE policy.
DROP POLICY IF EXISTS "Users can view their own certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admins can manage all certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admins can view all certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admins can insert certificates" ON public.certificates;
DROP POLICY IF EXISTS "Admins can update certificates" ON public.certificates;

CREATE POLICY "Users can view their own certificates"
  ON public.certificates
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all certificates"
  ON public.certificates
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can insert certificates"
  ON public.certificates
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update certificates"
  ON public.certificates
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- ============================================================================
-- STEP 7: Lock down legacy per-course certificate issuance (do not drop)
-- ============================================================================
REVOKE EXECUTE ON FUNCTION public.issue_certificate(uuid) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION public.issue_certificate(uuid) IS
  'RETIRED: Per-course certificate issuance is disabled. Existing course certificates remain valid and verifiable; new certificates are issued only for program completion via issue_program_certificate.';

-- ============================================================================
-- STEP 8: Program certificate issuer (FAIL CLOSED until academic rules approved)
-- ============================================================================
-- Callable only by service_role or an authenticated admin (never by students).
-- Raises an exception by default for every program, including ai-foundations,
-- until the owner approves the exact required courses, lesson/quiz completion
-- criteria, required graded assignments/projects, and minimum passing scores.
CREATE OR REPLACE FUNCTION public.issue_program_certificate(
  _user_id uuid,
  _program_slug text
)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _caller_uid uuid := auth.uid();
  _is_service boolean := (current_setting('request.jwt.claim.role', true) = 'service_role');
  _existing public.certificates;
BEGIN
  -- Authorization: service_role or admin only (never direct student calls).
  IF NOT _is_service THEN
    IF _caller_uid IS NULL OR NOT public.has_role(_caller_uid, 'admin'::public.app_role) THEN
      RAISE EXCEPTION 'Not authorized: only admins or service role may issue program certificates';
    END IF;
  END IF;

  -- Idempotency: return existing program certificate if already issued.
  SELECT * INTO _existing
  FROM public.certificates
  WHERE user_id = _user_id
    AND type = 'program'
    AND program_slug = _program_slug;
  IF _existing.id IS NOT NULL THEN
    RETURN _existing;
  END IF;

  -- Explicit program completion rule dispatch (FAIL CLOSED).
  IF _program_slug = 'ai-foundations' THEN
    -- ========================================================================
    -- PLACEHOLDER — OWNER APPROVAL REQUIRED BEFORE ENABLING AI FOUNDATIONS
    -- Replace this RAISE EXCEPTION only after the owner approves:
    --   1. Exact required course set for ai-foundations (e.g. AI-101, AI-110, AI-201).
    --   2. Course completion threshold (e.g. 100% of published lessons + passing all lesson quizzes).
    --   3. Required graded assignments/projects and minimum passing grade(s).
    --   4. Official title snapshot string (e.g. 'AI Foundations Program').
    --   5. Certificate number format for new program certificates.
    -- ========================================================================
    RAISE EXCEPTION
      'Program completion rules for ai-foundations are not yet approved; certificate issuance is fail-closed.';
  ELSE
    RAISE EXCEPTION
      'No completion rules configured for program "%"; certificate issuance is fail-closed.',
      COALESCE(_program_slug, '<null>');
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.issue_program_certificate(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.issue_program_certificate(uuid, text) TO authenticated, service_role;

COMMENT ON FUNCTION public.issue_program_certificate(uuid, text) IS
  'Fail-closed program certificate issuer. Callable only by service_role or admins (enforced inside function). Raises an exception until program completion rules are explicitly approved and configured.';

-- ============================================================================
-- STEP 9: Public certificate verification RPC (safe fields only, includes revoked)
-- ============================================================================
-- NOTE: Live public.verify_certificate(_certificate_number text) currently
-- returns (certificate_number, student_name, course_title, issued_at).
-- PostgreSQL requires DROP FUNCTION before changing RETURNS TABLE columns or
-- parameter names; this is a signature change that must be coordinated with
-- any frontend verification page when applied.
DROP FUNCTION IF EXISTS public.verify_certificate(text);

CREATE FUNCTION public.verify_certificate(code text)
RETURNS TABLE (
  recipient_name text,
  title text,
  type public.certificate_type,
  completed_at date,
  issued_at timestamptz,
  status public.certificate_status
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    c.recipient_name,
    c.title,
    c.type,
    c.completed_at,
    c.issued_at,
    c.status
  FROM public.certificates c
  WHERE upper(c.certificate_number) = upper(btrim(code));
$$;

REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated, service_role;

COMMENT ON FUNCTION public.verify_certificate(text) IS
  'Public certificate lookup by certificate_number. Returns only safe snapshot fields and returns revoked rows with status = revoked rather than hiding them.';