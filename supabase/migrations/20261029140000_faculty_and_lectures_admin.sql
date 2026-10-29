CREATE TABLE public.faculty_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 160),
  affiliation text NOT NULL CHECK (char_length(btrim(affiliation)) BETWEEN 2 AND 160),
  region text NOT NULL CHECK (region IN ('Africa','North America','Europe','Asia','Global')),
  country text NOT NULL DEFAULT '' CHECK (char_length(country) <= 80),
  expertise text[] NOT NULL DEFAULT '{}' CHECK (cardinality(expertise) <= 12),
  bio text NOT NULL CHECK (char_length(btrim(bio)) BETWEEN 20 AND 2000),
  profile_url text NOT NULL CHECK (profile_url ~ '^https://' AND char_length(profile_url) <= 500),
  relationship_status text NOT NULL CHECK (relationship_status IN ('Reference Faculty','Distinguished Scholar','Guest Lecturer Candidate','Scholars University Faculty')),
  school_slugs text[] NOT NULL DEFAULT '{}',
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faculty_members TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.faculty_members TO authenticated;
GRANT ALL ON public.faculty_members TO service_role;
ALTER TABLE public.faculty_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads published faculty" ON public.faculty_members FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Admins read all faculty" ON public.faculty_members FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins insert faculty" ON public.faculty_members FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins update faculty" ON public.faculty_members FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete faculty" ON public.faculty_members FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER update_faculty_members_updated_at BEFORE UPDATE ON public.faculty_members FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.faculty_lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) <= 80),
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 160),
  summary text NOT NULL CHECK (char_length(btrim(summary)) BETWEEN 20 AND 600),
  topic text NOT NULL CHECK (char_length(btrim(topic)) BETWEEN 2 AND 80),
  faculty_id uuid REFERENCES public.faculty_members(id) ON DELETE SET NULL,
  video_url text CHECK (video_url IS NULL OR (video_url ~ '^https://' AND char_length(video_url) <= 500)),
  source_url text CHECK (source_url IS NULL OR (source_url ~ '^https://' AND char_length(source_url) <= 500)),
  license text CHECK (license IS NULL OR char_length(license) <= 120),
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 1 AND 600),
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faculty_lectures TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.faculty_lectures TO authenticated;
GRANT ALL ON public.faculty_lectures TO service_role;
ALTER TABLE public.faculty_lectures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads published lectures" ON public.faculty_lectures FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "Admins read all lectures" ON public.faculty_lectures FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins insert lectures" ON public.faculty_lectures FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins update lectures" ON public.faculty_lectures FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role)) WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete lectures" ON public.faculty_lectures FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE TRIGGER update_faculty_lectures_updated_at BEFORE UPDATE ON public.faculty_lectures FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();