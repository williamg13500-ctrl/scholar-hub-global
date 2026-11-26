-- Permanent Scholars University student identifiers, assigned only by the admin acceptance RPC.
CREATE SEQUENCE IF NOT EXISTS public.student_id_seq START WITH 1 INCREMENT BY 1;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS student_id text;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_student_id_unique
  ON public.profiles(student_id)
  WHERE student_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.guard_profile_student_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_setting('app.student_id_assignment', true) IS DISTINCT FROM 'on' THEN
    IF TG_OP = 'INSERT' THEN
      NEW.student_id := NULL;
    ELSE
      NEW.student_id := OLD.student_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_profile_student_id ON public.profiles;
CREATE TRIGGER guard_profile_student_id
BEFORE INSERT OR UPDATE OF student_id ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_student_id();

CREATE OR REPLACE FUNCTION public.review_application(
  _application_id uuid,
  _status text,
  _note text DEFAULT NULL,
  _course_slugs text[] DEFAULT '{}'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _app public.applications%ROWTYPE;
  _enrolled integer := 0;
  _student_id text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only admissions staff can review applications';
  END IF;
  IF _status NOT IN ('under_review','info_requested','accepted','rejected') THEN
    RAISE EXCEPTION 'Invalid decision';
  END IF;

  SELECT * INTO _app FROM public.applications WHERE id = _application_id FOR UPDATE;
  IF _app.id IS NULL THEN
    RAISE EXCEPTION 'Application not found';
  END IF;

  UPDATE public.applications
     SET status = _status,
         admin_notes = COALESCE(_note, admin_notes),
         info_request = CASE WHEN _status = 'info_requested' THEN _note ELSE info_request END,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         decided_at = CASE WHEN _status IN ('accepted','rejected') THEN now() ELSE decided_at END
   WHERE id = _application_id;

  INSERT INTO public.application_events (application_id, actor_id, event, note)
  VALUES (_application_id, auth.uid(), _status, _note);

  IF _status = 'accepted' THEN
    PERFORM set_config('app.student_id_assignment', 'on', true);
    _student_id := 'SU-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.student_id_seq')::text, 6, '0');

    INSERT INTO public.profiles (user_id, full_name, email, program_slug, program_status, student_id)
    VALUES (_app.user_id, _app.full_name, _app.email, _app.program_slug, 'active', _student_id)
    ON CONFLICT (user_id) DO UPDATE
      SET program_slug = EXCLUDED.program_slug,
          program_status = 'active',
          student_id = COALESCE(public.profiles.student_id, EXCLUDED.student_id);

    SELECT student_id INTO _student_id FROM public.profiles WHERE user_id = _app.user_id;

    INSERT INTO public.enrollments (user_id, course_id)
    SELECT _app.user_id, c.id
    FROM public.courses c
    WHERE c.published = true
      AND (c.slug = ANY(_course_slugs) OR c.catalog_code = ANY(_course_slugs))
      AND NOT EXISTS (
        SELECT 1 FROM public.enrollments e
        WHERE e.user_id = _app.user_id AND e.course_id = c.id
      );
    GET DIAGNOSTICS _enrolled = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('status', _status, 'enrolled_courses', _enrolled, 'student_id', _student_id);
END;
$$;

REVOKE ALL ON FUNCTION public.review_application(uuid, text, text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_application(uuid, text, text, text[]) TO authenticated;
REVOKE ALL ON FUNCTION public.guard_profile_student_id() FROM PUBLIC, anon, authenticated;
