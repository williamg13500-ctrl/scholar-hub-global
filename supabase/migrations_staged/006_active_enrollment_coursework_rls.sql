-- STAGED SECURITY MIGRATION — DO NOT APPLY TO PRODUCTION WITHOUT OWNER AUTHORIZATION.
-- WP1/WP2 follow-up: assignments, submissions and lesson progress must not
-- disclose or mutate course work for students without active enrollment.
-- Requires 005_approval_required_enrollment.sql first.

-- Assignments are course teaching material: published instructions are visible
-- only to administrators and students with approved active enrollment.
DROP POLICY IF EXISTS "Published assignments are viewable by everyone" ON public.assignments;
DROP POLICY IF EXISTS "Active students view published assignments" ON public.assignments;
CREATE POLICY "Active students view published assignments"
  ON public.assignments
  FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR (
      published = true
      AND public.is_enrolled_in_course(course_id)
    )
  );

-- Students may read only their own submissions (existing policy retained).
-- New submissions require active enrollment in the assignment's course.
DROP POLICY IF EXISTS "Users can submit their own work for published assignments" ON public.submissions;
DROP POLICY IF EXISTS "Active students submit their own work" ON public.submissions;
CREATE POLICY "Active students submit their own work"
  ON public.submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'draft'
    AND grade IS NULL
    AND feedback IS NULL
    AND graded_at IS NULL
    AND submitted_at IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.id = submissions.assignment_id
        AND a.published = true
        AND public.is_enrolled_in_course(a.course_id)
    )
  );

-- Students can edit only their own draft submissions while their enrollment
-- remains active. A server-side submission RPC should own final submission
-- and grading transitions; do not let the client set grades.
DROP POLICY IF EXISTS "Users can update their own submissions while still in draft" ON public.submissions;
DROP POLICY IF EXISTS "Active students update own draft submissions" ON public.submissions;
CREATE POLICY "Active students update own draft submissions"
  ON public.submissions
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id
    AND status = 'draft'
    AND EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.id = submissions.assignment_id
        AND public.is_enrolled_in_course(a.course_id)
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'draft'
    AND grade IS NULL
    AND feedback IS NULL
    AND graded_at IS NULL
    AND submitted_at IS NULL
    AND EXISTS (
      SELECT 1
      FROM public.assignments a
      WHERE a.id = submissions.assignment_id
        AND public.is_enrolled_in_course(a.course_id)
    )
  );

-- Progress is personal learning data, but it must not be created or altered
-- for a course before approval or after suspension/withdrawal.
DROP POLICY IF EXISTS "Users view own progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users insert own progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users update own progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Users delete own progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Active students view own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Active students insert own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Active students update own lesson progress" ON public.lesson_progress;
DROP POLICY IF EXISTS "Active students delete own lesson progress" ON public.lesson_progress;

CREATE POLICY "Active students view own lesson progress"
  ON public.lesson_progress FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_progress.lesson_id
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

CREATE POLICY "Active students insert own lesson progress"
  ON public.lesson_progress FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_progress.lesson_id
        AND l.is_published = true
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

CREATE POLICY "Active students update own lesson progress"
  ON public.lesson_progress FOR UPDATE TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_progress.lesson_id
        AND public.is_enrolled_in_course(l.course_id)
    )
  )
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_progress.lesson_id
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

CREATE POLICY "Active students delete own lesson progress"
  ON public.lesson_progress FOR DELETE TO authenticated
  USING (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.lessons l
      WHERE l.id = lesson_progress.lesson_id
        AND public.is_enrolled_in_course(l.course_id)
    )
  );

-- IMPORTANT: this migration does not solve grading authority for submissions.
-- Verify table grants and implement a server-side submit/grade RPC before release.
