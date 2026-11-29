DROP POLICY IF EXISTS "Anyone can view departments" ON public.departments;

CREATE POLICY "Users can view departments with accessible courses"
ON public.departments
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.courses c
    WHERE c.department_id = departments.id
      AND (
        c.published = true
        OR EXISTS (
          SELECT 1
          FROM public.enrollments e
          WHERE e.course_id = c.id
            AND e.user_id = auth.uid()
        )
      )
  )
);