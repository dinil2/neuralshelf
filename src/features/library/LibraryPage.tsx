import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BookOpen, Upload } from "lucide-react";
import { fetchAllLessons, fetchAllProgress, fetchBooks } from "@/shared/api/libraryApi";
import { TRACK_META } from "@/shared/lib/pathOrdering";
import type { TrackStage } from "@/shared/types/database";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { CardSkeleton, EmptyState } from "@/shared/ui/Skeleton";
import { TiltCard } from "@/shared/ui/TiltCard";

export const LibraryPage: React.FC = () => {
  const [filter, setFilter] = useState<TrackStage | "all">("all");
  const reduceMotion = useReaderStore((s) => s.reduceMotion);

  const { data: books = [], isLoading } = useQuery({ queryKey: ["books"], queryFn: fetchBooks });
  const { data: lessons = [] } = useQuery({ queryKey: ["lessons-all"], queryFn: fetchAllLessons });
  const { data: progress = [] } = useQuery({ queryKey: ["progress"], queryFn: fetchAllProgress });

  if (isLoading) return <CardSkeleton count={6} />;

  const completedIds = new Set(
    progress.filter((p) => p.status === "completed").map((p) => p.lesson_id)
  );
  const filtered = filter === "all" ? books : books.filter((b) => b.track === filter);

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Library</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            {books.length} books · {lessons.length} interactive micro-lessons · Never open a raw PDF again.
          </p>
        </div>
        <Link
          to="/upload"
          className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold inline-flex items-center gap-2 self-start shadow-sm hover:opacity-95"
        >
          <Upload className="w-4 h-4" /> Add New Book
        </Link>
      </header>

      {/* Track filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            "all",
            "foundations",
            "core_ml",
            "deep_learning",
            "ai_engineering",
            "systems",
          ] as const
        ).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              filter === t
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {t === "all" ? "All Tracks" : TRACK_META[t].label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="No books in this track yet"
          description="Upload a PDF or switch filter tabs to view your other study tracks."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((book, idx) => {
            const bookLessons = lessons.filter((l) => l.book_id === book.id);
            const doneCount = bookLessons.filter((l) => completedIds.has(l.id)).length;
            const pct = bookLessons.length ? (doneCount / bookLessons.length) * 100 : 0;

            const quizEntries = progress.filter((p) => p.book_id === book.id && p.quiz_total);
            const masteryPct = quizEntries.length
              ? Math.round(
                  (quizEntries.reduce((s, p) => s + (p.quiz_score ?? 0), 0) /
                    quizEntries.reduce((s, p) => s + (p.quiz_total ?? 1), 0)) *
                    100
                )
              : null;

            return (
              <motion.div
                key={book.id}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(0.24, idx * 0.03), duration: 0.25 }}
              >
                <Link to={`/book/${book.id}`} className="block h-full group">
                  <TiltCard
                    style={{
                      borderLeftColor: book.accent_color,
                      borderLeftWidth: 5,
                    }}
                    className="p-5 h-full flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-semibold text-[var(--muted)] line-clamp-1">
                          <span
                            style={{ backgroundColor: book.accent_color }}
                            className="w-2 h-2 rounded-full shrink-0"
                          />
                          #{book.reading_order} · {TRACK_META[book.track]?.label ?? book.track}
                        </span>
                        <ProgressRing percent={pct} size={42} color={book.accent_color} />
                      </div>
                      <h2 className="font-display font-bold text-base leading-snug group-hover:text-[var(--accent)] transition-colors">
                        {book.title}
                      </h2>
                      <p className="text-xs text-[var(--muted)]">{book.author}</p>
                      <p className="text-xs text-[var(--muted)] line-clamp-2 leading-relaxed">
                        {book.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-[11px] font-mono text-[var(--muted)]">
                      <span>
                        {book.chapter_count} ch · {bookLessons.length}{" "}
                        {bookLessons.length === 1 ? "lesson" : "lessons"}
                      </span>
                      <span>
                        {masteryPct !== null
                          ? `Mastery ${masteryPct}%`
                          : `Diff ${book.difficulty}/5`}
                      </span>
                    </div>
                  </TiltCard>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
