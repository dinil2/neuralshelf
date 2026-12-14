import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Play,
} from "lucide-react";
import {
  fetchAllProgress,
  fetchBookById,
  fetchChaptersByBook,
  fetchLessonsByBook,
} from "@/shared/api/libraryApi";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { CardSkeleton } from "@/shared/ui/Skeleton";

export const BookOverviewPage: React.FC = () => {
  const { bookId } = useParams<{ bookId: string }>();

  const { data: book, isLoading } = useQuery({
    queryKey: ["book", bookId],
    queryFn: () => fetchBookById(bookId!),
    enabled: Boolean(bookId),
  });
  const { data: chapters = [] } = useQuery({
    queryKey: ["chapters", bookId],
    queryFn: () => fetchChaptersByBook(bookId!),
    enabled: Boolean(bookId),
  });
  const { data: lessons = [] } = useQuery({
    queryKey: ["lessons", bookId],
    queryFn: () => fetchLessonsByBook(bookId!),
    enabled: Boolean(bookId),
  });
  const { data: progress = [] } = useQuery({
    queryKey: ["progress"],
    queryFn: fetchAllProgress,
  });

  if (isLoading) return <CardSkeleton count={4} />;
  if (!book) {
    return (
      <div className="ns-card p-8 text-center">
        <p className="text-sm text-[var(--muted)]">Book not found.</p>
      </div>
    );
  }

  const completedIds = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const doneCount = lessons.filter((l) => completedIds.has(l.id)).length;
  const pct = lessons.length ? (doneCount / lessons.length) * 100 : 0;

  return (
    <div className="space-y-6">
      <Link
        to="/library"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Library
      </Link>

      <header
        style={{ borderLeftColor: book.accent_color, borderLeftWidth: 4 }}
        className="ns-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      >
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)]">
            {book.author} · {book.page_count} pages · Difficulty {book.difficulty}/5
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">{book.title}</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{book.summary}</p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <ProgressRing percent={pct} size={64} color={book.accent_color} />
          <div className="text-xs font-mono text-[var(--muted)]">
            <div className="font-semibold text-[var(--text)]">
              {doneCount}/{lessons.length}
            </div>
            <div>lessons done</div>
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {chapters.map((ch) => {
          const chLessons = lessons.filter((l) => l.chapter_id === ch.id);
          return (
            <section key={ch.id} className="ns-card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono text-[var(--muted)]">
                    Chapter {ch.chapter_number} · pp. {ch.start_page}–{ch.end_page}
                  </span>
                  <h2 className="font-display font-bold text-base mt-0.5">{ch.title}</h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono ${
                    ch.coverage_status === "clean"
                      ? "bg-[var(--success)]/12 text-[var(--success)]"
                      : "bg-[var(--highlight)]/12 text-[var(--highlight)]"
                  }`}
                >
                  {ch.coverage_status === "clean" ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5" />
                  )}
                  Coverage: {ch.coverage_report?.coverage_pct ?? 0}%
                </span>
              </div>

              {chLessons.length === 0 ? (
                <p className="text-xs text-[var(--muted)] italic">
                  Lessons for this chapter are queued for generation.
                </p>
              ) : (
                <div className="grid gap-2.5">
                  {chLessons.map((lesson) => {
                    const isDone = completedIds.has(lesson.id);
                    return (
                      <Link
                        key={lesson.id}
                        to={`/lesson/${lesson.id}`}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                          ) : (
                            <Play className="w-4 h-4 text-[var(--accent)] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium text-sm truncate">{lesson.title}</div>
                            <div className="text-xs text-[var(--muted)] line-clamp-1">
                              {lesson.tldr}
                            </div>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)] shrink-0">
                          <Clock className="w-3 h-3" /> {lesson.estimated_minutes}m
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
