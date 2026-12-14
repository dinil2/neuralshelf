import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { fetchConcepts } from "@/shared/api/libraryApi";
import { EmptyState } from "@/shared/ui/Skeleton";

export const GlossaryPage: React.FC = () => {
  const [query, setQuery] = useState("");
  const { data: concepts = [], isLoading } = useQuery({
    queryKey: ["concepts"],
    queryFn: fetchConcepts,
  });

  const filtered = concepts.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.short_definition.toLowerCase().includes(query.toLowerCase()) ||
      c.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Glossary</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Searchable technical terms across all books in your shelf ({concepts.length} concepts).
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter terms..."
            className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      </header>

      {isLoading ? (
        <div className="text-sm text-[var(--muted)]">Loading glossary...</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="No matching terms"
          description="Try a different keyword or process more chapters to expand your glossary."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((c) => (
            <div key={c.id} className="ns-card p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base text-[var(--accent)]">{c.name}</h2>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)]">
                  {c.category}
                </span>
              </div>
              <p className="text-sm text-[var(--text)]/90">{c.short_definition}</p>
              {c.primary_lesson_id && (
                <Link
                  to={`/lesson/${c.primary_lesson_id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--highlight)] hover:underline pt-1"
                >
                  Study in lesson <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
