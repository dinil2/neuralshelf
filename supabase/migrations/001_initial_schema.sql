-- NeuralShelf Initial Database Schema
-- Private personal learning platform with RLS on every table, FTS, and private PDF storage.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. BOOKS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text NOT NULL DEFAULT 'Unknown',
  filename text NOT NULL,
  storage_path text,
  page_count integer NOT NULL DEFAULT 0,
  chapter_count integer NOT NULL DEFAULT 0,
  difficulty numeric(2,1) NOT NULL DEFAULT 3.0 CHECK (difficulty >= 1 AND difficulty <= 5),
  track text NOT NULL DEFAULT 'foundations' CHECK (track IN ('foundations', 'core_ml', 'deep_learning', 'ai_engineering', 'systems')),
  accent_color text NOT NULL DEFAULT '#2DD4BF',
  summary text NOT NULL DEFAULT '',
  prerequisites text[] NOT NULL DEFAULT '{}',
  main_topics text[] NOT NULL DEFAULT '{}',
  audience text NOT NULL DEFAULT '',
  reading_order integer NOT NULL DEFAULT 100,
  is_optional_side_track boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'ready' CHECK (status IN ('pending', 'processing', 'ready', 'error')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_books_user_order ON public.books(user_id, reading_order);

-- ============================================================================
-- 2. CHAPTERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.chapters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_number integer NOT NULL,
  part_title text,
  title text NOT NULL,
  start_page integer NOT NULL DEFAULT 1,
  end_page integer NOT NULL DEFAULT 1,
  headings jsonb NOT NULL DEFAULT '[]'::jsonb,
  coverage_report jsonb NOT NULL DEFAULT '{"items":[],"coverage_pct":0}'::jsonb,
  coverage_status text NOT NULL DEFAULT 'pending' CHECK (coverage_status IN ('pending', 'partial', 'clean')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready', 'error')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (book_id, chapter_number)
);

CREATE INDEX IF NOT EXISTS idx_chapters_book ON public.chapters(book_id, chapter_number);

-- ============================================================================
-- 3. LESSONS (Typed JSON Blocks + Full-Text Search)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_order integer NOT NULL DEFAULT 1,
  slug text NOT NULL,
  title text NOT NULL,
  tldr text NOT NULL,
  why_it_matters text NOT NULL,
  estimated_minutes integer NOT NULL DEFAULT 5 CHECK (estimated_minutes >= 1 AND estimated_minutes <= 30),
  start_page integer NOT NULL DEFAULT 1,
  end_page integer NOT NULL DEFAULT 1,
  blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
  covered_headings text[] NOT NULL DEFAULT '{}',
  plain_text_index text NOT NULL DEFAULT '',
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(tldr, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(why_it_matters, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(plain_text_index, '')), 'D')
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (chapter_id, lesson_order)
);

CREATE INDEX IF NOT EXISTS idx_lessons_chapter ON public.lessons(chapter_id, lesson_order);
CREATE INDEX IF NOT EXISTS idx_lessons_book ON public.lessons(book_id);
CREATE INDEX IF NOT EXISTS idx_lessons_fts ON public.lessons USING GIN (search_vector);

-- ============================================================================
-- 4. CONCEPTS (Glossary + Concept Map Nodes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.concepts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  short_definition text NOT NULL,
  detailed_explanation text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  difficulty integer NOT NULL DEFAULT 2 CHECK (difficulty >= 1 AND difficulty <= 5),
  primary_book_id uuid REFERENCES public.books(id) ON DELETE SET NULL,
  primary_lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(short_definition, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(detailed_explanation, '')), 'C')
  ) STORED,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_concepts_fts ON public.concepts USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_concepts_user ON public.concepts(user_id);

-- ============================================================================
-- 5. CONCEPT LINKS (Cross-book Concept Map Edges)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.concept_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_concept_id uuid NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  target_concept_id uuid NOT NULL REFERENCES public.concepts(id) ON DELETE CASCADE,
  relationship text NOT NULL DEFAULT 'related' CHECK (relationship IN ('prerequisite', 'related', 'equivalent', 'reinforces', 'part_of')),
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_concept_id, target_concept_id, relationship)
);

CREATE INDEX IF NOT EXISTS idx_concept_links_user ON public.concept_links(user_id);

-- ============================================================================
-- 6. READING PATH (Guided Roadmap & Overlap Deduplication)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reading_path (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  stage text NOT NULL CHECK (stage IN ('foundations', 'core_ml', 'deep_learning', 'ai_engineering', 'systems')),
  position integer NOT NULL,
  reason text NOT NULL DEFAULT '',
  is_merged_duplicate boolean NOT NULL DEFAULT false,
  canonical_lesson_id uuid REFERENCES public.lessons(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reading_path_user_pos ON public.reading_path(user_id, position);

-- ============================================================================
-- 7. PROGRESS (Resume to exact block + XP + Quiz Score)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  last_block_index integer NOT NULL DEFAULT 0,
  quiz_score integer,
  quiz_total integer,
  xp_earned integer NOT NULL DEFAULT 0,
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_progress_user_updated ON public.progress(user_id, updated_at DESC);

-- ============================================================================
-- 8. FLASHCARDS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.flashcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  front text NOT NULL,
  back text NOT NULL,
  hint text,
  tags text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_flashcards_lesson ON public.flashcards(lesson_id);

-- ============================================================================
-- 9. QUIZ QUESTIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_id uuid NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  question text NOT NULL,
  options jsonb NOT NULL,
  correct_index integer NOT NULL,
  explanation text NOT NULL,
  difficulty integer NOT NULL DEFAULT 2 CHECK (difficulty >= 1 AND difficulty <= 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quiz_lesson ON public.quiz_questions(lesson_id);

-- ============================================================================
-- 10. REVIEW SCHEDULE (SM-2 Spaced Repetition)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.review_schedule (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flashcard_id uuid NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
  ease_factor numeric(4,2) NOT NULL DEFAULT 2.50,
  interval_days integer NOT NULL DEFAULT 0,
  repetitions integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  next_review_at timestamptz NOT NULL DEFAULT now(),
  last_reviewed_at timestamptz,
  UNIQUE (user_id, flashcard_id)
);

CREATE INDEX IF NOT EXISTS idx_review_due ON public.review_schedule(user_id, next_review_at);

-- ============================================================================
-- 11. NOTES, HIGHLIGHTS, BOOKMARKS & PARKED THOUGHTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.notes_highlights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid REFERENCES public.books(id) ON DELETE CASCADE,
  lesson_id uuid REFERENCES public.lessons(id) ON DELETE CASCADE,
  block_id text,
  kind text NOT NULL DEFAULT 'note' CHECK (kind IN ('note', 'highlight', 'bookmark', 'parked_thought')),
  content text NOT NULL DEFAULT '',
  highlight_text text,
  color text NOT NULL DEFAULT '#F5B642',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notes_user_lesson ON public.notes_highlights(user_id, lesson_id);

-- ============================================================================
-- 12. PROCESSING JOBS (Upload Queue + Realtime Progress)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.processing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  chapter_id uuid REFERENCES public.chapters(id) ON DELETE CASCADE,
  chapter_number integer NOT NULL,
  chapter_title text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
  progress_pct integer NOT NULL DEFAULT 0 CHECK (progress_pct >= 0 AND progress_pct <= 100),
  message text NOT NULL DEFAULT 'Queued for processing',
  error_message text,
  attempts integer NOT NULL DEFAULT 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_jobs_book ON public.processing_jobs(book_id, chapter_number);

-- ============================================================================
-- 13. USER PREFERENCES & NON-PUNISHING STREAK / XP
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  theme text NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
  font_size text NOT NULL DEFAULT 'md' CHECK (font_size IN ('sm', 'md', 'lg', 'xl')),
  line_spacing text NOT NULL DEFAULT 'relaxed' CHECK (line_spacing IN ('normal', 'relaxed', 'loose')),
  content_width text NOT NULL DEFAULT 'medium' CHECK (content_width IN ('narrow', 'medium', 'wide')),
  dyslexia_font boolean NOT NULL DEFAULT false,
  bionic_reading boolean NOT NULL DEFAULT false,
  reduce_motion boolean NOT NULL DEFAULT false,
  pomodoro_work_min integer NOT NULL DEFAULT 15,
  pomodoro_break_min integer NOT NULL DEFAULT 5,
  daily_goal_lessons integer NOT NULL DEFAULT 2,
  xp_total integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  active_days text[] NOT NULL DEFAULT '{}',
  last_study_date date,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 14. TUTOR RATE LIMITS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.tutor_rate_limits (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  window_start timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0
);

-- ============================================================================
-- ROW LEVEL SECURITY (Private owner-only access on EVERY table)
-- ============================================================================
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'books', 'chapters', 'lessons', 'concepts', 'concept_links',
    'reading_path', 'progress', 'flashcards', 'quiz_questions',
    'review_schedule', 'notes_highlights', 'processing_jobs',
    'user_preferences', 'tutor_rate_limits'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "owner_all_%I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "owner_all_%I" ON public.%I FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ============================================================================
-- PRIVATE STORAGE BUCKET FOR COPYRIGHTED PDFs
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('books', 'books', false, 104857600, ARRAY['application/pdf'])
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "owner_books_storage_all" ON storage.objects;
CREATE POLICY "owner_books_storage_all" ON storage.objects
  FOR ALL
  USING (bucket_id = 'books' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'books' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================================================
-- FULL-TEXT SEARCH RPC ACROSS LESSONS & CONCEPTS
-- ============================================================================
CREATE OR REPLACE FUNCTION public.search_library(query_text text, max_results integer DEFAULT 20)
RETURNS TABLE (
  result_type text,
  id uuid,
  title text,
  snippet text,
  book_id uuid,
  lesson_id uuid,
  rank real
)
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
  tsq tsquery;
BEGIN
  tsq := websearch_to_tsquery('english', query_text);
  RETURN QUERY
  (
    SELECT
      'lesson'::text AS result_type,
      l.id,
      l.title,
      ts_headline('english', coalesce(l.tldr || ' ' || l.plain_text_index, ''), tsq, 'MaxWords=28, MinWords=10') AS snippet,
      l.book_id,
      l.id AS lesson_id,
      ts_rank(l.search_vector, tsq) AS rank
    FROM public.lessons l
    WHERE l.user_id = auth.uid()
      AND l.search_vector @@ tsq
  )
  UNION ALL
  (
    SELECT
      'concept'::text AS result_type,
      c.id,
      c.name AS title,
      c.short_definition AS snippet,
      c.primary_book_id AS book_id,
      c.primary_lesson_id AS lesson_id,
      ts_rank(c.search_vector, tsq) AS rank
    FROM public.concepts c
    WHERE c.user_id = auth.uid()
      AND c.search_vector @@ tsq
  )
  ORDER BY rank DESC
  LIMIT max_results;
END;
$$;

-- ============================================================================
-- ENABLE REALTIME FOR UPLOAD PROGRESS & LIVE LIBRARY UPDATES
-- ============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.processing_jobs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.books;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chapters;
