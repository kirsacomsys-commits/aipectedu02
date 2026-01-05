-- Create discussions table for course forums
CREATE TABLE public.discussions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_pinned BOOLEAN DEFAULT false,
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create discussion replies table
CREATE TABLE public.discussion_replies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  is_answer BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quizzes table
CREATE TABLE public.quizzes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  time_limit_minutes INTEGER,
  max_attempts INTEGER DEFAULT 1,
  passing_score INTEGER DEFAULT 70,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz questions table
CREATE TABLE public.quiz_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  question_type TEXT NOT NULL DEFAULT 'multiple_choice',
  question_text TEXT NOT NULL,
  options JSONB DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL,
  points INTEGER DEFAULT 1,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create quiz attempts table
CREATE TABLE public.quiz_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  submitted_at TIMESTAMP WITH TIME ZONE,
  score INTEGER,
  answers JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'in_progress'
);

-- Enable RLS on all tables
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Discussions policies
CREATE POLICY "Enrolled users can view discussions"
  ON public.discussions FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM course_enrollments WHERE user_id = auth.uid() AND course_id = discussions.course_id)
    OR EXISTS (SELECT 1 FROM courses WHERE id = discussions.course_id AND instructor_id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Enrolled users can create discussions"
  ON public.discussions FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND (
      EXISTS (SELECT 1 FROM course_enrollments WHERE user_id = auth.uid() AND course_id = discussions.course_id)
      OR EXISTS (SELECT 1 FROM courses WHERE id = discussions.course_id AND instructor_id = auth.uid())
    )
  );

CREATE POLICY "Users can update their own discussions"
  ON public.discussions FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Instructors can manage discussions"
  ON public.discussions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM courses WHERE id = discussions.course_id AND instructor_id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  );

-- Discussion replies policies
CREATE POLICY "Enrolled users can view replies"
  ON public.discussion_replies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM discussions d
      JOIN course_enrollments ce ON ce.course_id = d.course_id
      WHERE d.id = discussion_replies.discussion_id AND ce.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM discussions d
      JOIN courses c ON c.id = d.course_id
      WHERE d.id = discussion_replies.discussion_id AND c.instructor_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Enrolled users can create replies"
  ON public.discussion_replies FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own replies"
  ON public.discussion_replies FOR UPDATE
  USING (auth.uid() = user_id);

-- Quizzes policies
CREATE POLICY "Enrolled users can view published quizzes"
  ON public.quizzes FOR SELECT
  USING (
    (is_published = true AND EXISTS (SELECT 1 FROM course_enrollments WHERE user_id = auth.uid() AND course_id = quizzes.course_id))
    OR EXISTS (SELECT 1 FROM courses WHERE id = quizzes.course_id AND instructor_id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Instructors can manage quizzes"
  ON public.quizzes FOR ALL
  USING (
    EXISTS (SELECT 1 FROM courses WHERE id = quizzes.course_id AND instructor_id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  );

-- Quiz questions policies
CREATE POLICY "Users can view questions for accessible quizzes"
  ON public.quiz_questions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM quizzes q
      JOIN course_enrollments ce ON ce.course_id = q.course_id
      WHERE q.id = quiz_questions.quiz_id AND q.is_published = true AND ce.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM quizzes q
      JOIN courses c ON c.id = q.course_id
      WHERE q.id = quiz_questions.quiz_id AND c.instructor_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Instructors can manage quiz questions"
  ON public.quiz_questions FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM quizzes q
      JOIN courses c ON c.id = q.course_id
      WHERE q.id = quiz_questions.quiz_id AND c.instructor_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin')
  );

-- Quiz attempts policies
CREATE POLICY "Users can view their own attempts"
  ON public.quiz_attempts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own attempts"
  ON public.quiz_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own attempts"
  ON public.quiz_attempts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Instructors can view course attempts"
  ON public.quiz_attempts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM quizzes q
      JOIN courses c ON c.id = q.course_id
      WHERE q.id = quiz_attempts.quiz_id AND c.instructor_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin')
  );

-- Create triggers for updated_at
CREATE TRIGGER update_discussions_updated_at
  BEFORE UPDATE ON public.discussions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_discussion_replies_updated_at
  BEFORE UPDATE ON public.discussion_replies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quizzes_updated_at
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();