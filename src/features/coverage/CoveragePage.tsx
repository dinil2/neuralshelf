import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { fetchAllChapters, fetchBooks } from "@/shared/api/libraryApi";

export const CoveragePage: React.FC = () => {
  const { data: books = [] } = useQuery({ queryKey: ["books"], queryFn: fetchBooks });
  const { data: chapters = [] } = useQuery({ queryKey: ["chapters-all"], queryFn: fetchAllChapters });

  const cleanCount = chapters.filter((c) => c.coverage_status === "clean").length;
  const partialCount = chapters.filter((c) => c.coverage_status === "partial").length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          Coverage Guarantee Report
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Every book chapter heading is audited against generated micro-lessons so nothing is skipped.
          {" "}({cleanCount} clean · {partialCount} partial)
        </p>
      </header>

      <div className="space-y-4">
        {books.map((book) => {
          const bookChs = chapters.filter((c) => c.book_id === book.id);
          return (
            <section key={book.id} className="ns-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Link to={`/book/${book.id}`} className="font-display font-bold text-base hover:text-[var(--accent)]">
                  {book.title}
                </Link>
                <span className="text-xs font-mono text-[var(--muted)]">
                  {bookChs.filter((c) => c.coverage_status === "clean").length}/{bookChs.length} chapters clean
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {bookChs.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs"
                  >
                    <span className="truncate">
                      Ch. {ch.chapter_number}: {ch.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono shrink-0 ${
                        ch.coverage_status === "clean"
                          ? "text-[var(--success)]"
                          : "text-[var(--highlight)]"
                      }`}
                    >
                      {ch.coverage_status === "clean" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {ch.coverage_report?.coverage_pct ?? 0}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
