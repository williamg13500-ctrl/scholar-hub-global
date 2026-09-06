-- 1. Reset over-broad grants
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP
    EXECUTE format('REVOKE ALL ON public.%I FROM anon, authenticated', t.tablename);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t.tablename);
  END LOOP;
END $$;

-- Public catalogue content
GRANT SELECT ON public.courses, public.departments, public.learning_paths, public.path_courses,
  public.modules, public.lessons, public.lesson_resources, public.assignments,
  public.quizzes, public.quiz_questions TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON public.courses, public.departments, public.learning_paths, public.path_courses,
  public.modules, public.lessons, public.lesson_resources, public.assignments,
  public.quizzes, public.quiz_questions TO authenticated;

-- Private, signed-in only
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.enrollments, public.lesson_progress,
  public.certificates, public.submissions, public.project_requests, public.contact_messages TO authenticated;
GRANT SELECT, INSERT ON public.quiz_attempts TO authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

-- Public contact form (unauthenticated visitors)
GRANT INSERT ON public.contact_messages TO anon;

-- 2. Function execution
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.on_lesson_progress_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.on_quiz_attempt_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.recalc_course_progress(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;

-- 3. Admin delete policy for contact messages
DROP POLICY IF EXISTS "Admins delete messages" ON public.contact_messages;
CREATE POLICY "Admins delete messages" ON public.contact_messages
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 4. Prevent students from writing grading fields on submissions
CREATE OR REPLACE FUNCTION public.guard_submission_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  NEW.grade := OLD.grade;
  NEW.feedback := OLD.feedback;
  NEW.graded_at := OLD.graded_at;
  NEW.user_id := OLD.user_id;
  NEW.assignment_id := OLD.assignment_id;
  IF NEW.status NOT IN ('draft','submitted') THEN
    RAISE EXCEPTION 'Invalid submission status';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_submission_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS guard_submission_columns ON public.submissions;
CREATE TRIGGER guard_submission_columns
BEFORE UPDATE ON public.submissions
FOR EACH ROW EXECUTE FUNCTION public.guard_submission_columns();

-- 5. Prevent users from changing status/admin notes on their project requests
CREATE OR REPLACE FUNCTION public.guard_project_request_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  NEW.status := OLD.status;
  NEW.admin_notes := OLD.admin_notes;
  NEW.user_id := OLD.user_id;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_project_request_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS guard_project_request_columns ON public.project_requests;
CREATE TRIGGER guard_project_request_columns
BEFORE UPDATE ON public.project_requests
FOR EACH ROW EXECUTE FUNCTION public.guard_project_request_columns();