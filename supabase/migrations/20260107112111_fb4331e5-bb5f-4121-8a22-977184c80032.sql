-- Fix overly permissive INSERT policy for user_badges
-- Only allow admins to award badges (can be done via edge function with service role)
DROP POLICY "System can award badges" ON public.user_badges;

CREATE POLICY "Admins can award badges" ON public.user_badges
  FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can manage all badges" ON public.user_badges
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));