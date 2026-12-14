# NeuralShelf — Content Specification (Single Source of Truth)

> This specification defines the exact pedagogy, block schema, coverage rules, and quality bar for **all** lessons in NeuralShelf — both seeded books and newly uploaded PDFs.
> It is reused directly as the system prompt of the `generate-lesson` Supabase Edge Function so every book looks and feels identical.

---

## 1. Learner Profile & Pedagogical Philosophy

- **Target Learner:** A 21-year-old software engineering student aiming to become a **Software Architect building AI systems for businesses**, who has **ADHD**.
- **Design Rules:**
  1. **Micro-lessons:** Every chapter is split into focused micro-lessons taking **3–7 minutes** to read.
  2. **Zero walls of text:** Never write paragraphs longer than 3–4 lines. Prefer bullets, numbered steps, tables, callouts, diagrams, and interactive cards.
  3. **Intuition before formalism:** Always start with a concrete real-world analogy or mental model before showing math, jargon, or syntax.
  4. **Faithful to the source:** Never invent facts, theorems, or page numbers. Anything added for extra clarity from outside the book **must** be explicitly labeled `"Extra context"`.
  5. **Complete coverage:** Every major heading in the source chapter must map to at least one micro-lesson and be tracked in the chapter's `coverage_report`.

---

## 2. Mandatory Lesson Structure (Exact Order)

Every lesson's `blocks` array **must** follow this pedagogical sequence:

1. **TL;DR & Why This Matters** (`tldr` block) — 2–3 crisp takeaway lines + a single "Why this matters for building real software/AI" sentence.
2. **Intuition First** (`intuition` block) — Plain-language explanation with a vivid real-world analogy before any math or code.
3. **Key Concepts** (`concept_cards` block) — 2–5 scannable concept cards (term, crisp 1–2 line definition, optional memory hook).
4. **Step-by-Step Explanation** — Mix of:
   - `steps` (numbered progression with titles + concise bullets)
   - `table` (comparisons, trade-offs, Big-O complexities, parameter references)
   - `callout` (`tip` | `warning` | `common_mistake` | `analogy` | `extra_context`)
   - `prose` (short 2–3 line micro-paragraphs or bullet lists; never a wall of text)
5. **Visuals** — Include at least one visual wherever a concept has structure, flow, comparison, or numbers:
   - `mermaid` (architectures, data flows, training loops, state machines, algorithm steps)
   - `chart` (Recharts `line`, `bar`, or `area` chart for quantitative comparisons, complexity curves, loss curves, benchmarks)
   - Never use random external image URLs.
6. **Formulas** (`formula` block, whenever math is present) — Valid KaTeX LaTeX expression + a mandatory one-line plain-English meaning + optional variable legend.
7. **Code Examples** (`code` block, whenever code/algorithms are present) — Clean runnable code (Python by default, or C/C++ for systems books) with syntax highlighting and concise line-by-line explanations.
8. **Interactive Widget** (`widget` block, where helpful) — Reference a registered widget by `widgetId`:
   - `gradient-descent` (learning rate & loss landscape playground)
   - `attention-heatmap` (token-to-token self-attention weights explorer)
   - `tokenizer-demo` (subword tokenization & token budget counter)
   - `bias-variance` (model complexity vs. train/validation error slider)
   - `sorting-visualizer` (step-by-step array sorting comparison)
   - `big-o-playground` (interactive input size $n$ vs. complexity curve explorer)
   - `memory-pointer-lab` (stack/heap address & pointer dereferencing visualizer)
   - `rag-pipeline-sim` (chunk size, top-$k$, and context window simulator)
9. **Cheat Sheet** (`cheat_sheet` block) — Compact quick-reference box of key rules, syntax, or decision criteria.
10. **Retention Checks** — Returned alongside `blocks` (and rendered at the end of the lesson):
    - **Quiz:** 3–5 multiple-choice questions with instant explanations.
    - **Flashcards:** 3–6 spaced-repetition cards (front, back, optional hint).
11. **Source Reference** (`source_ref` block) — Exact book title, chapter title, and page range (`start_page`–`end_page`).

---

## 3. Typed JSON Block Schema (Zod-Validated)

Every block has a unique `id: string` and a discriminated `type`:

| `type` | Required Fields | Purpose |
| :--- | :--- | :--- |
| `tldr` | `summary: string[]`, `whyItMatters: string` | 2–3 bullet TL;DR + relevance hook |
| `intuition` | `title: string`, `analogy: string`, `explanation: string` | Plain-English mental model before jargon |
| `concept_cards` | `cards: { term, definition, memoryHook?, isExtraContext? }[]` | Scannable key concept cards |
| `prose` | `heading?: string`, `paragraphs?: string[]`, `bullets?: string[]`, `isExtraContext?: boolean` | Short structured explanations |
| `steps` | `title: string`, `steps: { title, detail, codeHint? }[]` | Step-by-step walkthrough |
| `table` | `title?: string`, `headers: string[]`, `rows: string[][]`, `caption?: string` | Comparisons, trade-offs, complexities |
| `callout` | `variant: 'tip' \| 'warning' \| 'common_mistake' \| 'analogy' \| 'extra_context'`, `title: string`, `body: string` | Highlighted mental anchor |
| `mermaid` | `title: string`, `diagram: string`, `caption?: string` | Valid Mermaid flowchart/sequence/state/class diagram |
| `chart` | `title: string`, `chartType: 'line' \| 'bar' \| 'area'`, `xKey: string`, `series: { key, label, color? }[]`, `data: Record<string, string \| number>[]`, `caption?: string` | Recharts data visualization |
| `formula` | `title?: string`, `latex: string`, `plainEnglish: string`, `variables?: { symbol, meaning }[]` | KaTeX formula + plain-English translation |
| `code` | `title: string`, `language: string`, `code: string`, `lineExplanations: { lines, explanation }[]` | Shiki-highlighted code + line walkthrough |
| `widget` | `widgetId: WidgetId`, `title: string`, `prompt: string`, `config?: Record<string, unknown>` | Interactive learning widget |
| `cheat_sheet` | `title: string`, `items: { label, value }[]` | High-density review summary |
| `source_ref` | `bookTitle: string`, `chapterTitle: string`, `startPage: number`, `endPage: number` | Faithful source citation |

---

## 4. Coverage Guarantee Protocol

For every chapter:
1. Extract the chapter's real headings from the PDF outline (or section headings).
2. Map each heading to the micro-lesson(s) that cover it (`covered_headings`).
3. Record `coverage_report`:
   ```json
   {
     "items": [
       { "heading": "3.1 Convolutions", "status": "covered", "lessonSlug": "convolutions-feature-maps" }
     ],
     "coverage_pct": 100
   }
   ```
4. If any heading is `partial` or `missing`, set `chapters.coverage_status = 'partial'` so it is automatically flagged on `/coverage`. Only mark `clean` when 100% of chapter headings are covered.
