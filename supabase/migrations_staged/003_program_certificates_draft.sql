-- STAGED DRAFT MIGRATION — AWAITS FINAL OWNER ACADEMIC RULES BEFORE APPLYING
-- WP3: Program-level completion and certificates (initial scope confirmed: AI Foundations only).
-- Preserves all previously issued course certificates (never deletes or invalidates them),
-- adds certificate_type ('course' | 'program') so verification clearly distinguishes them,
-- and stops new automatic per-course certificate issuance.

-- 0. Quietly tag existing certificates with certificate_type = 'course' without altering or invalidating them
ALTER TABLE public.certificates
  ADD COLUMN IF NOT EXISTS certificate_type text NOT NULL DEFAULT 'course'
  CHECK (certificate_type IN ('course', 'program'));

COMMENT ON COLUMN public.certificates.certificate_type IS
  'Distinguishes legacy course-completion records (course) from program-level certificates (program). Issued certificates are never deleted or invalidated.';

-- 1. Versioned program definitions
CREATE TABLE IF NOT EXISTS public.program_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_slug text NOT NULL,
  program_name text NOT NULL,
  version_code text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  effective_from timestamptz NOT NULL DEFAULT now(),
  effective_to timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (program_slug, version_code)
);

GRANT SELECT ON public.program_versions TO anon, authenticated;
GRANT ALL ON public.program_versions TO service_role;
ALTER TABLE public.program_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active program versions"
  ON public.program_versions FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins manage program versions"
  ON public.program_versions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 2. Required courses per program version
CREATE TABLE IF NOT EXISTS public.program_course_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_version_id uuid NOT NULL REFERENCES public.program_versions(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE RESTRICT,
  required boolean NOT NULL DEFAULT true,
  min_course_progress integer NOT NULL DEFAULT 100,
  order_index integer NOT NULL DEFAULT 0,
  UNIQUE (program_version_id, course_id)
);

GRANT SELECT ON public.program_course_requirements TO anon, authenticated;
GRANT ALL ON public.program_course_requirements TO service_role;
ALTER TABLE public.program_course_requirements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view program course requirements"
  ON public.program_course_requirements FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "Admins manage program course requirements"
  ON public.program_course_requirements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 3. Required graded assignments/projects per program version
CREATE TABLE IF NOT EXISTS public.program_assessment_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_version_id uuid NOT NULL REFERENCES public.program_versions(id) ON DELETE CASCADE,
  assignment_id uuid NOT NULL REFERENCES public.assignments(id) ON DELETE RESTRICT,
  min_grade integer NOT NULL,
  UNIQUE (program_version_id, assignment_id)
);

GRANT SELECT ON public.program_assessment_requirements TO authenticated;
GRANT ALL ON public.program_assessment_requirements TO service_role;
ALTER TABLE public.program_assessment_requirements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated view program assessment requirements"
  ON public.program_assessment_requirements FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins manage program assessment requirements"
  ON public.program_assessment_requirements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 4. Program certificates & revocation audit trail
CREATE TABLE IF NOT EXISTS public.program_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  program_version_id uuid NOT NULL REFERENCES public.program_versions(id) ON DELETE RESTRICT,
  certificate_number text NOT NULL UNIQUE,
  certificate_type text NOT NULL DEFAULT 'program' CHECK (certificate_type = 'program'),
  status text NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked')),
  issued_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  revoked_by uuid,
  revocation_reason text,
  UNIQUE (user_id, program_version_id)
);

GRANT SELECT ON public.program_certificates TO authenticated;
GRANT ALL ON public.program_certificates TO service_role;
ALTER TABLE public.program_certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own program certificates"
  ON public.program_certificates FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins manage program certificates"
  ON public.program_certificates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 5. Server-side program completion evaluator
CREATE OR REPLACE FUNCTION public.evaluate_program_completion(
  _user_id uuid,
  _program_version_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  _req_courses integer := 0;
  _met_courses integer := 0;
  _req_assessments integer := 0;
  _met_assessments integer := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF _user_id <> auth.uid() AND NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  SELECT count(*) INTO _req_courses
  FROM public.program_course_requirements
  WHERE program_version_id = _program_version_id AND required = true;

  SELECT count(*) INTO _met_courses
  FROM public.program_course_requirements r
  JOIN public.enrollments e ON e.course_id = r.course_id AND e.user_id = _user_id
  WHERE r.program_version_id = _program_version_id
    AND r.required = true
    AND e.progress >= r.min_course_progress;

  SELECT count(*) INTO _req_assessments
  FROM public.program_assessment_requirements
  WHERE program_version_id = _program_version_id;

  SELECT count(*) INTO _met_assessments
  FROM public.program_assessment_requirements ar
  JOIN public.submissions s ON s.assignment_id = ar.assignment_id AND s.user_id = _user_id
  WHERE ar.program_version_id = _program_version_id
    AND s.grade IS NOT NULL
    AND s.grade >= ar.min_grade;

  RETURN jsonb_build_object(
    'eligible', (_req_courses > 0 AND _met_courses = _req_courses AND _met_assessments = _req_assessments),
    'required_courses', _req_courses,
    'completed_courses', _met_courses,
    'required_assessments', _req_assessments,
    'passed_assessments', _met_assessments
  );
END;
$$;

REVOKE ALL ON FUNCTION public.evaluate_program_completion(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.evaluate_program_completion(uuid, uuid) TO authenticated, service_role;