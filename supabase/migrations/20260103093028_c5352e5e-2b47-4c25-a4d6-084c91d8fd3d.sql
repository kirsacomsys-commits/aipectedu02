-- Create attendance_records table for tracking student attendance
CREATE TABLE public.attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE SET NULL,
  check_in_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  check_out_time TIMESTAMP WITH TIME ZONE,
  check_in_method TEXT NOT NULL DEFAULT 'manual', -- 'qr_code', 'biometric', 'manual'
  status TEXT NOT NULL DEFAULT 'present', -- 'present', 'late', 'absent', 'excused'
  location TEXT,
  device_info TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create student_parent_links table for linking parents to students
CREATE TABLE public.student_parent_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  relationship TEXT DEFAULT 'parent', -- 'parent', 'guardian', 'other'
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  linked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(parent_id, student_id)
);

-- Create email_notifications table for tracking sent notifications
CREATE TABLE public.email_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL, -- 'grade_update', 'course_published', 'attendance_alert'
  subject TEXT NOT NULL,
  content TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'sent', 'failed'
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_parent_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

-- Attendance records policies
CREATE POLICY "Students can view their own attendance"
ON public.attendance_records FOR SELECT
USING (auth.uid() = student_id);

CREATE POLICY "Students can check in themselves"
ON public.attendance_records FOR INSERT
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Teachers can view all attendance"
ON public.attendance_records FOR SELECT
USING (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Teachers can manage attendance"
ON public.attendance_records FOR ALL
USING (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin'));

-- Student-parent link policies
CREATE POLICY "Parents can view their links"
ON public.student_parent_links FOR SELECT
USING (auth.uid() = parent_id);

CREATE POLICY "Students can view links to them"
ON public.student_parent_links FOR SELECT
USING (auth.uid() = student_id);

CREATE POLICY "Parents can request links"
ON public.student_parent_links FOR INSERT
WITH CHECK (auth.uid() = parent_id AND has_role(auth.uid(), 'parent'));

CREATE POLICY "Students can approve/reject links"
ON public.student_parent_links FOR UPDATE
USING (auth.uid() = student_id);

CREATE POLICY "Admins can manage all links"
ON public.student_parent_links FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Email notifications policies
CREATE POLICY "Users can view their notifications"
ON public.email_notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
ON public.email_notifications FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can manage notifications"
ON public.email_notifications FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Enable realtime for attendance tracking
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance_records;
ALTER PUBLICATION supabase_realtime ADD TABLE public.student_parent_links;