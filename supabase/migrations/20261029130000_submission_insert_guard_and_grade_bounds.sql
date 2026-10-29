-- Additive: existing policies untouched. Students cannot self-grade on INSERT; grades are bounded by the assignment's max_points.
CREATE OR REPLACE FUNCTION public.guard_submission_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  NEW.grade := NULL;
  NEW.feedback := NULL;
  NEW.graded_at := NULL;
  IF NEW.status IS NULL OR NEW.status NOT IN ('draft','submitted') THEN
    RAISE EXCEPTION 'Invalid submission status';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_submission_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS guard_submission_insert ON public.submissions;
CREATE TRIGGER guard_submission_insert BEFORE INSERT ON public.submissions
FOR EACH ROW EXECUTE FUNCTION public.guard_submission_insert();

CREATE OR REPLACE FUNCTION public.validate_submission_grade()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE maxp integer;
BEGIN
  IF NEW.grade IS NULL THEN RETURN NEW; END IF;
  SELECT max_points INTO maxp FROM public.assignments WHERE id = NEW.assignment_id;
  IF NEW.grade < 0 OR (maxp IS NOT NULL AND NEW.grade > maxp) THEN
    RAISE EXCEPTION 'Grade must be between 0 and %', COALESCE(maxp, 0);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.validate_submission_grade() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS zz_validate_submission_grade ON public.submissions;
CREATE TRIGGER zz_validate_submission_grade BEFORE INSERT OR UPDATE ON public.submissions
FOR EACH ROW EXECUTE FUNCTION public.validate_submission_grade();