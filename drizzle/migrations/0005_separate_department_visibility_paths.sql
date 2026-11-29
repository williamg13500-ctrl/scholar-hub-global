DROP POLICY IF EXISTS "Users can view departments with accessible courses" ON public.departments;

CREATE POLICY "Public can view departments with published courses"
ON public.departments
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.courses c
    WHERE c.department_id = departments.id
      AND c.published = true
  )
);

CREATE POLICY "Students can view departments for enrolled courses"
ON public.departments
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.enrollments e
    JOIN public.courses c ON c.id = e.course_id
    WHERE e.user_id = auth.uid()
      AND c.department_id = departments.id
  )
);