DROP POLICY IF EXISTS "Anyone can view courses" ON public.courses;
CREATE POLICY "Anyone can view published courses" ON public.courses FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Enrolled students view their courses" ON public.courses FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.enrollments e WHERE e.course_id = courses.id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "Anyone can view modules" ON public.modules;
CREATE POLICY "Anyone can view modules of published courses" ON public.modules FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.courses c WHERE c.id = modules.course_id AND c.published = true));
CREATE POLICY "Enrolled students view modules" ON public.modules FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.enrollments e WHERE e.course_id = modules.course_id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "Anyone can view path courses" ON public.path_courses;
CREATE POLICY "Anyone can view published path courses" ON public.path_courses FOR SELECT TO anon, authenticated USING (
  EXISTS (SELECT 1 FROM public.learning_paths p WHERE p.id = path_courses.path_id AND p.published = true)
  AND EXISTS (SELECT 1 FROM public.courses c WHERE c.id = path_courses.course_id AND c.published = true));

DROP POLICY IF EXISTS "Anyone can view lesson resources" ON public.lesson_resources;
CREATE POLICY "Anyone can view resources of published lessons" ON public.lesson_resources FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.lessons l WHERE l.id = lesson_resources.lesson_id AND l.is_published = true));

DROP POLICY IF EXISTS "Anyone can view quizzes" ON public.quizzes;
CREATE POLICY "Signed-in users view quizzes of published lessons" ON public.quizzes FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.lessons l WHERE l.id = quizzes.lesson_id AND l.is_published = true));
CREATE POLICY "Admins view all quizzes" ON public.quizzes FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Anyone can send a message" ON public.contact_messages;
CREATE POLICY "Anyone can send a valid message" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (
  status = 'new'
  AND (user_id IS NULL OR user_id = auth.uid())
  AND char_length(btrim(name)) BETWEEN 1 AND 200
  AND char_length(btrim(email)) BETWEEN 3 AND 255
  AND position('@' in email) > 1
  AND char_length(btrim(message)) BETWEEN 1 AND 5000
  AND char_length(intent) BETWEEN 1 AND 50
  AND (company IS NULL OR char_length(company) <= 200)
  AND (project_type IS NULL OR char_length(project_type) <= 100)
  AND (budget_range IS NULL OR char_length(budget_range) <= 100));