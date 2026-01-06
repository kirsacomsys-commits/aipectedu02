-- Enable realtime for discussions table
ALTER PUBLICATION supabase_realtime ADD TABLE public.discussions;

-- Enable realtime for discussion_replies table
ALTER PUBLICATION supabase_realtime ADD TABLE public.discussion_replies;