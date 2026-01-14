-- Create table for student link codes
CREATE TABLE public.student_link_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id uuid NOT NULL,
  code text NOT NULL UNIQUE,
  expires_at timestamp with time zone NOT NULL,
  used_at timestamp with time zone,
  used_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.student_link_codes ENABLE ROW LEVEL SECURITY;

-- Students can view and manage their own codes
CREATE POLICY "Students can view their codes"
ON public.student_link_codes
FOR SELECT
USING (auth.uid() = student_id);

CREATE POLICY "Students can create codes"
ON public.student_link_codes
FOR INSERT
WITH CHECK (auth.uid() = student_id AND has_role(auth.uid(), 'student'::app_role));

CREATE POLICY "Students can delete their codes"
ON public.student_link_codes
FOR DELETE
USING (auth.uid() = student_id);

-- Parents can view codes to validate them (but only unused ones)
CREATE POLICY "Parents can view valid codes"
ON public.student_link_codes
FOR SELECT
USING (has_role(auth.uid(), 'parent'::app_role) AND used_at IS NULL AND expires_at > now());

-- Parents can update codes when using them
CREATE POLICY "Parents can use codes"
ON public.student_link_codes
FOR UPDATE
USING (has_role(auth.uid(), 'parent'::app_role) AND used_at IS NULL AND expires_at > now())
WITH CHECK (used_by = auth.uid());

-- Admins can manage all codes
CREATE POLICY "Admins can manage all codes"
ON public.student_link_codes
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));