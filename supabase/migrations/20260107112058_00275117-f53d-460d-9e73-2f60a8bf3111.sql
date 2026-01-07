-- Create leaderboard snapshots table
CREATE TABLE public.leaderboard_snapshots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  snapshot_type TEXT NOT NULL CHECK (snapshot_type IN ('weekly', 'monthly')),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  overall_score NUMERIC(5,2) DEFAULT 0,
  quiz_avg NUMERIC(5,2) DEFAULT 0,
  completion_rate NUMERIC(5,2) DEFAULT 0,
  assignment_avg NUMERIC(5,2) DEFAULT 0,
  rank INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create achievement badges definitions
CREATE TABLE public.achievement_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('performance', 'consistency', 'milestone')),
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user earned badges
CREATE TABLE public.user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_id UUID NOT NULL REFERENCES public.achievement_badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

-- Enable RLS
ALTER TABLE public.leaderboard_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievement_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- RLS policies for leaderboard_snapshots
CREATE POLICY "Anyone can view snapshots" ON public.leaderboard_snapshots
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage snapshots" ON public.leaderboard_snapshots
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for achievement_badges
CREATE POLICY "Anyone can view badges" ON public.achievement_badges
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage badges" ON public.achievement_badges
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for user_badges
CREATE POLICY "Users can view all earned badges" ON public.user_badges
  FOR SELECT USING (true);

CREATE POLICY "System can award badges" ON public.user_badges
  FOR INSERT WITH CHECK (true);

-- Insert default achievement badges
INSERT INTO public.achievement_badges (name, description, icon, category, requirement_type, requirement_value) VALUES
  ('Quiz Master', 'Achieve 90%+ average on quizzes', '🎯', 'performance', 'quiz_avg', 90),
  ('Perfect Score', 'Score 100% on any quiz', '💯', 'performance', 'perfect_quiz', 1),
  ('Course Champion', 'Complete 5 courses', '🏆', 'milestone', 'courses_completed', 5),
  ('First Steps', 'Complete your first course', '🎓', 'milestone', 'courses_completed', 1),
  ('Consistent Learner', 'Maintain top 10 for 4 weeks', '⭐', 'consistency', 'weeks_top_10', 4),
  ('Rising Star', 'Reach top 3 on leaderboard', '🌟', 'performance', 'top_rank', 3),
  ('Assignment Ace', 'Score 95%+ on 10 assignments', '📝', 'performance', 'high_assignments', 10),
  ('Dedicated Student', 'Active for 30 days', '📚', 'milestone', 'active_days', 30);