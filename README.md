# NeuralShelf

**Live Website:** https://neuralshelff.netlify.app

I built **NeuralShelf** for myself because I have **ADHD** and trying to learn AI engineering from 900-page PDF textbooks and YouTube tutorials was exhausting. I would open a huge PDF, lose my place, get overwhelmed by walls of text, or open YouTube to watch a lecture and end up 2 hours deep in random videos.

So I turned my study books and video lectures into one calm, private learning space that keeps everything bite-sized, visual, and focused.

---

## What NeuralShelf Does

NeuralShelf takes dense technical books (Python, Data Structures & Algorithms, C/C++, Machine Learning, Deep Learning, and AI Engineering) and turns them into short **3–7 minute interactive micro-lessons** so I never have to stare at a giant PDF again.

Whenever I add a new PDF book in the app, it automatically reads the chapters, turns them into structured lessons with diagrams, charts, formulas, code examples, quizzes, and flashcards, and puts them in the right order on my learning roadmap.

---

## How It Works

1. **Guided Roadmap (No Guessing What to Read Next)**
   - The Home page always shows one **"Up Next"** card and a small **"Today's Mission"** (1–3 lessons a day instead of a scary backlog).
   - Books are ordered from **Foundations → Core ML → Deep Learning → AI Engineering**, and overlapping chapters across books are merged so I don't study the same basics twice.
   - A **Concept Map** connects ideas across different books so I can see how everything fits together.

2. **Interactive Micro-Lessons (Instead of Walls of Text)**
   - Every lesson starts with a **TL;DR** and **"Why this matters"**, then explains the intuition with a real-world analogy before showing any math or code.
   - Lessons include **Mermaid flow diagrams**, **interactive charts**, **KaTeX math formulas** with plain-English meanings, **syntax-highlighted code**, **hands-on coding challenges** ("Build It Yourself" with hints), and **interactive labs** (Big-O scaling playground, Attention heatmap, Tokenizer counter, Bias–Variance slider, RAG simulator, and Pointer lab).

3. **Zero-Distraction YouTube Studio (`YT Studio`)**
   - I can paste any YouTube lecture link and watch it inside NeuralShelf in a big, zoomable cinema player — **no recommended sidebar, no Shorts, no comments**.
   - **Auto-resume to the exact second:** If I watch 1 hour of a lecture and close the tab, it saves my timestamp in the database and picks up right where I stopped.
   - **Auto AI Notes from Transcripts:** I can paste a video's transcript and let the AI turn the whole lecture into clean, formatted study notes saved directly into my **Notes** tab under the video's title.

4. **Built-In AI Tutor & Active Recall**
   - **Floating AI Tutor** in the bottom-right corner that already knows which lesson I'm reading.
   - **"I'm stuck" button** that explains a hard concept like I'm 12 using a simple analogy.
   - **Quizzes & Spaced Repetition Flashcards** (SM-2) that bring back cards right before I forget them.

---

## How It Improves Focus (ADHD-Friendly Design)

- **Focus Mode:** Shows just **one card at a time** with arrow-key navigation and a clear progress bar, so my brain never gets overwhelmed by a long page.
- **Continue Where I Left Off:** Reopens to the exact card in a lesson or exact second in a video.
- **Park a Thought:** When a random distracting idea pops into my head mid-lesson, I can dump it in one click without opening a new tab and review it later in Notes.
- **Reading Aids:** Adjustable font size, line spacing, content width, dyslexia-friendly font, **bold-lead-letters** (bionic reading), read-aloud audio, and a built-in **15-minute Pomodoro focus timer**.
- **Zero-Guilt Streak:** Tracks my study days and XP without punishing me for taking rest days.

---

## Tech Behind It

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Flow, Recharts, Mermaid, KaTeX, Shiki
- **Backend & AI:** Supabase (Auth, Postgres with Row-Level Security, Full-Text Search, Private Storage, Edge Functions) + Google Gemini
- **Hosting:** Netlify
