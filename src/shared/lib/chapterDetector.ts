export interface DetectedChapter {
  chapterNumber: number;
  title: string;
  startPage: number;
  endPage: number;
  headings: string[];
  source: "outline" | "heuristic" | "window";
}

export interface OutlineEntry {
  title: string;
  page: number;
  level: number;
}

const CHAPTER_REGEX = /^(?:chapter\s+\d+|ch\.\s*\d+|unit\s*[-–—:]?\s*[ivx0-9]+|\d+\.\s+[A-Z])/i;

/**
 * 3-tier chapter detection:
 * 1. PDF Outline (if valid entries exist)
 * 2. Heading heuristics on extracted page texts
 * 3. Fixed page windows (last resort)
 */
export function detectChapters(
  pageTexts: string[],
  outline: OutlineEntry[] = [],
  windowSize = 20
): DetectedChapter[] {
  const totalPages = pageTexts.length;
  if (totalPages === 0) return [];

  // Tier 1: PDF Outline
  const validOutline = outline.filter(
    (e) => e.page >= 1 && e.page <= totalPages && e.title.trim().length > 0
  );
  const chapterMatches = validOutline.filter((e) => CHAPTER_REGEX.test(e.title.trim()));

  if (chapterMatches.length >= 2) {
    const sorted = [...chapterMatches].sort((a, b) => a.page - b.page);
    return sorted.map((entry, idx) => {
      const startPage = entry.page;
      const nextStart = idx + 1 < sorted.length ? sorted[idx + 1].page : totalPages + 1;
      const endPage = Math.max(startPage, nextStart - 1);
      const subheadings = validOutline
        .filter((o) => o.level > entry.level && o.page >= startPage && o.page <= endPage)
        .map((o) => o.title.trim());

      return {
        chapterNumber: idx + 1,
        title: entry.title.trim(),
        startPage,
        endPage,
        headings: subheadings.length > 0 ? subheadings : [entry.title.trim()],
        source: "outline" as const,
      };
    });
  }

  // Tier 2: Heading heuristics
  const heuristicHits: Array<{ title: string; page: number }> = [];
  for (let i = 0; i < totalPages; i++) {
    const lines = pageTexts[i]
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 8);

    const hit = lines.find((line) => CHAPTER_REGEX.test(line) && line.length < 90);
    if (hit) {
      const prev = heuristicHits[heuristicHits.length - 1];
      if (!prev || i + 1 - prev.page >= 2) {
        heuristicHits.push({ title: hit, page: i + 1 });
      }
    }
  }

  if (heuristicHits.length >= 2) {
    return heuristicHits.map((hit, idx) => {
      const startPage = hit.page;
      const nextStart = idx + 1 < heuristicHits.length ? heuristicHits[idx + 1].page : totalPages + 1;
      const endPage = Math.max(startPage, nextStart - 1);
      return {
        chapterNumber: idx + 1,
        title: hit.title,
        startPage,
        endPage,
        headings: [hit.title],
        source: "heuristic" as const,
      };
    });
  }

  // Tier 3: Fixed page windows
  const windows: DetectedChapter[] = [];
  let num = 1;
  for (let start = 1; start <= totalPages; start += windowSize) {
    const end = Math.min(totalPages, start + windowSize - 1);
    windows.push({
      chapterNumber: num,
      title: `Section ${num} (Pages ${start}–${end})`,
      startPage: start,
      endPage: end,
      headings: [`Pages ${start}–${end}`],
      source: "window",
    });
    num += 1;
  }
  return windows;
}
