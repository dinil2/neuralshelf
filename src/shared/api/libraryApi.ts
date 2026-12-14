import { supabase } from "@/shared/lib/supabase";
import type {
  Book,
  Chapter,
  Concept,
  ConceptLink,
  Flashcard,
  Lesson,
  LessonProgress,
  NoteHighlight,
  ProcessingJob,
  QuizQuestion,
  ReadingPathItem,
  ReviewSchedule,
  SearchResult,
  TrackStage,
  UserPreferences,
  YouTubeLesson,
} from "@/shared/types/database";
import { calculateNextReview, type ReviewRating } from "@/shared/lib/sm2";
import { reconcileMonthlyFreezes } from "@/shared/lib/streak";

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function fetchBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .order("reading_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Book[];
}

export async function fetchBookById(bookId: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", bookId)
    .maybeSingle();
  if (error) throw error;
  return data as Book | null;
}

export async function fetchChaptersByBook(bookId: string): Promise<Chapter[]> {
  const { data, error } = await supabase
    .from("chapters")
    .select("*")
    .eq("book_id", bookId)
    .order("chapter_number", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Chapter[];
}

export async function fetchAllChapters(): Promise<Chapter[]> {
  const { data, error } = await supabase
    .from("chapters")
    .select("*")
    .order("chapter_number", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Chapter[];
}

export async function fetchLessonsByBook(bookId: string): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("book_id", bookId)
    .order("lesson_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Lesson[];
}

export async function fetchAllLessons(): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .order("lesson_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Lesson[];
}

export async function fetchLessonById(lessonId: string): Promise<Lesson | null> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", lessonId)
    .maybeSingle();
  if (error) throw error;
  return data as Lesson | null;
}

export async function fetchLessonQuiz(lessonId: string): Promise<QuizQuestion[]> {
  const { data, error } = await supabase
    .from("quiz_questions")
    .select("*")
    .eq("lesson_id", lessonId);
  if (error) throw error;
  return (data ?? []) as QuizQuestion[];
}

export async function fetchLessonFlashcards(lessonId: string): Promise<Flashcard[]> {
  const { data, error } = await supabase
    .from("flashcards")
    .select("*")
    .eq("lesson_id", lessonId);
  if (error) throw error;
  return (data ?? []) as Flashcard[];
}

export async function fetchAllProgress(): Promise<LessonProgress[]> {
  const { data, error } = await supabase
    .from("progress")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as LessonProgress[];
}

export async function upsertLessonProgress(input: {
  bookId: string;
  lessonId: string;
  status: "not_started" | "in_progress" | "completed";
  lastBlockIndex: number;
  quizScore?: number;
  quizTotal?: number;
  xpEarned?: number;
}): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const payload: Record<string, unknown> = {
    user_id: user.id,
    book_id: input.bookId,
    lesson_id: input.lessonId,
    status: input.status,
    last_block_index: input.lastBlockIndex,
    updated_at: new Date().toISOString(),
  };

  if (input.quizScore !== undefined) payload.quiz_score = input.quizScore;
  if (input.quizTotal !== undefined) payload.quiz_total = input.quizTotal;
  if (input.xpEarned !== undefined) payload.xp_earned = input.xpEarned;
  if (input.status === "completed") payload.completed_at = new Date().toISOString();

  const { error } = await supabase
    .from("progress")
    .upsert(payload, { onConflict: "user_id,lesson_id" });
  if (error) throw error;

  // Update non-punishing streak & XP in user_preferences when completing a lesson
  if (input.status === "completed") {
    await recordStudyActivity(input.xpEarned ?? 50);
  }
}

export async function fetchUserPreferences(): Promise<UserPreferences | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return data as UserPreferences | null;
}

export async function recordStudyActivity(xpGain: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const existing = await fetchUserPreferences();

  const prevDays = existing?.active_days ?? [];
  const prevFrozen = existing?.frozen_days ?? [];
  const reconciled = reconcileMonthlyFreezes(prevDays, prevFrozen, now);

  const nextDays = prevDays.includes(today) ? prevDays : [...prevDays, today];
  const nextXp = (existing?.xp_total ?? 0) + xpGain;
  const nextLevel = Math.floor(nextXp / 250) + 1;

  await supabase.from("user_preferences").upsert({
    user_id: user.id,
    xp_total: nextXp,
    level: nextLevel,
    active_days: nextDays,
    frozen_days: reconciled.frozenDays,
    last_study_date: today,
    updated_at: now.toISOString(),
  });
}

/**
 * Ensures visiting the app today:
 * 1) Automatically applies any monthly Duolingo-style Streak Freezes (3/month) to missed days,
 * 2) Unfreezes the streak and lights today's flame when you arrive,
 * 3) Grants a +10 XP daily check-in bonus once per day.
 */
export async function recordDailyVisit(): Promise<{
  isFirstVisitToday: boolean;
  activeDays: string[];
  frozenDays: string[];
  unfrozenToday: boolean;
}> {
  const user = await getCurrentUser();
  if (!user) {
    return { isFirstVisitToday: false, activeDays: [], frozenDays: [], unfrozenToday: false };
  }
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const existing = await fetchUserPreferences();
  const prevDays = existing?.active_days ?? [];
  const prevFrozen = existing?.frozen_days ?? [];

  if (prevDays.includes(today)) {
    return {
      isFirstVisitToday: false,
      activeDays: prevDays,
      frozenDays: prevFrozen,
      unfrozenToday: false,
    };
  }

  const reconciled = reconcileMonthlyFreezes(prevDays, prevFrozen, now);
  const nextDays = [...prevDays, today];
  const nextXp = (existing?.xp_total ?? 0) + 10;
  const nextLevel = Math.floor(nextXp / 250) + 1;

  await supabase.from("user_preferences").upsert({
    user_id: user.id,
    xp_total: nextXp,
    level: nextLevel,
    active_days: nextDays,
    frozen_days: reconciled.frozenDays,
    last_study_date: today,
    updated_at: now.toISOString(),
  });

  return {
    isFirstVisitToday: true,
    activeDays: nextDays,
    frozenDays: reconciled.frozenDays,
    unfrozenToday: reconciled.newlyFrozen.length > 0 && !reconciled.streakBroken,
  };
}

export async function fetchConcepts(): Promise<Concept[]> {
  const { data, error } = await supabase
    .from("concepts")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Concept[];
}

export async function fetchConceptLinks(): Promise<ConceptLink[]> {
  const { data, error } = await supabase.from("concept_links").select("*");
  if (error) throw error;
  return (data ?? []) as ConceptLink[];
}

export async function fetchReadingPath(): Promise<ReadingPathItem[]> {
  const { data, error } = await supabase
    .from("reading_path")
    .select("*")
    .order("position", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ReadingPathItem[];
}

export async function fetchDueReviewCards(): Promise<
  Array<{ card: Flashcard; schedule: ReviewSchedule | null }>
> {
  const { data: cards, error: cErr } = await supabase.from("flashcards").select("*");
  if (cErr) throw cErr;
  const { data: schedules, error: sErr } = await supabase.from("review_schedule").select("*");
  if (sErr) throw sErr;
  const { data: prog } = await supabase
    .from("progress")
    .select("lesson_id")
    .eq("status", "completed");

  const completedLessonIds = new Set((prog ?? []).map((p) => p.lesson_id));
  const schedMap = new Map((schedules ?? []).map((s) => [s.flashcard_id, s as ReviewSchedule]));
  const now = Date.now();

  const allCards = (cards ?? []) as Flashcard[];
  // Prioritize cards from completed lessons; if none completed yet, show first batch so user can practice immediately
  const eligible =
    completedLessonIds.size > 0
      ? allCards.filter((c) => completedLessonIds.has(c.lesson_id))
      : allCards.slice(0, 20);

  return eligible
    .map((card) => ({ card, schedule: schedMap.get(card.id) ?? null }))
    .filter(({ schedule }) => !schedule || new Date(schedule.next_review_at).getTime() <= now);
}

export async function submitFlashcardReview(
  flashcardId: string,
  prev: ReviewSchedule | null,
  rating: ReviewRating
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const next = calculateNextReview(
    {
      ease_factor: prev?.ease_factor ?? 2.5,
      interval_days: prev?.interval_days ?? 0,
      repetitions: prev?.repetitions ?? 0,
      lapses: prev?.lapses ?? 0,
    },
    rating
  );

  const { error } = await supabase.from("review_schedule").upsert(
    {
      user_id: user.id,
      flashcard_id: flashcardId,
      ...next,
      last_reviewed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,flashcard_id" }
  );
  if (error) throw error;
}

export async function fetchNotes(lessonId?: string): Promise<NoteHighlight[]> {
  let q = supabase
    .from("notes_highlights")
    .select("*")
    .order("created_at", { ascending: false });
  if (lessonId) q = q.eq("lesson_id", lessonId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as NoteHighlight[];
}

export async function createNote(input: {
  bookId?: string | null;
  lessonId?: string | null;
  blockId?: string | null;
  kind: "note" | "highlight" | "bookmark" | "parked_thought" | "video_note";
  content: string;
  highlightText?: string;
  color?: string;
}): Promise<NoteHighlight> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("notes_highlights")
    .insert({
      user_id: user.id,
      book_id: input.bookId ?? null,
      lesson_id: input.lessonId ?? null,
      block_id: input.blockId ?? null,
      kind: input.kind,
      content: input.content,
      highlight_text: input.highlightText ?? null,
      color: input.color ?? "#F5B642",
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as NoteHighlight;
}

export async function deleteNote(noteId: string): Promise<void> {
  const { error } = await supabase.from("notes_highlights").delete().eq("id", noteId);
  if (error) throw error;
}

export async function searchLibrary(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  const { data, error } = await supabase.rpc("search_library", {
    query_text: query.trim(),
    max_results: 25,
  });
  if (error) throw error;
  return (data ?? []) as SearchResult[];
}

export async function fetchProcessingJobs(bookId?: string): Promise<ProcessingJob[]> {
  let q = supabase
    .from("processing_jobs")
    .select("*")
    .order("chapter_number", { ascending: true });
  if (bookId) q = q.eq("book_id", bookId);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as ProcessingJob[];
}

async function extractFunctionError(error: unknown, fallback: string): Promise<string> {
  if (error && typeof error === "object" && "context" in error) {
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === "function") {
      try {
        const body = await ctx.json();
        if (body?.error) return String(body.error);
      } catch {
        // ignore JSON parse failure
      }
    }
  }
  return error instanceof Error ? error.message : fallback;
}

export async function askTutorApi(input: {
  lessonId?: string;
  question: string;
  mode?: "chat" | "eli12";
  history?: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke("ask-tutor", {
    body: input,
  });
  if (error) throw new Error(await extractFunctionError(error, "Tutor request failed"));
  if (data?.error) throw new Error(data.error);
  return data.reply as string;
}

export async function generateChapterLessonsApi(input: {
  bookId: string;
  chapterId: string;
  jobId: string;
  bookTitle: string;
  chapterTitle: string;
  chapterNumber: number;
  startPage: number;
  endPage: number;
  headings: string[];
  chapterText: string;
}) {
  const { data, error } = await supabase.functions.invoke("generate-lesson", {
    body: input,
  });
  if (error) throw new Error(await extractFunctionError(error, "Lesson generation failed"));
  if (data?.error) throw new Error(data.error);
  return data;
}

export async function rebuildLearningPathApi() {
  const { data, error } = await supabase.functions.invoke("build-learning-path", {
    body: {},
  });
  if (error) throw new Error(error.message || "Failed to rebuild learning path");
  return data;
}

export async function fetchYouTubeLessons(): Promise<YouTubeLesson[]> {
  const { data, error } = await supabase
    .from("youtube_lessons")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as YouTubeLesson[];
}

export async function createYouTubeLesson(input: {
  videoId: string;
  url: string;
  title: string;
  channel?: string;
  track: TrackStage;
}): Promise<YouTubeLesson> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  const { data, error } = await supabase
    .from("youtube_lessons")
    .insert({
      user_id: user.id,
      video_id: input.videoId,
      url: input.url,
      title: input.title,
      channel: input.channel ?? "",
      track: input.track,
      status: "to_watch",
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as YouTubeLesson;
}

export async function generateVideoNotesApi(input: {
  videoTitle: string;
  transcript: string;
}): Promise<string> {
  const { data, error } = await supabase.functions.invoke("ask-tutor", {
    body: {
      mode: "video_notes",
      question: "Generate comprehensive study notes from this transcript.",
      videoTitle: input.videoTitle,
      transcript: input.transcript,
    },
  });
  if (error) throw new Error(await extractFunctionError(error, "Failed to generate video notes"));
  if (data?.error) throw new Error(data.error);
  return data.reply as string;
}

export async function updateYouTubeLesson(
  id: string,
  patch: Partial<
    Pick<YouTubeLesson, "title" | "notes" | "ai_notes" | "last_position_seconds" | "status" | "track">
  >
): Promise<void> {
  const { error } = await supabase
    .from("youtube_lessons")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  if (patch.status === "completed") {
    await recordStudyActivity(30);
  }
}

export async function deleteYouTubeLesson(id: string): Promise<void> {
  const { error } = await supabase.from("youtube_lessons").delete().eq("id", id);
  if (error) throw error;
}
