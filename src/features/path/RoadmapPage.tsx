import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Compass } from "lucide-react";
import { fetchAllLessons, fetchAllProgress, fetchBooks } from "@/shared/api/libraryApi";
import { groupBooksByStage } from "@/shared/lib/pathOrdering";
import { ProgressRing } from "@/shared/ui/ProgressRing";
import { CardSkeleton } from "@/shared/ui/Skeleton";

export const RoadmapPage: React.FC = () => {
  const { data: books = [], isLoading } = useQuery({ queryKey: ["books"], queryFn: fetchBooks });
  const { data: lessons = [] } = useQuery({ queryKey: ["lessons-all"], queryFn: fetchAllLessons });
  const { data: progress = [] } = useQuery({ queryKey: ["progress"], queryFn: fetchAllProgress });

  if (isLoading) return <CardSkeleton count={4} />;

  const completedIds = new Set(progress.filter((p) => p.status === "completed").map((p) => p.lesson_id));
  const stages = groupBooksByStage(books);

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5" /> Guided Learning Path
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          From Python Foundations to AI Systems Architect
        </h1>
        <p className="text-sm text-[var(--muted)] max-w-2xl">
          Every book is sequenced from beginner to advanced, with overlapping chapters deduplicated so you never study the same basics twice.
        </p>
      </header>

      <div className="space-y-8">
        {stages.map(({ stage, meta, books: stageBooks }) => (
          <section key={stage} className="space-y-3">
            <div className="flex items-center gap-3">
              <span
                style={{ backgroundColor: meta.color }}
                className="w-2.5 h-2.5 rounded-full shrink-0"
              />
              <div>
                <h2 className="font-display font-bold text-lg">{meta.label}</h2>
                <p className="text-xs text-[var(--muted)]">{meta.description}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {stageBooks.map((book, bIdx) => {
                const bookLessons = lessons.filter((l) => l.book_id === book.id);
                const done = bookLessons.filter((l) => completedIds.has(l.id)).length;
                const pct = bookLessons.length ? (done / bookLessons.length) * 100 : 0;

                return (
                  <Link
                    key={book.id}
                    to={`/book/${book.id}`}
                    className="ns-card p-5 flex items-center justify-between gap-4 group"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-[11px] font-mono text-[var(--muted)]">
                        {stage === "systems" ? `Optional #${bIdx + 1}` : `Book ${bIdx + 1}`} · Difficulty {book.difficulty}/5
                      </div>
                      <h3 className="font-display font-bold text-base leading-snug group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[var(--muted)] line-clamp-2">{book.summary}</p>
                      <div className="text-xs text-[var(--accent)] inline-flex items-center gap-1 pt-1">
                        Open book ({done}/{bookLessons.length} {bookLessons.length === 1 ? "lesson" : "lessons"}) <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <ProgressRing percent={pct} size={52} color={meta.color} />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
