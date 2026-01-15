-- Add max_uses and use_count columns to student_link_codes
ALTER TABLE public.student_link_codes 
ADD COLUMN max_uses integer DEFAULT NULL,
ADD COLUMN use_count integer DEFAULT 0 NOT NULL;