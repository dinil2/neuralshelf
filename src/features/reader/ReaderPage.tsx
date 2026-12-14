import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  Eye,
  Focus,
  HelpCircle,
  MessageSquarePlus,
  ScrollText,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  createNote,
  fetchAllProgress,
  fetchLessonById,
  fetchLessonFlashcards,
  fetchLessonQuiz,
  fetchNotes,
  upsertLessonProgress,
} from "@/shared/api/libraryApi";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { downloadMarkdown, lessonToMarkdown } from "@/shared/lib/exportMarkdown";
import { BlockRenderer } from "./blocks/BlockRenderer";
import { PomodoroTimer } from "./components/PomodoroTimer";
import { LessonQuiz } from "./components/LessonQuiz";
import { TutorDrawer } from "@/features/tutor/TutorDrawer";
import { CardSkeleton } from "@/shared/ui/Skeleton";

export const ReaderPage: React.FC = () => {
  const { lessonId } = useParams<{ lessonId: string }>();
  const queryClient = useQueryClient();

  const {
    focusMode,
    setFocusMode,
    fontSize,
    lineSpacing,
    contentWidth,
    dyslexiaFont,
    bionicReading,
    toggleBionicReading,
    reduceMotion,
  } = useReaderStore();

  const [blockIndex, setBlockIndex] = useState(0);
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorEli12, setTutorEli12] = useState(false);
  const [parkOpen, setParkOpen] = useState(false);
  const [parkText, setParkText] = useState("");
  const [completedBanner, setCompletedBanner] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ["lesson", lessonId],
    queryFn: () => fetchLessonById(lessonId!),
    enabled: Boolean(lessonId),
  });

  const { data: quiz = [] } = useQuery({
    queryKey: ["lesson-quiz", lessonId],
    queryFn: () => fetchLessonQuiz(lessonId!),
    enabled: Boolean(lessonId),
  });

  const { data: flashcards = [] } = useQuery({
    queryKey: ["lesson-flashcards", lessonId],
    queryFn: () => fetchLessonFlashcards(lessonId!),
    enabled: Boolean(lessonId),
  });

  const { data: notes = [] } = useQuery({
    queryKey: ["lesson-notes", lessonId],
    queryFn: () => fetchNotes(lessonId),
    enabled: Boolean(lessonId),
  });

  const { data: allProgress = [] } = useQuery({
    queryKey: ["progress"],
    queryFn: fetchAllProgress,
  });

  // Restore exact block position when opening lesson
  useEffect(() => {
    if (!lesson) return;
    const saved = allProgress.find((p) => p.lesson_id === lesson.id);
    if (saved && saved.last_block_index > 0 && saved.last_block_index < lesson.blocks.length) {
      setBlockIndex(saved.last_block_index);
    } else {
      setBlockIndex(0);
    }
  }, [lesson?.id]);

  // Save current block index quietly
  useEffect(() => {
    if (!lesson) return;
    const timer = setTimeout(() => {
      const existing = allProgress.find((p) => p.lesson_id === lesson.id);
      if (existing?.status === "completed") return;
      upsertLessonProgress({
        bookId: lesson.book_id,
        lessonId: lesson.id,
        status: "in_progress",
        lastBlockIndex: blockIndex,
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [blockIndex, lesson?.id]);

  // Keyboard arrow navigation in Focus Mode
  useEffect(() => {
    if (!focusMode || !lesson) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") {
        setBlockIndex((i) => Math.min(lesson.blocks.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setBlockIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusMode, lesson]);

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  if (isLoading) return <CardSkeleton count={3} />;
  if (!lesson) {
    return (
      <div className="ns-card p-8 text-center">
        <h2 className="font-display font-bold text-lg mb-2">Lesson not found</h2>
        <Link to="/library" className="text-sm text-[var(--accent)] hover:underline">
          Back to Library
        </Link>
      </div>
    );
  }

  const widthClass =
    contentWidth === "narrow" ? "max-w-2xl" : contentWidth === "wide" ? "max-w-5xl" : "max-w-3xl";
  const fontClass =
    fontSize === "sm" ? "text-sm" : fontSize === "lg" ? "text-lg" : fontSize === "xl" ? "text-xl" : "text-base";
  const leadingClass =
    lineSpacing === "normal" ? "leading-normal" : lineSpacing === "loose" ? "leading-loose" : "leading-relaxed";

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const toggleReadAloud = () => {
    if (!("speechSynthesis" in window)) {
      showToast("Read-aloud is not supported in this browser.");
      return;
    }
    if (speakingIndex !== null) {
      window.speechSynthesis.cancel();
      setSpeakingIndex(null);
      return;
    }

    const speakBlock = (idx: number) => {
      if (idx >= lesson.blocks.length) {
        setSpeakingIndex(null);
        return;
      }
      setSpeakingIndex(idx);
      const text = JSON.stringify(lesson.blocks[idx])
        .replace(/[{}\[\]"]+/g, " ")
        .replace(/\b(id|type|summary|title|detail|body|explanation)\b/g, "")
        .slice(0, 600);
      const utt = new SpeechSynthesisUtterance(text);
      utt.onend = () => speakBlock(idx + 1);
      window.speechSynthesis.speak(utt);
    };

    speakBlock(focusMode ? blockIndex : 0);
  };

  const handleCompleteLesson = async (quizScore?: number, quizTotal?: number) => {
    await upsertLessonProgress({
      bookId: lesson.book_id,
      lessonId: lesson.id,
      status: "completed",
      lastBlockIndex: lesson.blocks.length - 1,
      quizScore,
      quizTotal,
      xpEarned: 50,
    });
    setCompletedBanner(true);
    queryClient.invalidateQueries({ queryKey: ["progress"] });
    queryClient.invalidateQueries({ queryKey: ["preferences"] });
  };

  const handleParkThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parkText.trim()) return;
    await createNote({
      bookId: lesson.book_id,
      lessonId: lesson.id,
      kind: "parked_thought",
      content: parkText.trim(),
    });
    setParkText("");
    setParkOpen(false);
    showToast("Thought parked! Back to your lesson.");
    queryClient.invalidateQueries({ queryKey: ["lesson-notes", lesson.id] });
  };

  const handleBookmarkBlock = async (blockId: string, preview: string) => {
    await createNote({
      bookId: lesson.book_id,
      lessonId: lesson.id,
      blockId,
      kind: "bookmark",
      content: preview,
    });
    showToast("Block bookmarked to Notes.");
    queryClient.invalidateQueries({ queryKey: ["lesson-notes", lesson.id] });
  };

  const focusBlocks = lesson.blocks.filter((b) => b.type !== "source_ref");
  const sourceRefBlock = lesson.blocks.find((b) => b.type === "source_ref");
  const safeFocusIdx = Math.min(blockIndex, Math.max(0, focusBlocks.length - 1));
  const progressPct = Math.round(((safeFocusIdx + 1) / Math.max(1, focusBlocks.length)) * 100);

  return (
    <div className={`mx-auto ${widthClass} ${fontClass} ${leadingClass} ${dyslexiaFont ? "dyslexia-font" : ""} space-y-6`}>
      {/* Sticky ADHD-Friendly Top Bar */}
      <div className="sticky top-14 lg:top-2 z-20 -mx-2 px-3 py-2.5 rounded-2xl bg-[var(--bg)]/95 backdrop-blur-md border border-[var(--border)] flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            to={`/book/${lesson.book_id}`}
            className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
            title="Back to book"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="inline-flex rounded-xl bg-[var(--surface)] border border-[var(--border)] p-0.5">
            <button
              onClick={() => setFocusMode(false)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                !focusMode ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--muted)]"
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" /> Scroll
            </button>
            <button
              onClick={() => setFocusMode(true)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
                focusMode ? "bg-[var(--accent)] text-[var(--accent-fg)]" : "text-[var(--muted)]"
              }`}
            >
              <Focus className="w-3.5 h-3.5" /> Focus
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <PomodoroTimer />

          <button
            onClick={toggleBionicReading}
            className={`p-2 rounded-xl border text-xs cursor-pointer ${
              bionicReading
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
            title="Toggle bold-lead-letters reading aid"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            onClick={toggleReadAloud}
            className={`p-2 rounded-xl border text-xs cursor-pointer ${
              speakingIndex !== null
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
            title="Read aloud"
          >
            {speakingIndex !== null ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setParkOpen(true)}
            className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--muted)] hover:text-[var(--text)] flex items-center gap-1 cursor-pointer"
            title="Park a distracting thought without leaving the lesson"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Park</span>
          </button>

          <button
            onClick={() => {
              setTutorEli12(true);
              setTutorOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--highlight)]/15 border border-[var(--highlight)]/40 text-xs font-semibold text-[var(--highlight)] flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" /> I'm stuck
          </button>

          <button
            onClick={() => {
              setTutorEli12(false);
              setTutorOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-xs font-semibold text-[var(--accent)] flex items-center gap-1 cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" /> Tutor
          </button>

          <button
            onClick={() => downloadMarkdown(lesson.slug, lessonToMarkdown(lesson, notes))}
            className="p-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            title="Export lesson & notes to Markdown"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Lesson Header */}
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[var(--muted)]">
          <span>~{lesson.estimated_minutes} min read</span>
          <span>·</span>
          <span>Pages {lesson.start_page}–{lesson.end_page}</span>
          <span>·</span>
          <span>{focusBlocks.length} bite-sized cards</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
          {lesson.title}
        </h1>
      </header>

      {/* FOCUS MODE vs SCROLL MODE */}
      {focusMode ? (
        <div className="space-y-5">
          {/* Big Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-[var(--muted)]">
              <span>Card {safeFocusIdx + 1} of {focusBlocks.length}</span>
              <span className="text-[var(--accent)]">{progressPct}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-[var(--accent)] transition-all duration-300"
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={focusBlocks[safeFocusIdx]?.id}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
            >
              {focusBlocks[safeFocusIdx] && (
                <BlockRenderer
                  block={focusBlocks[safeFocusIdx]}
                  isSpoken={speakingIndex === safeFocusIdx}
                  onBookmark={handleBookmarkBlock}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {sourceRefBlock && <BlockRenderer block={sourceRefBlock} />}

          <div className="flex items-center justify-between pt-2">
            <button
              disabled={safeFocusIdx === 0}
              onClick={() => setBlockIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm font-medium disabled:opacity-40 flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Previous
            </button>

            {safeFocusIdx < focusBlocks.length - 1 ? (
              <button
                onClick={() => setBlockIndex((i) => Math.min(focusBlocks.length - 1, i + 1))}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                Next Card <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setFocusMode(false)}
                className="px-5 py-2.5 rounded-xl bg-[var(--success)] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                Go to Quiz & Wrap-Up <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {lesson.blocks.map((block, idx) => (
            <div key={block.id} onClick={() => setBlockIndex(idx)}>
              <BlockRenderer
                block={block}
                isSpoken={speakingIndex === idx}
                onBookmark={handleBookmarkBlock}
              />
            </div>
          ))}

          {/* Quiz */}
          <LessonQuiz
            questions={quiz}
            onFinish={(score, total) => void handleCompleteLesson(score, total)}
          />

          {/* Flashcards Preview */}
          {flashcards.length > 0 && (
            <section className="ns-card p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--accent)]" />
                  Flashcards Added to Your Spaced-Repetition Queue ({flashcards.length})
                </h3>
                <Link to="/review" className="text-xs font-semibold text-[var(--accent)] hover:underline">
                  Open Review Queue →
                </Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {flashcards.map((fc) => (
                  <div key={fc.id} className="p-3.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-1">
                    <div className="text-xs font-semibold text-[var(--text)]">{fc.front}</div>
                    <div className="text-xs text-[var(--muted)]">{fc.back}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Complete Lesson CTA */}
          {completedBanner ? (
            <div className="p-6 rounded-2xl bg-[var(--success)]/12 border border-[var(--success)]/40 text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-[var(--success)] font-display font-bold text-lg">
                <CheckCircle2 className="w-5 h-5" /> Lesson Complete! +50 XP
              </div>
              <p className="text-sm text-[var(--muted)]">
                Awesome focus! Your flashcards are now queued for spaced repetition.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <Link to="/" className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#0B0F14] text-sm font-semibold">
                  Next in Today's Mission
                </Link>
                <Link to={`/book/${lesson.book_id}`} className="px-4 py-2 rounded-xl border border-[var(--border)] text-sm">
                  Book Overview
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                onClick={() => void handleCompleteLesson()}
                className="px-6 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-semibold text-sm flex items-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Mark Lesson Complete (+50 XP)
              </button>
            </div>
          )}
        </div>
      )}

      {/* Park a Thought Modal */}
      {parkOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setParkOpen(false)}
        >
          <form
            onSubmit={handleParkThought}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md ns-card p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-base">Park a Distracting Thought</h3>
            <p className="text-xs text-[var(--muted)]">
              Dump it here so your brain can let go and stay in flow. You'll find it later in Notes.
            </p>
            <textarea
              value={parkText}
              onChange={(e) => setParkText(e.target.value)}
              rows={3}
              autoFocus
              placeholder="e.g., Check if Supabase Edge Functions support streaming..."
              className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setParkOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border)] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[#0B0F14] text-xs font-semibold cursor-pointer"
              >
                Park & Resume
              </button>
            </div>
          </form>
        </div>
      )}

      <TutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        initialEli12={tutorEli12}
      />

      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--accent)]/50 shadow-xl text-xs font-medium text-[var(--text)]">
          {toast}
        </div>
      )}
    </div>
  );
};
