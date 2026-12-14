import type { Book, TrackStage } from "@/shared/types/database";

export const TRACK_META: Record<
  TrackStage,
  { label: string; order: number; description: string; color: string }
> = {
  foundations: {
    label: "1. Foundations",
    order: 1,
    description: "Python fluency, algorithms, data structures & CS core",
    color: "#2DD4BF",
  },
  systems: {
    label: "Systems Side-Track (Optional)",
    order: 2,
    description: "C & C++ memory models, pointers & low-level systems intuition",
    color: "#60A5FA",
  },
  core_ml: {
    label: "2. Core Machine Learning",
    order: 3,
    description: "Classical ML, feature engineering, validation & pipelines",
    color: "#F5B642",
  },
  deep_learning: {
    label: "3. Deep Learning & Applied AI",
    order: 4,
    description: "Neural networks, CNNs, NLP embeddings, RNNs & edge/web deployment",
    color: "#A78BFA",
  },
  ai_engineering: {
    label: "4. AI Engineering & Production",
    order: 5,
    description: "Foundation models, RAG, agents, evals, finetuning & AI architecture",
    color: "#FB7185",
  },
};

export function sortBooksForRoadmap<
  T extends Pick<Book, "track" | "difficulty" | "reading_order" | "is_optional_side_track">
>(books: T[]): T[] {
  return [...books].sort((a, b) => {
    const trackDiff =
      (TRACK_META[a.track]?.order ?? 99) - (TRACK_META[b.track]?.order ?? 99);
    if (trackDiff !== 0) return trackDiff;
    if (a.reading_order !== b.reading_order) return a.reading_order - b.reading_order;
    return a.difficulty - b.difficulty;
  });
}

export function groupBooksByStage<T extends Pick<Book, "track" | "difficulty" | "reading_order" | "is_optional_side_track">>(
  books: T[]
): Array<{ stage: TrackStage; meta: (typeof TRACK_META)[TrackStage]; books: T[] }> {
  const sorted = sortBooksForRoadmap(books);
  const stages: TrackStage[] = [
    "foundations",
    "core_ml",
    "deep_learning",
    "ai_engineering",
    "systems",
  ];
  return stages
    .map((stage) => ({
      stage,
      meta: TRACK_META[stage],
      books: sorted.filter((b) => b.track === stage),
    }))
    .filter((group) => group.books.length > 0);
}
