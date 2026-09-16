DROP POLICY IF EXISTS "Anyone can view published paths" ON public.learning_paths;

CREATE POLICY "Public can view published paths"
ON public.learning_paths
FOR SELECT
TO anon
USING (published = true);

CREATE POLICY "Members can view published paths"
ON public.learning_paths
FOR SELECT
TO authenticated
USING (published = true OR public.has_role(auth.uid(), 'admin'::public.app_role));