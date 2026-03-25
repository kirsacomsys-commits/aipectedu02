
-- Extended student admission data
CREATE TABLE public.student_admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  admission_number text,
  date_of_birth date,
  gender text,
  blood_group text,
  nationality text DEFAULT 'Indian',
  religion text,
  photo_url text,
  address text,
  city text,
  state text,
  zip_code text,
  phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  parent_name text,
  parent_phone text,
  parent_email text,
  parent_occupation text,
  parent_relationship text DEFAULT 'parent',
  previous_school text,
  previous_grade text,
  previous_percentage numeric,
  transfer_certificate_url text,
  admission_date date DEFAULT CURRENT_DATE,
  grade text,
  section text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.student_admissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and teachers can manage admissions" ON public.student_admissions
  FOR ALL TO public USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view their own admission" ON public.student_admissions
  FOR SELECT TO public USING (auth.uid() = user_id);

-- Exams table
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  exam_type text DEFAULT 'midterm',
  academic_year text,
  start_date date,
  end_date date,
  description text,
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and teachers can manage exams" ON public.exams
  FOR ALL TO public USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view exams" ON public.exams
  FOR SELECT TO public USING (has_role(auth.uid(), 'student'));

-- Exam subjects
CREATE TABLE public.exam_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid REFERENCES public.exams(id) ON DELETE CASCADE NOT NULL,
  subject_name text NOT NULL,
  max_marks integer DEFAULT 100,
  passing_marks integer DEFAULT 35,
  exam_date date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.exam_subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and teachers can manage exam subjects" ON public.exam_subjects
  FOR ALL TO public USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view exam subjects" ON public.exam_subjects
  FOR SELECT TO public USING (has_role(auth.uid(), 'student'));

-- Student marks
CREATE TABLE public.student_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  exam_subject_id uuid REFERENCES public.exam_subjects(id) ON DELETE CASCADE NOT NULL,
  marks_obtained numeric,
  is_absent boolean DEFAULT false,
  remarks text,
  graded_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(student_id, exam_subject_id)
);

ALTER TABLE public.student_marks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and teachers can manage marks" ON public.student_marks
  FOR ALL TO public USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'teacher'));

CREATE POLICY "Students can view their own marks" ON public.student_marks
  FOR SELECT TO public USING (auth.uid() = student_id);
