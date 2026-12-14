import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/shared/lib/supabase";
import {
  generateChapterLessonsApi,
  getCurrentUser,
  rebuildLearningPathApi,
} from "@/shared/api/libraryApi";
import { detectChapters, type DetectedChapter, type OutlineEntry } from "@/shared/lib/chapterDetector";
import type { ProcessingJob, TrackStage } from "@/shared/types/database";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const UploadPage: React.FC = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [track, setTrack] = useState<TrackStage>("ai_engineering");
  const [stageMessage, setStageMessage] = useState<string>("");
  const [activeBookId, setActiveBookId] = useState<string | null>(null);
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Store extracted page texts in memory for Retry button
  const pageTextsRef = useRef<string[]>([]);
  const chaptersRef = useRef<Array<DetectedChapter & { chapterId: string; jobId: string }>>([]);

  // Subscribe to Supabase Realtime updates on processing_jobs
  useEffect(() => {
    if (!activeBookId) return;
    const channel = supabase
      .channel(`jobs-${activeBookId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "processing_jobs",
          filter: `book_id=eq.${activeBookId}`,
        },
        (payload) => {
          const updated = payload.new as ProcessingJob;
          setJobs((prev) => {
            const exists = prev.some((j) => j.id === updated.id);
            if (exists) return prev.map((j) => (j.id === updated.id ? updated : j));
            return [...prev, updated].sort((a, b) => a.chapter_number - b.chapter_number);
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeBookId]);

  const handleFilePick = (picked: File | null) => {
    if (!picked) return;
    if (!picked.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file.");
      return;
    }
    setError(null);
    setFile(picked);
    setTitle(picked.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim());
  };

  const extractPdfInBrowser = async (pdfFile: File) => {
    setStageMessage("Extracting text and outline in your browser (pdfjs-dist)...");
    const buf = await pdfFile.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const pageTexts: string[] = [];

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      pageTexts.push(text);
    }

    const rawOutline = await pdf.getOutline();
    const outlineEntries: OutlineEntry[] = [];
    if (rawOutline) {
      const walk = async (items: typeof rawOutline, level: number) => {
        for (const item of items) {
          let pageNum = 1;
          try {
            const dest =
              typeof item.dest === "string"
                ? await pdf.getDestination(item.dest)
                : item.dest;
            if (dest && dest[0]) {
              const idx = await pdf.getPageIndex(dest[0]);
              pageNum = idx + 1;
            }
          } catch {
            // fallback
          }
          outlineEntries.push({ title: item.title, page: pageNum, level });
          if (item.items?.length) await walk(item.items, level + 1);
        }
      };
      await walk(rawOutline, 1);
    }

    return { pageCount: pdf.numPages, pageTexts, outlineEntries };
  };

  const runSingleChapter = async (
    bookId: string,
    bookTitle: string,
    ch: DetectedChapter & { chapterId: string; jobId: string }
  ) => {
    const chapterText = pageTextsRef.current
      .slice(ch.startPage - 1, ch.endPage)
      .join("\n\n");
    try {
      await generateChapterLessonsApi({
        bookId,
        chapterId: ch.chapterId,
        jobId: ch.jobId,
        bookTitle,
        chapterTitle: ch.title,
        chapterNumber: ch.chapterNumber,
        startPage: ch.startPage,
        endPage: ch.endPage,
        headings: ch.headings,
        chapterText,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Generation failed";
      await supabase
        .from("processing_jobs")
        .update({ status: "failed", error_message: msg, message: "Failed — click Retry" })
        .eq("id", ch.jobId);
    }
  };

  const startPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || busy) return;
    setBusy(true);
    setError(null);
    setDone(false);

    try {
      const user = await getCurrentUser();
      if (!user) throw new Error("You must be signed in.");

      // 1. Upload private PDF to Supabase Storage
      setStageMessage("Uploading PDF to private encrypted storage bucket...");
      const storagePath = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: uploadErr } = await supabase.storage
        .from("books")
        .upload(storagePath, file, { contentType: "application/pdf" });
      if (uploadErr) throw uploadErr;

      // 2. Extract text & detect chapters in browser
      const { pageCount, pageTexts, outlineEntries } = await extractPdfInBrowser(file);
      pageTextsRef.current = pageTexts;
      const detected = detectChapters(pageTexts, outlineEntries, 20);

      // 3. Create book row
      setStageMessage(`Detected ${detected.length} chapters. Creating library records...`);
      const { data: bookRow, error: bookErr } = await supabase
        .from("books")
        .insert({
          user_id: user.id,
          title: title || file.name,
          author: author || "Uploaded Author",
          filename: file.name,
          storage_path: storagePath,
          page_count: pageCount,
          chapter_count: detected.length,
          track,
          accent_color: "#2DD4BF",
          summary: `Auto-processed from ${file.name} (${pageCount} pages, ${detected.length} chapters).`,
          status: "processing",
        })
        .select("*")
        .single();
      if (bookErr || !bookRow) throw bookErr ?? new Error("Could not create book");
      setActiveBookId(bookRow.id);

      // 4. Create chapters & processing_jobs rows
      const queue: Array<DetectedChapter & { chapterId: string; jobId: string }> = [];
      const initialJobs: ProcessingJob[] = [];

      for (const ch of detected) {
        const { data: chRow, error: chErr } = await supabase
          .from("chapters")
          .insert({
            user_id: user.id,
            book_id: bookRow.id,
            chapter_number: ch.chapterNumber,
            title: ch.title,
            start_page: ch.startPage,
            end_page: ch.endPage,
            headings: ch.headings,
            status: "pending",
          })
          .select("id")
          .single();
        if (chErr || !chRow) throw chErr ?? new Error("Failed to create chapter");

        const { data: jobRow, error: jobErr } = await supabase
          .from("processing_jobs")
          .insert({
            user_id: user.id,
            book_id: bookRow.id,
            chapter_id: chRow.id,
            chapter_number: ch.chapterNumber,
            chapter_title: ch.title,
            status: "queued",
            progress_pct: 0,
            message: "Queued",
          })
          .select("*")
          .single();
        if (jobErr || !jobRow) throw jobErr ?? new Error("Failed to create processing job");

        queue.push({ ...ch, chapterId: chRow.id, jobId: jobRow.id });
        initialJobs.push(jobRow as ProcessingJob);
      }

      chaptersRef.current = queue;
      setJobs(initialJobs);

      // 5. Process chapters sequentially (free-tier Gemini friendly)
      for (let i = 0; i < queue.length; i++) {
        setStageMessage(`Chapter ${i + 1} of ${queue.length} — generating structured micro-lessons...`);
        await runSingleChapter(bookRow.id, bookRow.title, queue[i]);
      }

      // 6. Mark book ready & rebuild learning path
      await supabase.from("books").update({ status: "ready" }).eq("id", bookRow.id);
      setStageMessage("Re-ranking learning path and updating roadmap...");
      await rebuildLearningPathApi();

      await queryClient.invalidateQueries({ queryKey: ["books"] });
      await queryClient.invalidateQueries({ queryKey: ["lessons-all"] });
      setDone(true);
      setStageMessage("Done! Your book is live in Library and Roadmap — no redeploy needed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Auto-Convert Pipeline
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-bold mt-1">
          Upload a New Technical Book
        </h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          Drop any PDF below. It stays in your private bucket, extracts chapters in-browser, generates interactive micro-lessons via Gemini, and joins your Roadmap automatically.
        </p>
      </header>

      <form onSubmit={startPipeline} className="ns-card p-6 space-y-5">
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilePick(e.dataTransfer.files?.[0] ?? null);
          }}
          className="border-2 border-dashed border-[var(--border)] hover:border-[var(--accent)]/60 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-[var(--bg)]/50"
        >
          <FileUp className="w-8 h-8 text-[var(--accent)] mx-auto mb-3" />
          <div className="font-display font-semibold text-sm">
            {file ? file.name : "Drag & drop a PDF here, or click to browse"}
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">
            {file
              ? `${(file.size / (1024 * 1024)).toFixed(2)} MB · Private storage`
              : "Up to 100 MB · Private owner-only access"}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-[var(--muted)]">Book Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Designing Data-Intensive Apps"
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--muted)]">Author</label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Martin Kleppmann"
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--muted)]">Learning Track</label>
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as TrackStage)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm"
            >
              <option value="foundations">1. Foundations</option>
              <option value="core_ml">2. Core ML</option>
              <option value="deep_learning">3. Deep Learning</option>
              <option value="ai_engineering">4. AI Engineering</option>
              <option value="systems">Systems Side-Track</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-[var(--danger)]/12 border border-[var(--danger)]/40 text-xs text-[var(--danger)]">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={!file || busy}
          className="w-full py-3 rounded-xl bg-[var(--accent)] text-[#0B0F14] font-display font-bold text-sm disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {busy ? "Processing Book..." : "Upload & Convert into Interactive Lessons"}
        </button>
      </form>

      {/* Live Realtime Progress */}
      {(stageMessage || jobs.length > 0) && (
        <section className="ns-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-[var(--accent)]">{stageMessage}</div>
            {done && activeBookId && (
              <Link
                to={`/book/${activeBookId}`}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--success)] text-[#0B0F14] text-xs font-bold"
              >
                Open Book →
              </Link>
            )}
          </div>

          <div className="space-y-2">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {job.status === "completed" ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                  ) : job.status === "failed" ? (
                    <AlertCircle className="w-4 h-4 text-[var(--danger)] shrink-0" />
                  ) : job.status === "processing" ? (
                    <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" />
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--border)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-medium truncate">
                      Ch. {job.chapter_number}: {job.chapter_title}
                    </div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {job.error_message || job.message}
                    </div>
                  </div>
                </div>

                {job.status === "failed" && activeBookId && (
                  <button
                    onClick={() => {
                      const target = chaptersRef.current.find((c) => c.jobId === job.id);
                      if (target) void runSingleChapter(activeBookId, title, target);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--highlight)]/15 text-[var(--highlight)] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RefreshCw className="w-3 h-3" /> Retry
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
