-- 1. Leaderboard snapshots: remove public read access
DROP POLICY IF EXISTS "Anyone can view snapshots" ON public.leaderboard_snapshots;

CREATE POLICY "Users can view own snapshots"
  ON public.leaderboard_snapshots FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Staff can view all snapshots"
  ON public.leaderboard_snapshots FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'teacher'::app_role) OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Parents can view linked student snapshots"
  ON public.leaderboard_snapshots FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.student_parent_links spl
    WHERE spl.student_id = leaderboard_snapshots.user_id
      AND spl.parent_id = auth.uid()
      AND spl.status = 'approved'
  ));

REVOKE ALL ON public.leaderboard_snapshots FROM anon;

-- 2. Lock down sensitive user tables to authenticated users only
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.student_parent_links FROM anon;
REVOKE ALL ON public.user_roles FROM anon;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Parents can view their links" ON public.student_parent_links;
CREATE POLICY "Parents can view their links"
  ON public.student_parent_links FOR SELECT TO authenticated
  USING (auth.uid() = parent_id);

DROP POLICY IF EXISTS "Students can view links to them" ON public.student_parent_links;
CREATE POLICY "Students can view links to them"
  ON public.student_parent_links FOR SELECT TO authenticated
  USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "Parents can request links" ON public.student_parent_links;
CREATE POLICY "Parents can request links"
  ON public.student_parent_links FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = parent_id AND public.has_role(auth.uid(), 'parent'::app_role));

DROP POLICY IF EXISTS "Students can approve/reject links" ON public.student_parent_links;
CREATE POLICY "Students can approve/reject links"
  ON public.student_parent_links FOR UPDATE TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 3. Server-side verified badge awarding (replaces client INSERT blocked by RLS)
CREATE OR REPLACE FUNCTION public.award_badge_if_earned(p_badge_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_badge public.achievement_badges;
  v_progress numeric := 0;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_badge FROM public.achievement_badges WHERE id = p_badge_id;
  IF v_badge.id IS NULL THEN
    RETURN false;
  END IF;

  IF EXISTS (SELECT 1 FROM public.user_badges WHERE user_id = v_user AND badge_id = p_badge_id) THEN
    RETURN false;
  END IF;

  IF v_badge.requirement_type = 'courses_completed' THEN
    SELECT count(*) INTO v_progress FROM public.course_enrollments
      WHERE user_id = v_user AND completed_at IS NOT NULL;
  ELSIF v_badge.requirement_type = 'lessons_completed' THEN
    SELECT count(*) INTO v_progress FROM public.lesson_progress
      WHERE user_id = v_user AND completed = true;
  ELSIF v_badge.requirement_type = 'quizzes_completed' THEN
    SELECT count(*) INTO v_progress FROM public.quiz_attempts
      WHERE user_id = v_user AND status = 'completed';
  ELSIF v_badge.requirement_type = 'perfect_quizzes' THEN
    SELECT count(*) INTO v_progress FROM public.quiz_attempts
      WHERE user_id = v_user AND status = 'completed' AND score = 100;
  ELSIF v_badge.requirement_type = 'quiz_avg_score' THEN
    SELECT coalesce(avg(coalesce(score, 0)), 0) INTO v_progress FROM public.quiz_attempts
      WHERE user_id = v_user AND status = 'completed';
  ELSIF v_badge.requirement_type = 'assignment_avg_score' THEN
    SELECT coalesce(avg((coalesce(s.score, 0)::numeric / coalesce(nullif(a.max_score, 0), 100)) * 100), 0)
      INTO v_progress
      FROM public.assignment_submissions s
      JOIN public.assignments a ON a.id = s.assignment_id
      WHERE s.user_id = v_user AND s.score IS NOT NULL;
  ELSE
    RETURN false;
  END IF;

  IF v_progress < v_badge.requirement_value THEN
    RETURN false;
  END IF;

  INSERT INTO public.user_badges (user_id, badge_id) VALUES (v_user, p_badge_id)
    ON CONFLICT DO NOTHING;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.award_badge_if_earned(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.award_badge_if_earned(uuid) TO authenticated;

-- 4. Instructors may only read submissions for assignments in their own courses
DROP POLICY IF EXISTS "Instructors can view course submissions" ON storage.objects;
CREATE POLICY "Instructors can view their course submissions"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'assignment-submissions'
  AND EXISTS (
    SELECT 1
    FROM public.assignments a
    JOIN public.courses c ON c.id = a.course_id
    WHERE a.id::text = (storage.foldername(name))[2]
      AND c.instructor_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all submissions"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'assignment-submissions'
  AND public.has_role(auth.uid(), 'admin'::app_role)
);