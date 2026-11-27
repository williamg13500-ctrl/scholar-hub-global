-- Prevent authenticated clients from forging the custom GUC used by the
-- admissions RPC to assign permanent student identifiers.
--
-- Custom PostgreSQL settings can be set by ordinary clients. Therefore the
-- setting alone is not proof that the trusted SECURITY DEFINER RPC is running.
-- Require both the internal flag and the effective role that owns that RPC.
CREATE OR REPLACE FUNCTION public.guard_profile_student_id()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  _review_rpc_owner name;
BEGIN
  SELECT r.rolname
    INTO _review_rpc_owner
    FROM pg_proc p
    JOIN pg_roles r ON r.oid = p.proowner
   WHERE p.oid = 'public.review_application(uuid,text,text,text[])'::regprocedure;

  IF current_setting('app.student_id_assignment', true) IS DISTINCT FROM 'on'
     OR _review_rpc_owner IS NULL
     OR current_user IS DISTINCT FROM _review_rpc_owner THEN
    IF TG_OP = 'INSERT' THEN
      NEW.student_id := NULL;
    ELSE
      NEW.student_id := OLD.student_id;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_profile_student_id() FROM PUBLIC, anon, authenticated;
