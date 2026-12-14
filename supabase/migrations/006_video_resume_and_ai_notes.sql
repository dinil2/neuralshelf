-- Add exact-second resume position and AI-generated transcript notes to youtube_lessons
-- Allow 'video_note' kind in notes_highlights so full video notes appear cleanly in the Notes tab

ALTER TABLE public.youtube_lessons
  ADD COLUMN IF NOT EXISTS last_position_seconds integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ai_notes text NOT NULL DEFAULT '';

ALTER TABLE public.notes_highlights
  DROP CONSTRAINT IF EXISTS notes_highlights_kind_check;

ALTER TABLE public.notes_highlights
  ADD CONSTRAINT notes_highlights_kind_check
  CHECK (kind IN ('note', 'highlight', 'bookmark', 'parked_thought', 'video_note'));
