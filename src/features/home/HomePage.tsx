import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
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
  Zap,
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
import { computeStreakSummary } from "@/shared/lib/streak";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { CardSkeleton, EmptyState } from "@/shared/ui/Skeleton";
import { TiltCard } from "@/shared/ui/TiltCard";

export const HomePage: React.FC = () => {
  const dailyGoal = useReaderStore((s) => s.dailyGoalLessons);
  const reduceMotion = useReaderStore((s) => s.reduceMotion);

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

  const streak = useMemo(
    () => computeStreakSummary(prefs?.active_days ?? [], prefs?.frozen_days ?? []),
    [prefs?.active_days, prefs?.frozen_days]
  );

  const activeVideos = [...ytVideos]
    .sort((a, b) => {
      const rank = (s: string) => (s === "watching" ? 0 : s === "to_watch" ? 1 : 2);
      return rank(a.status) - rank(b.status);
    })
    .slice(0, 3);

  if (loadingBooks || loadingLessons) return <CardSkeleton count={3} />;

  const completedIds = new Set(
    progress.filter((p) => p.status === "completed").map((p) => p.lesson_id)
  );
  const inProgressEntry = progress.find((p) => p.status === "in_progress");
  const continueLesson = inProgressEntry
    ? lessons.find((l) => l.id === inProgressEntry.lesson_id)
    : null;

  const orderedLessonIds =
    readingPath.length > 0
      ? (readingPath.map((rp) => rp.lesson_id).filter(Boolean) as string[])
      : lessons.map((l) => l.id);

  const upNextId = orderedLessonIds.find((id) => !completedIds.has(id)) ?? lessons[0]?.id;
  const upNextLesson = lessons.find((l) => l.id === upNextId);
  const upNextBook = upNextLesson ? books.find((b) => b.id === upNextLesson.book_id) : null;

  const todayStr = new Date().toISOString().slice(0, 10);
  const completedToday = progress.filter(
    (p) => p.status === "completed" && p.completed_at?.startsWith(todayStr)
  ).length;
  const missionPct = Math.min(100, Math.round((completedToday / Math.max(1, dailyGoal)) * 100));

  const xp = prefs?.xp_total ?? 0;
  const level = prefs?.level ?? 1;
  const xpInLevel = xp % 250;
  const xpPct = Math.min(100, Math.round((xpInLevel / 250) * 100));

  const totalCompletionPct = lessons.length
    ? Math.round((completedIds.size / lessons.length) * 100)
    : 0;

  const welcomeMsg =
    completedToday > 0
      ? "You're already in motion today — awesome momentum!"
      : streak.streakCount > 1
        ? "Welcome back! Your flame is lit. Ready for one quick 5-minute win?"
        : "Pick one bite-sized micro-lesson below — zero walls of text, instant progress.";

  return (
    <div className="space-y-7">
      {/* Top Command Header + Interactive Duolingo-Style Fire Streak Widget */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-mono">
            <span className="text-[var(--accent)] font-bold">LEVEL {level}</span>
            <span className="text-[var(--muted)]">·</span>
            <span className="text-[var(--text)] font-semibold">{xp} XP</span>
            <span className="w-16 h-1.5 rounded-full bg-[var(--bg)] overflow-hidden hidden sm:inline-block">
              <span
                style={{ width: `${xpPct}%` }}
                className="block h-full bg-gradient-to-r from-[var(--accent)] to-sky-400"
              />
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            What should I study now?
          </h1>
          <p className="text-sm text-[var(--muted)]">{welcomeMsg}</p>
        </div>

        {/* Clickable Duolingo-Style Fire Streak Card */}
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("ns:open-streak"))}
          className="group relative inline-flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[var(--surface)] border border-[var(--flame)]/40 hover:border-[var(--flame)] shadow-md hover:shadow-[0_10px_28px_-10px_rgba(255,122,26,0.45)] transition-all cursor-pointer self-start text-left"
          title="Click to open your Duolingo-style streak & milestone flames"
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/10 border border-[var(--flame)]/30 flex items-center justify-center">
            <Flame className="w-6 h-6 text-[var(--flame)] fill-[var(--flame)] ns-flame-anim" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-display font-bold text-[var(--text)] group-hover:text-[var(--flame)] transition-colors">
                {streak.streakCount} {streak.streakCount === 1 ? "Day" : "Days"} Streak
              </span>
              <span
                title={`${streak.freezesRemainingThisMonth} of 3 Monthly Streak Freezes left`}
                className="px-1.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/35 text-[10px] font-mono font-bold text-sky-400"
              >
                ❄️ {streak.freezesRemainingThisMonth}/3
              </span>
            </div>
            {/* Mini 7-day flame / freeze dots */}
            <div className="flex items-center gap-1 mt-1">
              {streak.weekDays.map((d) => (
                <span
                  key={d.date}
                  title={d.frozen ? `${d.date} (Frozen ❄️)` : d.date}
                  className={`w-2 h-2 rounded-full ${
                    d.active
                      ? "bg-[var(--flame)] shadow-[0_0_6px_rgba(255,122,26,0.8)]"
                      : d.frozen
                        ? "bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]"
                        : "bg-[var(--border)]"
                  }`}
                />
              ))}
              <span className="text-[10px] font-mono text-[var(--muted)] ml-1">Tap</span>
            </div>
          </div>
        </button>
      </header>

      {/* Dimensional 3-Plane Interactive Hero Deck */}
      {upNextLesson ? (
        <TiltCard
          maxTilt={2.5}
          className="p-5 sm:p-8 border-[var(--accent)]/40 overflow-hidden"
        >
          {/* Plane 1 (Rear Atmosphere): Architectural Blueprint Rings */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full border border-[var(--accent)]/15 opacity-60"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 68%)",
            }}
          />
          <div className="pointer-events-none absolute right-10 -bottom-28 w-72 h-72 rounded-full border border-sky-400/10" />

          <div className="relative z-10 grid gap-6 lg:gap-7 lg:grid-cols-12 lg:items-center min-w-0">
            {/* Plane 2 (Focal Content): Primary Study Action */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-mono font-bold shadow-sm">
                  <Zap className="w-3.5 h-3.5 fill-current" /> UP NEXT
                </span>
                {upNextBook && (
                  <span className="max-w-full truncate px-2.5 py-1 rounded-full bg-[var(--bg)]/80 border border-[var(--border)] text-xs text-[var(--muted)] font-medium">
                    {upNextBook.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg)]/80 border border-[var(--border)] text-xs font-mono text-[var(--muted)]">
                  <Clock className="w-3.5 h-3.5 text-[var(--accent)]" /> ~{upNextLesson.estimated_minutes} min
                </span>
              </div>

              <h2 className="text-xl sm:text-3xl lg:text-4xl font-display font-bold leading-tight tracking-tight break-words">
                {upNextLesson.title}
              </h2>

              <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed max-w-2xl break-words">
                {upNextLesson.tldr}
              </p>

              <div className="p-3.5 rounded-2xl bg-[var(--bg)]/75 border border-[var(--border)] text-xs sm:text-sm max-w-2xl break-words">
                <span className="font-semibold text-[var(--highlight)]">Why this matters: </span>
                <span className="text-[var(--text)]/90">{upNextLesson.why_it_matters}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={`/lesson/${upNextLesson.id}`}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_-8px_rgba(45,212,191,0.55)] hover:scale-[1.02] active:scale-[0.99] transition-transform"
                >
                  <Play className="w-4 h-4 fill-current" /> Start Micro-Lesson
                </Link>
                <Link
                  to="/roadmap"
                  className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-[var(--bg)]/80 border border-[var(--border)] text-xs font-semibold inline-flex items-center justify-center text-[var(--text)] hover:border-[var(--accent)]/50 transition-colors"
                >
                  View Full Roadmap
                </Link>
              </div>
            </div>

            {/* Plane 3 (Foreground Depth Stack): 3D Book & Architect Progress Preview */}
            <div className="min-w-0 w-full lg:col-span-5 xl:col-span-4">
              <div className="relative mx-auto w-full max-w-sm min-w-0">
                {/* Back stacked card layer for genuine occlusion/depth */}
                <div className="hidden sm:block absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[var(--accent)]/10 border border-[var(--accent)]/25 -rotate-2 pointer-events-none" />

                <div
                  style={{
                    borderLeftColor: upNextBook?.accent_color ?? "var(--accent)",
                    borderLeftWidth: 5,
                  }}
                  className="relative rounded-2xl bg-[var(--bg)]/95 border border-[var(--border)] p-5 shadow-xl space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--accent)]">
                        Active Study Module
                      </span>
                      <div className="font-display font-bold text-sm truncate">
                        {upNextBook?.title ?? "Zero-to-AI-Engineer Path"}
                      </div>
                      <div className="text-[11px] text-[var(--muted)] truncate">
                        {upNextBook?.author ?? "Guided Interactive Track"}
                      </div>
                    </div>
                    <ProgressRing
                      percent={totalCompletionPct}
                      size={46}
                      color={upNextBook?.accent_color ?? "var(--accent)"}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                      <div className="font-mono font-bold text-xs text-[var(--accent)]">
                        {upNextLesson.blocks.length}
                      </div>
                      <div className="text-[10px] text-[var(--muted)]">Cards</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                      <div className="font-mono font-bold text-xs text-[var(--highlight)]">
                        +50 XP
                      </div>
                      <div className="text-[10px] text-[var(--muted)]">Reward</div>
                    </div>
                    <div className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
                      <div className="font-mono font-bold text-xs text-[var(--success)]">
                        {completedIds.size}/{lessons.length}
                      </div>
                      <div className="text-[10px] text-[var(--muted)]">Done</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      ) : (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="Your shelf is ready for its first book"
          description="Seed your library or upload a PDF book to generate interactive micro-lessons, diagrams, quizzes, and flashcards automatically."
          action={
            <Link
              to="/upload"
              className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-semibold inline-flex items-center gap-2"
            >
              <Upload className="w-4 h-4" /> Upload a PDF Book
            </Link>
          }
        />
      )}

      {/* Three Dimensional Bento Action Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <motion.div
          className="min-w-0"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04, duration: 0.25 }}
        >
          <TiltCard className="p-5 h-full flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 shrink-0" /> Today's Mission
              </div>
              <div className="font-display font-bold text-xl">
                {completedToday} / {dailyGoal} Lessons
              </div>
              <p className="text-xs text-[var(--muted)]">
                {completedToday >= dailyGoal
                  ? "Daily goal crushed! Stop guilt-free or keep exploring."
                  : "Tiny daily target — no giant backlog."}
              </p>
            </div>
            <ProgressRing percent={missionPct} size={58} color="var(--accent)" />
          </TiltCard>
        </motion.div>

        <motion.div
          className="min-w-0"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.25 }}
        >
          <TiltCard className="p-5 h-full flex flex-col justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--highlight)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" /> Continue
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
          </TiltCard>
        </motion.div>

        <motion.div
          className="min-w-0"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.25 }}
        >
          <TiltCard className="p-5 h-full flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" /> Spaced Repetition
              </div>
              <div className="font-display font-bold text-xl">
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
          </TiltCard>
        </motion.div>
      </div>

      {/* Currently Watching — Quick-View YouTube Strip */}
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
                className="flex items-center gap-3.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/60 hover:-translate-y-0.5 transition-all group"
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
