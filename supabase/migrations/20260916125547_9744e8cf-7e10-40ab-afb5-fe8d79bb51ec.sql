ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS catalog_code text;

UPDATE public.courses SET catalog_code = v.code
FROM (VALUES
  ('python-programming','SE-101'),
  ('html-css-foundations','WP-101'),
  ('react-and-apis','WP-201'),
  ('auth-databases-deployment','SE-201'),
  ('architecture-and-testing','SE-301'),
  ('shipping-and-operating','SE-310'),
  ('llms-and-prompting','AI-301'),
  ('ai-agents-internal-tools','AI-310'),
  ('responsible-ai','AI-320'),
  ('workflow-automation','DB-201'),
  ('introduction-to-business','DB-101')
) AS v(slug, code)
WHERE public.courses.slug = v.slug;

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
    INSERT INTO public.profiles (user_id, full_name, email, program_slug, program_status)
    VALUES (_app.user_id, _app.full_name, _app.email, _app.program_slug, 'active')
    ON CONFLICT (user_id) DO UPDATE
      SET program_slug = EXCLUDED.program_slug,
          program_status = 'active';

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

  RETURN jsonb_build_object('status', _status, 'enrolled_courses', _enrolled);
END;
$$;

REVOKE ALL ON FUNCTION public.review_application(uuid, text, text, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_application(uuid, text, text, text[]) TO authenticated;