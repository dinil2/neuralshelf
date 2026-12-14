import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Flame,
  Layers,
  Play,
  Sparkles,
  Target,
  Upload,
  Youtube,
} from "lucide-react";
import {
  fetchAllLessons,
  fetchAllProgress,
  fetchBooks,
  fetchDueReviewCards,
  fetchReadingPath,
  fetchUserPreferences,
  fetchYouTubeLessons,
} from "@/shared/api/libraryApi";
import { formatTimestamp, getYouTubeThumbnail } from "@/shared/lib/youtube";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { CardSkeleton, EmptyState } from "@/shared/ui/Skeleton";

export const HomePage: React.FC = () => {
  const dailyGoal = useReaderStore((s) => s.dailyGoalLessons);

  const { data: books = [], isLoading: loadingBooks } = useQuery({
    queryKey: ["books"],
    queryFn: fetchBooks,
  });
  const { data: lessons = [], isLoading: loadingLessons } = useQuery({
    queryKey: ["lessons-all"],
    queryFn: fetchAllLessons,
  });
  const { data: progress = [] } = useQuery({
    queryKey: ["progress"],
    queryFn: fetchAllProgress,
  });
  const { data: readingPath = [] } = useQuery({
    queryKey: ["reading-path"],
    queryFn: fetchReadingPath,
  });
  const { data: prefs } = useQuery({
    queryKey: ["preferences"],
    queryFn: fetchUserPreferences,
  });
  const { data: dueCards = [] } = useQuery({
    queryKey: ["review-due"],
    queryFn: fetchDueReviewCards,
  });
  const { data: ytVideos = [] } = useQuery({
    queryKey: ["youtube-lessons"],
    queryFn: fetchYouTubeLessons,
  });

  const activeVideos = [...ytVideos]
    .sort((a, b) => {
      const rank = (s: string) => (s === "watching" ? 0 : s === "to_watch" ? 1 : 2);
      return rank(a.status) - rank(b.status);
    })
    .slice(0, 3);

  if (loadingBooks || loadingLessons) return <CardSkeleton count={3} />;

  const completedIds = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const inProgressEntry = progress.find((p) => p.status === "in_progress");
  const continueLesson = inProgressEntry
    ? lessons.find((l) => l.id === inProgressEntry.lesson_id)
    : null;

  // Determine "Up Next": first non-completed lesson in reading_path, fallback to first non-completed lesson
  const orderedLessonIds =
    readingPath.length > 0
      ? readingPath.map((rp) => rp.lesson_id).filter(Boolean) as string[]
      : lessons.map((l) => l.id);

  const upNextId = orderedLessonIds.find((id) => !completedIds.has(id)) ?? lessons[0]?.id;
  const upNextLesson = lessons.find((l) => l.id === upNextId);
  const upNextBook = upNextLesson ? books.find((b) => b.id === upNextLesson.book_id) : null;

  // Today's mission count
  const todayStr = new Date().toISOString().slice(0, 10);
  const completedToday = progress.filter(
    (p) => p.status === "completed" && p.completed_at?.startsWith(todayStr)
  ).length;
  const missionPct = Math.min(100, Math.round((completedToday / Math.max(1, dailyGoal)) * 100));

  const xp = prefs?.xp_total ?? 0;
  const level = prefs?.level ?? 1;
  const activeDaysCount = prefs?.active_days?.length ?? 0;
  const welcomeMsg =
    completedToday > 0
      ? "You're already in motion today — awesome momentum!"
      : activeDaysCount > 0
        ? "Welcome back! Rest days never break your progress here. Ready for one quick win?"
        : "Welcome to NeuralShelf! Pick one 5-minute micro-lesson below to get started.";

  return (
    <div className="space-y-7">
      {/* Calm Welcome Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)]">
            Level {level} · {xp} XP
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight mt-1">
            What should I study now?
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">{welcomeMsg}</p>
        </div>

        {/* Non-punishing Streak Pill */}
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] self-start">
          <Flame className="w-5 h-5 text-[var(--highlight)]" />
          <div>
            <div className="text-sm font-display font-bold leading-none">
              {activeDaysCount} Study {activeDaysCount === 1 ? "Day" : "Days"}
            </div>
            <div className="text-[11px] text-[var(--muted)] mt-0.5">
              Zero-guilt streak · Rest days allowed
            </div>
          </div>
        </div>
      </header>

      {/* Primary Focus: UP NEXT Hero Card */}
      {upNextLesson ? (
        <section className="ns-card p-6 sm:p-8 border-[var(--accent)]/40 bg-gradient-to-br from-[var(--surface)] via-[var(--surface)] to-[var(--accent)]/8 relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-mono font-semibold">
                  UP NEXT
                </span>
                {upNextBook && (
                  <span className="text-xs text-[var(--muted)] font-medium">
                    {upNextBook.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)]">
                  <Clock className="w-3.5 h-3.5" /> ~{upNextLesson.estimated_minutes} min
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-bold leading-snug">
                {upNextLesson.title}
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                {upNextLesson.tldr}
              </p>
              <p className="text-xs text-[var(--highlight)]">
                <strong>Why it matters: </strong>
                {upNextLesson.why_it_matters}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <Link
                to={`/lesson/${upNextLesson.id}`}
                className="px-6 py-3.5 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-lg hover:opacity-95 transition-opacity"
              >
                <Play className="w-4 h-4 fill-current" /> Start Lesson
              </Link>
              <Link
                to="/roadmap"
                className="px-5 py-2.5 rounded-xl border border-[var(--border)] text-xs font-medium inline-flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:border-[var(--accent)]/50 transition-colors"
              >
                View Full Roadmap
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="Your shelf is ready for its first book"
          description="Seed your library or upload a PDF book to generate interactive micro-lessons, diagrams, quizzes, and flashcards automatically."
          action={
            <Link
              to="/upload"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[#0B0F14] text-sm font-semibold inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" /> Upload a PDF Book
            </Link>
          }
        />
      )}

      {/* Three Compact Action Cards: Today's Mission, Continue, Review Queue */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Today's Mission */}
        <div className="ns-card p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" /> Today's Mission
            </div>
            <div className="font-display font-bold text-lg">
              {completedToday} / {dailyGoal} Lessons
            </div>
            <p className="text-xs text-[var(--muted)]">
              {completedToday >= dailyGoal
                ? "Daily goal crushed! Stop guilt-free or keep exploring."
                : "Tiny daily target — no giant backlog."}
            </p>
          </div>
          <ProgressRing percent={missionPct} size={56} color="var(--accent)" />
        </div>

        {/* Continue Where I Left Off */}
        <div className="ns-card p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-[var(--highlight)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Continue
            </div>
            {continueLesson ? (
              <>
                <div className="font-display font-bold text-base line-clamp-1">
                  {continueLesson.title}
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Resume at card {(inProgressEntry?.last_block_index ?? 0) + 1} of{" "}
                  {continueLesson.blocks.length}
                </p>
              </>
            ) : (
              <p className="text-xs text-[var(--muted)] pt-1">
                No half-finished lesson right now. Start "Up Next" above!
              </p>
            )}
          </div>
          {continueLesson && (
            <Link
              to={`/lesson/${continueLesson.id}`}
              className="text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
            >
              Resume exact block <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Spaced Repetition Review */}
        <div className="ns-card p-5 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-mono uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Spaced Repetition
            </div>
            <div className="font-display font-bold text-lg">
              {dueCards.length} Cards Due
            </div>
            <p className="text-xs text-[var(--muted)]">
              Quick 2-minute active recall locks concepts into long-term memory.
            </p>
          </div>
          <Link
            to="/review"
            className="text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
          >
            Start Review Queue <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Currently Watching — Quick-View YouTube Strip (Image 2 slot) */}
      <section className="ns-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Youtube className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="font-display font-bold text-sm uppercase tracking-wider text-[var(--text)]">
              Currently Watching · YT Studio
            </h2>
          </div>
          <Link
            to="/videos"
            className="text-xs font-semibold text-[var(--accent)] inline-flex items-center gap-1 hover:underline"
          >
            Open YT Studio <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeVideos.length === 0 ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)]">
            <p className="text-xs text-[var(--muted)]">
              No YouTube lectures queued yet. Paste a YouTube link in YT Studio to watch distraction-free and track your progress here.
            </p>
            <Link
              to="/videos"
              className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold shrink-0 text-center"
            >
              Add YouTube Lesson
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeVideos.map((v) => (
              <Link
                key={v.id}
                to={`/videos?v=${v.id}`}
                className="flex items-center gap-3.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/60 transition-colors group"
              >
                <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-black shrink-0">
                  <img
                    src={getYouTubeThumbnail(v.video_id)}
                    alt={v.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <Play className="w-4 h-4 text-white fill-white" />
                  </div>
                  {(v.last_position_seconds ?? 0) > 0 && (
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                      {formatTimestamp(v.last_position_seconds)}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={`inline-block text-[10px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      v.status === "watching"
                        ? "bg-[var(--highlight)]/15 text-[var(--highlight)]"
                        : v.status === "completed"
                          ? "bg-[var(--success)]/15 text-[var(--success)]"
                          : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {v.status === "watching"
                      ? "Watching Now"
                      : v.status === "completed"
                        ? "Watched ✓"
                        : "Queued"}
                  </span>
                  <div className="font-display font-semibold text-xs leading-snug line-clamp-2 text-[var(--text)] group-hover:text-[var(--accent)] transition-colors">
                    {v.title}
                  </div>
                  {v.channel && (
                    <div className="text-[11px] text-[var(--muted)] truncate">{v.channel}</div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
