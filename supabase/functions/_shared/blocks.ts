import { z } from "https://esm.sh/zod@3.24.2";

export const WidgetIdSchema = z.enum([
  "gradient-descent",
  "attention-heatmap",
  "tokenizer-demo",
  "bias-variance",
  "sorting-visualizer",
  "big-o-playground",
  "memory-pointer-lab",
  "rag-pipeline-sim",
]);

export const TldrBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("tldr"),
  summary: z.array(z.string().min(1)).min(1).max(5),
  whyItMatters: z.string().min(1),
});

export const IntuitionBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("intuition"),
  title: z.string().min(1),
  analogy: z.string().min(1),
  explanation: z.string().min(1),
});

export const ConceptCardsBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("concept_cards"),
  title: z.string().optional(),
  cards: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(1),
        memoryHook: z.string().optional(),
        isExtraContext: z.boolean().optional(),
      })
    )
    .min(1),
});

export const ProseBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("prose"),
  heading: z.string().optional(),
  paragraphs: z.array(z.string().min(1)).optional(),
  bullets: z.array(z.string().min(1)).optional(),
  isExtraContext: z.boolean().optional(),
});

export const StepsBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("steps"),
  title: z.string().min(1),
  steps: z
    .array(
      z.object({
        title: z.string().min(1),
        detail: z.string().min(1),
        codeHint: z.string().optional(),
      })
    )
    .min(1),
});

export const TableBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("table"),
  title: z.string().optional(),
  headers: z.array(z.string().min(1)).min(1),
  rows: z.array(z.array(z.string())).min(1),
  caption: z.string().optional(),
});

export const CalloutBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("callout"),
  variant: z.enum(["tip", "warning", "common_mistake", "analogy", "extra_context"]),
  title: z.string().min(1),
  body: z.string().min(1),
});

export const MermaidBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("mermaid"),
  title: z.string().min(1),
  diagram: z.string().min(1),
  caption: z.string().optional(),
});

export const ChartBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("chart"),
  title: z.string().min(1),
  chartType: z.enum(["line", "bar", "area"]),
  xKey: z.string().min(1),
  series: z
    .array(
      z.object({
        key: z.string().min(1),
        label: z.string().min(1),
        color: z.string().optional(),
      })
    )
    .min(1),
  data: z.array(z.record(z.union([z.string(), z.number()]))).min(1),
  caption: z.string().optional(),
});

export const FormulaBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("formula"),
  title: z.string().optional(),
  latex: z.string().min(1),
  plainEnglish: z.string().min(1),
  variables: z
    .array(
      z.object({
        symbol: z.string().min(1),
        meaning: z.string().min(1),
      })
    )
    .optional(),
});

export const CodeBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("code"),
  title: z.string().min(1),
  language: z.string().min(1).default("python"),
  code: z.string().min(1),
  lineExplanations: z
    .array(
      z.object({
        lines: z.string().min(1),
        explanation: z.string().min(1),
      })
    )
    .default([]),
});

export const WidgetBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("widget"),
  widgetId: WidgetIdSchema,
  title: z.string().min(1),
  prompt: z.string().min(1),
  config: z.record(z.unknown()).optional(),
});

export const CheatSheetBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("cheat_sheet"),
  title: z.string().min(1),
  items: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .min(1),
});

export const SourceRefBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("source_ref"),
  bookTitle: z.string().min(1),
  chapterTitle: z.string().min(1),
  startPage: z.number().int().min(1),
  endPage: z.number().int().min(1),
});

export const LessonBlockSchema = z.discriminatedUnion("type", [
  TldrBlockSchema,
  IntuitionBlockSchema,
  ConceptCardsBlockSchema,
  ProseBlockSchema,
  StepsBlockSchema,
  TableBlockSchema,
  CalloutBlockSchema,
  MermaidBlockSchema,
  ChartBlockSchema,
  FormulaBlockSchema,
  CodeBlockSchema,
  WidgetBlockSchema,
  CheatSheetBlockSchema,
  SourceRefBlockSchema,
]);

export const QuizItemSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(6),
  correct_index: z.number().int().min(0),
  explanation: z.string().min(1),
  difficulty: z.number().int().min(1).max(5).default(2),
});

export const FlashcardItemSchema = z.object({
  front: z.string().min(1),
  back: z.string().min(1),
  hint: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const ConceptItemSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  short_definition: z.string().min(1),
  detailed_explanation: z.string().default(""),
  category: z.string().default("general"),
  difficulty: z.number().int().min(1).max(5).default(2),
});

export const GeneratedLessonSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  tldr: z.string().min(1),
  why_it_matters: z.string().min(1),
  estimated_minutes: z.number().int().min(2).max(12).default(5),
  start_page: z.number().int().min(1),
  end_page: z.number().int().min(1),
  covered_headings: z.array(z.string()).default([]),
  blocks: z.array(LessonBlockSchema).min(4),
  quiz: z.array(QuizItemSchema).min(3).max(5),
  flashcards: z.array(FlashcardItemSchema).min(3).max(6),
  concepts: z.array(ConceptItemSchema).default([]),
});

export const GeneratedChapterOutputSchema = z.object({
  lessons: z.array(GeneratedLessonSchema).min(1),
  coverage_report: z.object({
    items: z.array(
      z.object({
        heading: z.string().min(1),
        status: z.enum(["covered", "partial", "missing"]),
        lessonSlug: z.string().optional(),
      })
    ),
    coverage_pct: z.number().min(0).max(100),
  }),
});

export type LessonBlock = z.infer<typeof LessonBlockSchema>;
export type GeneratedLesson = z.infer<typeof GeneratedLessonSchema>;
export type GeneratedChapterOutput = z.infer<typeof GeneratedChapterOutputSchema>;
