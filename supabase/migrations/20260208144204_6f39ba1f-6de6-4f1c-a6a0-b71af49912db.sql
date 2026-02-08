
-- Departments table
CREATE TABLE public.departments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view departments" ON public.departments FOR SELECT USING (true);

-- Courses table
CREATE TABLE public.courses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  department_id UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  instructor TEXT,
  duration TEXT,
  level TEXT DEFAULT 'Beginner',
  is_live BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view courses" ON public.courses FOR SELECT USING (true);

-- Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- Enrollments table
CREATE TABLE public.enrollments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  progress INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, course_id)
);

ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own enrollments" ON public.enrollments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can enroll themselves" ON public.enrollments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own enrollments" ON public.enrollments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own enrollments" ON public.enrollments FOR DELETE USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed departments
INSERT INTO public.departments (name, description) VALUES
  ('Artificial Intelligence', 'Explore machine learning, deep learning, and AI applications'),
  ('Software Engineering', 'Master coding, software development, and system design'),
  ('Robotics & Automation', 'Build intelligent robots and automated systems'),
  ('Web Design & UI/UX', 'Create beautiful, user-centered digital experiences'),
  ('Digital Marketing', 'Learn digital marketing strategies and business technology'),
  ('Entrepreneurship', 'Develop business skills and financial literacy');

-- Seed courses
INSERT INTO public.courses (department_id, title, description, instructor, duration, level, is_live)
SELECT d.id, c.title, c.description, c.instructor, c.duration, c.level, c.is_live
FROM public.departments d
CROSS JOIN LATERAL (
  VALUES
    ('Artificial Intelligence', 'Introduction to Machine Learning', 'Learn fundamentals of ML algorithms and data science', 'Dr. Sarah Chen', '12 weeks', 'Beginner', true),
    ('Artificial Intelligence', 'Deep Learning & Neural Networks', 'Advanced neural network architectures and applications', 'Prof. James Liu', '16 weeks', 'Advanced', true),
    ('Artificial Intelligence', 'Natural Language Processing', 'Text analysis, chatbots, and language models', 'Dr. Maya Patel', '10 weeks', 'Intermediate', true),
    ('Software Engineering', 'Full-Stack Web Development', 'Build complete web applications from frontend to backend', 'Alex Rivera', '14 weeks', 'Beginner', true),
    ('Software Engineering', 'Data Structures & Algorithms', 'Master core CS fundamentals', 'Dr. Kim Park', '12 weeks', 'Intermediate', true),
    ('Software Engineering', 'Mobile App Development', 'Create iOS and Android applications', 'Jordan Lee', '10 weeks', 'Beginner', true),
    ('Robotics & Automation', 'Introduction to Robotics', 'Fundamentals of robot design and programming', 'Dr. Hans Mueller', '12 weeks', 'Beginner', true),
    ('Robotics & Automation', 'Industrial Automation', 'PLC programming and manufacturing automation', 'Eng. Priya Sharma', '14 weeks', 'Advanced', false),
    ('Web Design & UI/UX', 'UI/UX Design Fundamentals', 'User research, wireframing, and prototyping', 'Lisa Chang', '8 weeks', 'Beginner', true),
    ('Web Design & UI/UX', 'Advanced Figma & Design Systems', 'Create scalable design systems', 'Marco Silva', '6 weeks', 'Intermediate', true),
    ('Digital Marketing', 'SEO & Content Marketing', 'Drive organic traffic with SEO strategies', 'Nina Williams', '8 weeks', 'Beginner', true),
    ('Digital Marketing', 'Social Media Marketing', 'Build brands through social media', 'Carlos Garcia', '6 weeks', 'Beginner', true),
    ('Entrepreneurship', 'Startup Foundations', 'From idea to MVP, learn to launch', 'David Okafor', '10 weeks', 'Beginner', true),
    ('Entrepreneurship', 'Financial Literacy for Tech', 'Budgeting, investing, and business finance', 'Prof. Aisha Khan', '8 weeks', 'Beginner', true)
) AS c(dept_name, title, description, instructor, duration, level, is_live)
WHERE d.name = c.dept_name;
