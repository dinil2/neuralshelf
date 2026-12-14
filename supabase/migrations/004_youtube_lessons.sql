-- Distraction-Free YouTube Lessons table (private per-user via RLS)

CREATE TABLE IF NOT EXISTS public.youtube_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  video_id text NOT NULL,
  url text NOT NULL,
  title text NOT NULL,
  channel text NOT NULL DEFAULT '',
  track text NOT NULL DEFAULT 'ai_engineering' CHECK (track IN ('foundations', 'core_ml', 'deep_learning', 'ai_engineering', 'systems')),
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'to_watch' CHECK (status IN ('to_watch', 'watching', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_yt_lessons_user ON public.youtube_lessons(user_id, created_at DESC);

ALTER TABLE public.youtube_lessons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "owner_all_youtube_lessons" ON public.youtube_lessons;
CREATE POLICY "owner_all_youtube_lessons" ON public.youtube_lessons
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
