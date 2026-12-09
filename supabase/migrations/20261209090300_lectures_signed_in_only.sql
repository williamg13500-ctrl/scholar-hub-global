-- Production migration: standalone lectures require an active course enrollment.
-- Apply after 20261209090100_approval_required_enrollment.sql.
-- Standalone lectures must belong to a course before students can read them.
-- Existing rows remain unassigned and therefore admin-only until an administrator maps them.
BEGIN;
ALTER TABLE public.faculty_lectures
  ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES public.courses(id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS faculty_lectures_course_id_idx
  ON public.faculty_lectures(course_id) WHERE course_id IS NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.faculty_lectures'::regclass
      AND conname = 'faculty_lectures_published_requires_course'
  ) THEN
    ALTER TABLE public.faculty_lectures
      ADD CONSTRAINT faculty_lectures_published_requires_course
      CHECK (NOT published OR course_id IS NOT NULL) NOT VALID;
  END IF;
END $$;
DROP POLICY IF EXISTS "Anyone reads published lectures" ON public.faculty_lectures;
DROP POLICY IF EXISTS "Signed-in users read published lectures" ON public.faculty_lectures;
DROP POLICY IF EXISTS "Active students read published lectures" ON public.faculty_lectures;
CREATE POLICY "Active students read published lectures"
  ON public.faculty_lectures FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (published = true AND course_id IS NOT NULL AND public.is_enrolled_in_course(course_id))
  );
REVOKE SELECT ON public.faculty_lectures FROM PUBLIC, anon;
COMMIT;
