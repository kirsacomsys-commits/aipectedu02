-- Add column to track parent email notifications
ALTER TABLE public.student_link_codes 
ADD COLUMN sent_to_email text DEFAULT NULL;