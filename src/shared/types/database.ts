import type { LessonBlock } from "./blocks";

export type TrackStage =
  | "foundations"
  | "systems"
  | "core_ml"
  | "deep_learning"
  | "ai_engineering";

export interface Book {
  id: string;
  user_id: string;
  title: string;
  author: string;
  filename: string;
  storage_path: string | null;
  page_count: number;
  chapter_count: number;
  difficulty: number;
  track: TrackStage;
  accent_color: string;
  summary: string;
  prerequisites: string[];
  main_topics: string[];
  audience: string;
  reading_order: number;
  is_optional_side_track: boolean;
  status: "pending" | "processing" | "ready" | "error";
  created_at: string;
}

export interface CoverageItem {
  heading: string;
  status: "covered" | "partial" | "missing";
  lessonSlug?: string;
}

export interface Chapter {
  id: string;
  user_id: string;
  book_id: string;
  chapter_number: number;
  part_title: string | null;
  title: string;
  start_page: number;
  end_page: number;
  headings: string[];
  coverage_report: {
    items: CoverageItem[];
    coverage_pct: number;
  };
  coverage_status: "pending" | "partial" | "clean";
  status: "pending" | "processing" | "ready" | "error";
}

export interface Lesson {
  id: string;
  user_id: string;
  book_id: string;
  chapter_id: string;
  lesson_order: number;
  slug: string;
  title: string;
  tldr: string;
  why_it_matters: string;
  estimated_minutes: number;
  start_page: number;
  end_page: number;
  blocks: LessonBlock[];
  covered_headings: string[];
  created_at: string;
}

export interface Concept {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  short_definition: string;
  detailed_explanation: string;
  category: string;
  difficulty: number;
  primary_book_id: string | null;
  primary_lesson_id: string | null;
}

export interface ConceptLink {
  id: string;
  user_id: string;
  source_concept_id: string;
  target_concept_id: string;
  relationship: "prerequisite" | "related" | "equivalent" | "reinforces" | "part_of";
  note: string;
}

export interface ReadingPathItem {
  id: string;
  book_id: string;
  lesson_id: string | null;
  stage: TrackStage;
  position: number;
  reason: string;
  is_merged_duplicate: boolean;
  canonical_lesson_id: string | null;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  book_id: string;
  lesson_id: string;
  status: "not_started" | "in_progress" | "completed";
  last_block_index: number;
  quiz_score: number | null;
  quiz_total: number | null;
  xp_earned: number;
  completed_at: string | null;
  updated_at: string;
}

export interface Flashcard {
  id: string;
  book_id: string;
  chapter_id: string;
  lesson_id: string;
  front: string;
  back: string;
  hint: string | null;
  tags: string[];
}

export interface QuizQuestion {
  id: string;
  book_id: string;
  chapter_id: string;
  lesson_id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  difficulty: number;
}

export interface ReviewSchedule {
  id: string;
  flashcard_id: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  next_review_at: string;
  last_reviewed_at: string | null;
}

export interface NoteHighlight {
  id: string;
  book_id: string | null;
  lesson_id: string | null;
  block_id: string | null;
  kind: "note" | "highlight" | "bookmark" | "parked_thought" | "video_note";
  content: string;
  highlight_text: string | null;
  color: string;
  created_at: string;
}

export interface ProcessingJob {
  id: string;
  book_id: string;
  chapter_id: string | null;
  chapter_number: number;
  chapter_title: string;
  status: "queued" | "processing" | "completed" | "failed";
  progress_pct: number;
  message: string;
  error_message: string | null;
  attempts: number;
  updated_at: string;
}

export interface UserPreferences {
  user_id: string;
  theme: "dark" | "light";
  font_size: "sm" | "md" | "lg" | "xl";
  line_spacing: "normal" | "relaxed" | "loose";
  content_width: "narrow" | "medium" | "wide";
  dyslexia_font: boolean;
  bionic_reading: boolean;
  reduce_motion: boolean;
  pomodoro_work_min: number;
  pomodoro_break_min: number;
  daily_goal_lessons: number;
  xp_total: number;
  level: number;
  active_days: string[];
  frozen_days?: string[];
  last_study_date: string | null;
}

export interface SearchResult {
  result_type: "lesson" | "concept";
  id: string;
  title: string;
  snippet: string;
  book_id: string | null;
  lesson_id: string | null;
  rank: number;
}

export interface YouTubeLesson {
  id: string;
  user_id: string;
  video_id: string;
  url: string;
  title: string;
  channel: string;
  track: TrackStage;
  notes: string;
  ai_notes: string;
  last_position_seconds: number;
  status: "to_watch" | "watching" | "completed";
  created_at: string;
  updated_at: string;
}
