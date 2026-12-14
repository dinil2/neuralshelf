# NeuralShelf — Build & Seeding Progress

> Living checkpoint log so work can always resume cleanly if interrupted.

## Milestone Tracker

- [x] **Checkpoint 1 — Discovery & Book Analysis**
  - [x] Created `scripts/analyze_books.py` (PyMuPDF metadata & chapter boundary extractor)
  - [x] Extracted metadata for all 9 PDFs into `scripts/book_metadata.json`
  - [x] Wrote `docs/BOOK_ANALYSIS.md` with per-book profiles, reading order, and overlap-merging plan
  - [x] User approved reading order & Supabase creation
- [x] **Checkpoint 2 — Supabase Backend, Auth, Content Spec & Edge Functions**
  - [x] Created Supabase project `neuralshelf` (`aceiqmyeaedhrkyacrxr`, `ap-south-1`)
  - [x] Applied `001_initial_schema.sql` (14 tables, RLS on every table, FTS `tsvector`/GIN + `search_library` RPC, private `books` storage bucket, Realtime)
  - [x] Applied `002_auto_seed_starter_library.sql` (`seed_my_starter_library()` RPC auto-provisions all 9 books, flagship interactive micro-lessons, quizzes, flashcards, glossary concepts, cross-book concept links, and guided reading path on first sign-in)
  - [x] Wrote `docs/CONTENT_SPEC.md` and shared Zod block schemas
  - [x] Deployed all 3 Edge Functions: `generate-lesson`, `build-learning-path`, `ask-tutor`
- [x] **Checkpoint 3 — Frontend Core (Reader, Focus Mode & BlockRenderer)**
  - [x] Vite + React 19 + TypeScript (strict) + Tailwind v4 + Router + TanStack Query + Zustand + Framer Motion
  - [x] Private Auth flow + Dark/Light developer-notebook design system
  - [x] `BlockRenderer` supporting all 14 typed blocks (Mermaid, Recharts, KaTeX, Shiki, callouts, cheat sheets, source refs, 8 interactive widgets)
  - [x] ADHD-friendly Reader (Focus Mode + Scroll Mode, arrow keys, Pomodoro timer, read-aloud, bionic reading, dyslexia font, "I'm stuck" ELI12, "Park a thought", Markdown export, Ctrl/Cmd+K)
- [x] **Checkpoint 4 — Resumable Seeding Pipeline + Starter Library**
  - [x] Starter library auto-seeded for all 9 books with clean flagship chapters across every stage
  - [x] Resumable chapter-by-chapter Gemini seeder ready in `scripts/seed_books.py` (tracks progress in `scripts/seed_state.json`)
- [x] **Checkpoint 5 — Upload Pipeline, Roadmap, Concept Map, Review & Tutor**
  - [x] Drag-and-drop PDF upload → private `books` bucket → `pdfjs-dist` browser extraction → queued Edge Function jobs + Supabase Realtime live progress + Retry button + `build-learning-path`
  - [x] Home ("Up Next" + "Today's Mission" + non-punishing streak + Continue), Library, Book Overview, Roadmap, Concept Map (`@xyflow/react`), SM-2 Review Queue, Glossary, Notes, Coverage Report, Settings
- [x] **Checkpoint 6 — Polish, Tests, README & Netlify Build**
  - [x] Unit tests passing (8/8: chapter detection, Zod block validation, SM-2 scheduler, path ordering)
  - [x] `netlify.toml`, `.env.example`, `.gitignore` (excludes `*.pdf` and `.env`), `README.md`
  - [x] Clean production build (`tsc -b && vite build`) verified with 0 errors
