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
--   - STEP 2B replaces the live certificates.course_id foreign key
--     (certificates_course_id_fkey, currently ON DELETE CASCADE) with
--     ON DELETE RESTRICT so a course that has issued certificates cannot be
--     deleted. This is an explicit, idempotent constraint swap.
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

-- Case-insensitive lookup index for public.verify_certificate(code), since
-- the existing certificates_certificate_number_key constraint is case-sensitive.
CREATE INDEX IF NOT EXISTS idx_certificates_upper_number
  ON public.certificates (upper(certificate_number));

-- ============================================================================
-- STEP 2B: Replace ON DELETE CASCADE with ON DELETE RESTRICT on
--          certificates.course_id
-- ============================================================================
-- Why: the live foreign key is
--   certificates_course_id_fkey FOREIGN KEY (course_id)
--     REFERENCES public.courses(id) ON DELETE CASCADE
-- A cascade would silently take issued certificates down with a deleted
-- course. The prevent_certificate_delete trigger (STEP 5) already blocks that
-- cascade, but RESTRICT states the rule in the schema itself and returns a
-- clearer error ("update or delete on table 'courses' violates foreign key
-- constraint") instead of relying on a trigger firing during the cascade.
-- Idempotent: drop-then-add, so re-running the migration is safe.
ALTER TABLE public.certificates
  DROP CONSTRAINT IF EXISTS certificates_course_id_fkey;

ALTER TABLE public.certificates
  ADD CONSTRAINT certificates_course_id_fkey
    FOREIGN KEY (course_id) REFERENCES public.courses(id) ON DELETE RESTRICT;

-- ============================================================================
-- STEP 3: Backfill existing rows without altering certificate_number or dates
-- ============================================================================
-- All existing rows are legacy course certificates (type='course', status='active').
-- Snapshot fields are populated via correlated subqueries from real live tables:
--   recipient_name <- public.profiles.full_name (fallback: email, then generic label)
--   title          <- public.courses.title (fallback: 'Completed Course')
--   completed_at   <- public.enrollments.completed_at::date (fallback: issued_at::date)
UPDATE public.certificates c
SET
  type = 'course',
  status = 'active',
  recipient_name = COALESCE(
    NULLIF(btrim(c.recipient_name), ''),
    (
      SELECT COALESCE(
        NULLIF(btrim(p.full_name), ''),
        NULLIF(btrim(p.email), '')
      )
      FROM public.profiles p
      WHERE p.user_id = c.user_id
      LIMIT 1
    ),
    'Scholars University Student'
  ),
  title = COALESCE(
    NULLIF(btrim(c.title), ''),
    (
      SELECT NULLIF(btrim(co.title), '')
      FROM public.courses co
      WHERE co.id = c.course_id
      LIMIT 1
    ),
    'Completed Course'
  ),
  completed_at = COALESCE(
    c.completed_at,
    (
      SELECT e.completed_at::date
      FROM public.enrollments e
      WHERE e.user_id = c.user_id
        AND e.course_id = c.course_id
      LIMIT 1
    ),
    c.issued_at::date
  )
WHERE c.recipient_name IS NULL
   OR c.title IS NULL
   OR c.completed_at IS NULL;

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
-- STEP 5B: Protect immutable certificate fields & one-way revocation (BEFORE UPDATE)
-- ============================================================================
-- Installed after Step 3 backfill so legacy rows can be backfilled first.
-- Blocks any modification to snapshot/identity fields and prevents moving
-- status from 'revoked' back to 'active'.
CREATE OR REPLACE FUNCTION public.protect_certificate_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.certificate_number IS DISTINCT FROM OLD.certificate_number
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.type IS DISTINCT FROM OLD.type
     OR NEW.course_id IS DISTINCT FROM OLD.course_id
     OR NEW.program_slug IS DISTINCT FROM OLD.program_slug
     OR NEW.recipient_name IS DISTINCT FROM OLD.recipient_name
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
     OR NEW.issued_at IS DISTINCT FROM OLD.issued_at THEN
    RAISE EXCEPTION 'Certificate identity and snapshot fields are immutable once issued.';
  END IF;

  IF OLD.status = 'revoked' AND NEW.status = 'active' THEN
    RAISE EXCEPTION 'A revoked certificate cannot be reactivated.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_certificate_fields ON public.certificates;
CREATE TRIGGER protect_certificate_fields
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_certificate_fields();

-- ============================================================================
-- STEP 6: Lock down RLS & table privileges
-- ============================================================================
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

-- Keep certificates closed to anonymous table reads; public verification goes
-- only through public.verify_certificate(code text).
-- All writes go through SECURITY DEFINER functions; SELECT policies only.
REVOKE ALL ON public.certificates FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.certificates FROM authenticated;
GRANT SELECT ON public.certificates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.certificates TO service_role;

-- Replace existing broad policies with SELECT-only policies (no INSERT,
-- UPDATE, or DELETE policies for any role).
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

-- ============================================================================
-- STEP 7: Lock down legacy per-course certificate issuance (do not drop)
-- ============================================================================
REVOKE EXECUTE ON FUNCTION public.issue_certificate(uuid) FROM PUBLIC, anon, authenticated;

COMMENT ON FUNCTION public.issue_certificate(uuid) IS
  'RETIRED: Per-course certificate issuance is disabled. Existing course certificates remain valid and verifiable; new certificates are issued only for program completion via issue_program_certificate.';

-- ============================================================================
-- STEP 8: Program certificate issuer (FAIL CLOSED until academic rules approved)
-- ============================================================================
-- Callable ONLY by service_role (no authenticated or anon execute grant).
-- Raises an exception by default for every program, including ai-foundations,
-- until the owner approves the exact required courses, lesson/quiz completion
-- criteria, required graded assignments/projects, and minimum passing scores.
-- New program certificate numbers use 16 random hex characters (64 bits):
--   'SU-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))
-- Existing course certificate numbers are never modified.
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
  _existing public.certificates;
BEGIN
  -- Authorization: service_role only.
  IF coalesce(auth.jwt() ->> 'role', '') <> 'service_role' THEN
    RAISE EXCEPTION 'Not authorized: only service_role may issue program certificates';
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
    -- Approved certificate number format for new program certificates (16 hex chars):
    --   'SU-' || to_char(now(), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))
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

REVOKE ALL ON FUNCTION public.issue_program_certificate(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.issue_program_certificate(uuid, text) TO service_role;

COMMENT ON FUNCTION public.issue_program_certificate(uuid, text) IS
  'Fail-closed program certificate issuer. Callable only by service_role. Raises an exception until program completion rules are explicitly approved and configured.';

-- ============================================================================
-- STEP 8B: Certificate revocation RPC (admin or service_role only)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.revoke_certificate(
  _certificate_id uuid,
  _reason text
)
RETURNS public.certificates
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _is_service boolean := (coalesce(auth.jwt() ->> 'role', '') = 'service_role');
  _cert public.certificates;
BEGIN
  IF NOT _is_service THEN
    IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
      RAISE EXCEPTION 'Not authorized: only admins or service_role may revoke certificates';
    END IF;
  END IF;

  IF NULLIF(btrim(_reason), '') IS NULL THEN
    RAISE EXCEPTION 'A revocation reason is required.';
  END IF;

  SELECT * INTO _cert
  FROM public.certificates
  WHERE id = _certificate_id
  FOR UPDATE;

  IF _cert.id IS NULL THEN
    RAISE EXCEPTION 'Certificate not found.';
  END IF;

  IF _cert.status = 'revoked' THEN
    RAISE EXCEPTION 'Certificate is already revoked.';
  END IF;

  UPDATE public.certificates
  SET
    status = 'revoked',
    revoked_at = now(),
    revoked_reason = btrim(_reason)
  WHERE id = _certificate_id
  RETURNING * INTO _cert;

  RETURN _cert;
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_certificate(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_certificate(uuid, text) TO authenticated, service_role;

COMMENT ON FUNCTION public.revoke_certificate(uuid, text) IS
  'Revokes an active certificate (sets status = revoked, revoked_at = now(), revoked_reason). Callable only by admins or service_role; raises if already revoked.';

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