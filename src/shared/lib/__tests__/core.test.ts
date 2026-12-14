import { describe, expect, it } from "vitest";
import { detectChapters } from "../chapterDetector";
import { validateLessonBlocks } from "../../types/blocks";
import { calculateNextReview } from "../sm2";
import { groupBooksByStage, sortBooksForRoadmap } from "../pathOrdering";
import { parseYouTubeVideoId } from "../youtube";
import { computeStreakSummary, reconcileMonthlyFreezes } from "../streak";
import { CONCEPT_ATLAS_MAPS } from "@/features/path/conceptAtlasData";

describe("chapterDetector", () => {
  it("uses PDF outline when valid chapter entries exist", () => {
    const pages = Array.from({ length: 60 }, (_, i) => `Page ${i + 1} content`);
    const outline = [
      { title: "Chapter 1. Introduction", page: 5, level: 1 },
      { title: "1.1 Why ML?", page: 7, level: 2 },
      { title: "Chapter 2. Supervised Learning", page: 25, level: 1 },
      { title: "2.1 Linear Models", page: 30, level: 2 },
    ];
    const chapters = detectChapters(pages, outline);
    expect(chapters).toHaveLength(2);
    expect(chapters[0].source).toBe("outline");
    expect(chapters[0].startPage).toBe(5);
    expect(chapters[0].endPage).toBe(24);
    expect(chapters[0].headings).toContain("1.1 Why ML?");
    expect(chapters[1].endPage).toBe(60);
  });

  it("falls back to heading heuristics when outline is absent", () => {
    const pages = Array.from({ length: 30 }, () => "Regular body text");
    pages[1] = "UNIT I\nComputer Systems";
    pages[14] = "UNIT II\nControl Structures";
    const chapters = detectChapters(pages, []);
    expect(chapters).toHaveLength(2);
    expect(chapters[0].source).toBe("heuristic");
    expect(chapters[0].startPage).toBe(2);
    expect(chapters[0].endPage).toBe(14);
  });

  it("falls back to fixed page windows as last resort", () => {
    const pages = Array.from({ length: 45 }, (_, i) => `Plain text page ${i + 1}`);
    const chapters = detectChapters(pages, [], 20);
    expect(chapters).toHaveLength(3);
    expect(chapters[0].source).toBe("window");
    expect(chapters[2].startPage).toBe(41);
    expect(chapters[2].endPage).toBe(45);
  });
});

describe("validateLessonBlocks (Zod)", () => {
  it("accepts valid typed lesson blocks", () => {
    const result = validateLessonBlocks([
      { id: "b1", type: "tldr", summary: ["Point 1", "Point 2"], whyItMatters: "Saves compute." },
      { id: "b2", type: "intuition", title: "Mental Model", analogy: "Like a recipe", explanation: "Steps in order." },
      { id: "b3", type: "formula", latex: "y = mx + b", plainEnglish: "A straight line." },
      { id: "b4", type: "widget", widgetId: "gradient-descent", title: "Try it", prompt: "Adjust learning rate." },
      { id: "b4b", type: "practice", title: "Build It", task: "Write a loop", solutionCode: "for i in range(3): print(i)", language: "python" },
      { id: "b5", type: "source_ref", bookTitle: "AI Engineering", chapterTitle: "Ch 1", startPage: 32, endPage: 40 },
    ]);
    expect(result.valid).toBe(true);
    expect(result.blocks).toHaveLength(6);
  });

  it("rejects malformed blocks with descriptive errors", () => {
    const result = validateLessonBlocks([
      { id: "b1", type: "tldr", summary: [], whyItMatters: "" },
      { id: "b2", type: "widget", widgetId: "non-existent-widget", title: "Bad", prompt: "Bad" },
    ]);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe("SM-2 spaced repetition scheduler", () => {
  const fixedNow = new Date("2026-12-14T12:00:00Z");

  it("advances interval on Good (4) ratings", () => {
    const first = calculateNextReview({ ease_factor: 2.5, interval_days: 0, repetitions: 0, lapses: 0 }, 4, fixedNow);
    expect(first.interval_days).toBe(1);
    expect(first.repetitions).toBe(1);

    const second = calculateNextReview(first, 4, fixedNow);
    expect(second.interval_days).toBe(6);
    expect(second.repetitions).toBe(2);

    const third = calculateNextReview(second, 4, fixedNow);
    expect(third.interval_days).toBeGreaterThan(10);
  });

  it("resets repetitions and increments lapses on Again (0)", () => {
    const res = calculateNextReview({ ease_factor: 2.5, interval_days: 15, repetitions: 3, lapses: 0 }, 0, fixedNow);
    expect(res.repetitions).toBe(0);
    expect(res.interval_days).toBe(1);
    expect(res.lapses).toBe(1);
    expect(res.ease_factor).toBeGreaterThanOrEqual(1.3);
  });
});

describe("pathOrdering", () => {
  it("sorts and groups books from Foundations to AI Engineering", () => {
    const sample = [
      { title: "AI Eng", track: "ai_engineering" as const, difficulty: 4.5, reading_order: 8, is_optional_side_track: false },
      { title: "Python", track: "foundations" as const, difficulty: 1, reading_order: 1, is_optional_side_track: false },
      { title: "Intro ML", track: "core_ml" as const, difficulty: 3, reading_order: 5, is_optional_side_track: false },
      { title: "C++", track: "systems" as const, difficulty: 3, reading_order: 4, is_optional_side_track: true },
    ];
    const sorted = sortBooksForRoadmap(sample);
    expect(sorted[0].title).toBe("Python");
    expect(sorted[sorted.length - 1].title).toBe("AI Eng");

    const grouped = groupBooksByStage(sample);
    expect(grouped.map((g) => g.stage)).toEqual(["foundations", "core_ml", "ai_engineering", "systems"]);
  });
});

describe("parseYouTubeVideoId", () => {
  it("extracts video IDs from watch, youtu.be, shorts, and embed URLs", () => {
    expect(parseYouTubeVideoId("https://www.youtube.com/watch?v=kCc8FmEb1nY")).toBe("kCc8FmEb1nY");
    expect(parseYouTubeVideoId("https://youtu.be/kCc8FmEb1nY?t=120")).toBe("kCc8FmEb1nY");
    expect(parseYouTubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(parseYouTubeVideoId("https://www.youtube.com/embed/aircAruvnKk")).toBe("aircAruvnKk");
    expect(parseYouTubeVideoId("not-a-valid-url")).toBeNull();
  });
});

describe("computeStreakSummary & Monthly Streak Freezes (3/month + milestones 5..250)", () => {
  const refDate = new Date("2026-12-14T12:00:00Z");

  it("lights a 1-day streak on arrival with 3/3 monthly freezes ready", () => {
    const summary = computeStreakSummary(["2026-12-14"], [], refDate);
    expect(summary.streakCount).toBe(1);
    expect(summary.weekDays).toHaveLength(7);
    expect(summary.weekDays[6].isToday).toBe(true);
    expect(summary.weekDays[6].active).toBe(true);
    expect(summary.freezesRemainingThisMonth).toBe(3);
    expect(summary.nextMilestone).toBe(5);
    expect(summary.daysToNext).toBe(4);
  });

  it("freezes a missed day automatically and unfreezes on return without losing the streak", () => {
    // Studied Dec 10, 11, 12 (3 days), missed Dec 13, came back Dec 14
    const active = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-14"];
    const rec = reconcileMonthlyFreezes(active, [], refDate);
    expect(rec.newlyFrozen).toEqual(["2026-12-13"]);
    expect(rec.streakBroken).toBe(false);

    const summary = computeStreakSummary(active, rec.frozenDays, refDate);
    expect(summary.streakCount).toBe(4);
    expect(summary.wasUnfrozenToday).toBe(true);
    expect(summary.isFrozenRightNow).toBe(false);
    expect(summary.freezesUsedThisMonth).toBe(1);
    expect(summary.freezesRemainingThisMonth).toBe(2);
    // Yesterday (index 5) on 7-day strip is marked frozen ❄️
    expect(summary.weekDays[5].frozen).toBe(true);
  });

  it("protects up to 3 missed days per month, breaks on 4th missed day, and refills to 3 next month", () => {
    // Missed 4 days (Dec 10, 11, 12, 13) after studying Dec 8, 9 -> exceeds 3 monthly freezes
    const brokenActive = ["2026-12-08", "2026-12-09", "2026-12-14"];
    const brokenSummary = computeStreakSummary(brokenActive, [], refDate);
    expect(brokenSummary.freezesRemainingThisMonth).toBe(0);
    expect(brokenSummary.streakCount).toBe(1);

    // Next month (Jan 2027) refills monthly freezes back to 3/3!
    const janRef = new Date("2027-01-02T12:00:00Z");
    const janSummary = computeStreakSummary(
      [...brokenActive, "2027-01-02"],
      ["2026-12-10", "2026-12-11", "2026-12-12"],
      janRef
    );
    expect(janSummary.freezesRemainingThisMonth).toBe(3);
  });

  it("triggers milestone tiers at 5, 10, 30, 50, 75, 100, 200, and 250 days", () => {
    const makeDays = (count: number) =>
      Array.from({ length: count }, (_, idx) => {
        const d = new Date(refDate);
        d.setUTCDate(d.getUTCDate() - idx);
        return d.toISOString().slice(0, 10);
      });

    for (const m of [5, 10, 30, 50, 75, 100, 200, 250]) {
      const s = computeStreakSummary(makeDays(m), [], refDate);
      expect(s.isMilestoneHit).toBe(true);
      expect(s.currentTier.days).toBe(m);
    }

    const d250 = computeStreakSummary(makeDays(250), [], refDate);
    expect(d250.nextMilestone).toBeNull();
  });
});

describe("Concept Atlas multi-maps (Big-O, DSA, Architecture, Core ML, LLMs)", () => {
  it("defines valid node and edge references across all specialized concept maps", () => {
    expect(CONCEPT_ATLAS_MAPS.length).toBeGreaterThanOrEqual(5);
    const ids = CONCEPT_ATLAS_MAPS.map((m) => m.id);
    expect(ids).toContain("big-o");
    expect(ids).toContain("dsa");

    for (const map of CONCEPT_ATLAS_MAPS) {
      const nodeSet = new Set(map.nodes.map((n) => n.id));
      expect(nodeSet.size).toBeGreaterThanOrEqual(5);
      for (const edge of map.edges) {
        expect(nodeSet.has(edge.source)).toBe(true);
        expect(nodeSet.has(edge.target)).toBe(true);
      }
    }
  });
});
