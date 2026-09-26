-- Fix PUBLIC_UNPUBLISHED_CONTENT: lessons SELECT policy allowed anon to read unpublished lessons.
-- Replace the wide-open 'true' policy with is_published = true for everyone,
-- and add an admin exception so staff can still manage unpublished lessons.

DROP POLICY IF EXISTS "Anyone can view lessons" ON public.lessons;

CREATE POLICY "Public can view published lessons"
  ON public.lessons
  FOR SELECT
  TO public
  USING (is_published = true);

CREATE POLICY "Admins can view all lessons"
  ON public.lessons
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
