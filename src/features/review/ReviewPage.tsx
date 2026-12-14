import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Layers, RotateCw } from "lucide-react";
import { fetchDueReviewCards, submitFlashcardReview } from "@/shared/api/libraryApi";
import type { ReviewRating } from "@/shared/lib/sm2";
import { EmptyState } from "@/shared/ui/Skeleton";

export const ReviewPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: queue = [], isLoading } = useQuery({
    queryKey: ["review-due"],
    queryFn: fetchDueReviewCards,
  });

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return <div className="ns-card p-8 text-center text-sm text-[var(--muted)]">Loading due cards...</div>;
  }

  const current = queue[index];

  if (!current) {
    return (
      <EmptyState
        icon={<CheckCircle2 className="w-6 h-6 text-[var(--success)]" />}
        title="All caught up!"
        description="No flashcards due right now. Complete a micro-lesson to add new active-recall cards to your SM-2 queue."
      />
    );
  }

  const rate = async (rating: ReviewRating) => {
    setSubmitting(true);
    try {
      await submitFlashcardReview(current.card.id, current.schedule, rating);
      setFlipped(false);
      if (index + 1 < queue.length) {
        setIndex((i) => i + 1);
      } else {
        setIndex(0);
        await queryClient.invalidateQueries({ queryKey: ["review-due"] });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> SM-2 Spaced Repetition
          </span>
          <h1 className="text-2xl font-display font-bold mt-1">Daily Review</h1>
        </div>
        <span className="text-xs font-mono text-[var(--muted)]">
          Card {index + 1} of {queue.length}
        </span>
      </header>

      <div
        onClick={() => setFlipped((f) => !f)}
        className="ns-card p-8 min-h-[260px] flex flex-col justify-between cursor-pointer select-none"
      >
        <div className="flex items-center justify-between text-xs font-mono text-[var(--muted)]">
          <span>{flipped ? "ANSWER" : "PROMPT"}</span>
          <span className="inline-flex items-center gap-1">
            <RotateCw className="w-3.5 h-3.5" /> Tap to flip
          </span>
        </div>

        <div className="py-6 text-center space-y-3">
          <p className="text-lg sm:text-xl font-display font-semibold text-[var(--text)] leading-relaxed">
            {flipped ? current.card.back : current.card.front}
          </p>
          {!flipped && current.card.hint && (
            <p className="text-xs text-[var(--muted)] italic">Hint: {current.card.hint}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {current.card.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md bg-[var(--bg)] border border-[var(--border)] text-[11px] font-mono text-[var(--muted)]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {flipped ? (
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { label: "Again", sub: "1d", rating: 0 as ReviewRating, cls: "border-[var(--danger)]/50 text-[var(--danger)]" },
            { label: "Hard", sub: "Soon", rating: 3 as ReviewRating, cls: "border-[var(--highlight)]/50 text-[var(--highlight)]" },
            { label: "Good", sub: "Normal", rating: 4 as ReviewRating, cls: "border-[var(--accent)]/50 text-[var(--accent)]" },
            { label: "Easy", sub: "Later", rating: 5 as ReviewRating, cls: "border-[var(--success)]/50 text-[var(--success)]" },
          ].map((btn) => (
            <button
              key={btn.label}
              disabled={submitting}
              onClick={() => void rate(btn.rating)}
              className={`p-3 rounded-xl bg-[var(--surface)] border text-center hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer ${btn.cls}`}
            >
              <div className="font-display font-bold text-sm">{btn.label}</div>
              <div className="text-[11px] font-mono opacity-80">{btn.sub}</div>
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setFlipped(true)}
          className="w-full py-3 rounded-xl bg-[var(--accent)] text-[#0B0F14] font-semibold text-sm cursor-pointer"
        >
          Show Answer
        </button>
      )}
    </div>
  );
};
