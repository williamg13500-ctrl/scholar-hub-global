-- Accepted program recorded on the student profile
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS program_slug text,
  ADD COLUMN IF NOT EXISTS program_status text;

CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  program_slug text NOT NULL,
  program_name text NOT NULL,
  school_slug text,
  level text,
  full_name text NOT NULL,
  email text NOT NULL,
  country text,
  background text NOT NULL,
  goals text NOT NULL,
  prior_experience text,
  time_commitment text,
  status text NOT NULL DEFAULT 'submitted',
  admin_notes text,
  info_request text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.application_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  actor_id uuid,
  event text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS applications_user_idx ON public.applications(user_id);
CREATE INDEX IF NOT EXISTS application_events_app_idx ON public.application_events(application_id);

GRANT SELECT, INSERT, UPDATE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;
GRANT SELECT ON public.application_events TO authenticated;
GRANT ALL ON public.application_events TO service_role;

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applicants view own application"
ON public.applications FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Applicants create own application"
ON public.applications FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Applicants update own application"
ON public.applications FOR UPDATE TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "View own application events"
ON public.application_events FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR EXISTS (
    SELECT 1 FROM public.applications a
    WHERE a.id = application_id AND a.user_id = auth.uid()
  )
);

-- Applicants may only withdraw or edit their own content, never the decision fields
CREATE OR REPLACE FUNCTION public.guard_application_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  NEW.user_id := OLD.user_id;
  NEW.admin_notes := OLD.admin_notes;
  NEW.info_request := OLD.info_request;
  NEW.reviewed_by := OLD.reviewed_by;
  NEW.reviewed_at := OLD.reviewed_at;
  NEW.decided_at := OLD.decided_at;
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status <> 'withdrawn' THEN
    NEW.status := OLD.status;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER guard_application_columns
BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.guard_application_columns();

CREATE TRIGGER update_applications_updated_at
BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Log submission
CREATE OR REPLACE FUNCTION public.log_application_submitted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.application_events (application_id, actor_id, event, note)
  VALUES (NEW.id, NEW.user_id, 'submitted', 'Application submitted for ' || NEW.program_name);
  RETURN NEW;
END;
$$;

CREATE TRIGGER log_application_submitted
AFTER INSERT ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.log_application_submitted();

-- Admin decision: the real backend transition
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
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only admissions staff can review applications';
  END IF;
  IF _status NOT IN ('under_review','info_requested','accepted','rejected') THEN
    RAISE EXCEPTION 'Invalid decision';
  END IF;

  SELECT * INTO _app FROM public.applications WHERE id = _application_id;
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
    UPDATE public.profiles
       SET program_slug = _app.program_slug,
           program_status = 'active'
     WHERE user_id = _app.user_id;

    INSERT INTO public.enrollments (user_id, course_id)
    SELECT _app.user_id, c.id
    FROM public.courses c
    WHERE c.published = true
      AND c.slug = ANY(_course_slugs)
      AND NOT EXISTS (
        SELECT 1 FROM public.enrollments e
        WHERE e.user_id = _app.user_id AND e.course_id = c.id
      );
    GET DIAGNOSTICS _enrolled = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('status', _status, 'enrolled_courses', _enrolled);
END;
$$;

REVOKE ALL ON FUNCTION public.review_application(uuid, text, text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_application(uuid, text, text, text[]) TO authenticated;
REVOKE ALL ON FUNCTION public.guard_application_columns() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.log_application_submitted() FROM PUBLIC, anon, authenticated;