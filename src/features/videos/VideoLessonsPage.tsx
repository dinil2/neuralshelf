import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  FileUp,
  Focus,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Youtube,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  createNote,
  createYouTubeLesson,
  deleteYouTubeLesson,
  fetchYouTubeLessons,
  generateVideoNotesApi,
  updateYouTubeLesson,
} from "@/shared/api/libraryApi";
import {
  fetchYouTubeMetadata,
  formatTimestamp,
  getYouTubeThumbnail,
  parseYouTubeVideoId,
} from "@/shared/lib/youtube";
import { TRACK_META } from "@/shared/lib/pathOrdering";
import type { TrackStage, YouTubeLesson } from "@/shared/types/database";
import { PomodoroTimer } from "@/features/reader/components/PomodoroTimer";
import { EmptyState } from "@/shared/ui/Skeleton";
import { MarkdownNoteView } from "@/shared/ui/MarkdownNoteView";
import { YouTubeResumePlayer } from "./YouTubeResumePlayer";

export const VideoLessonsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["youtube-lessons"],
    queryFn: fetchYouTubeLessons,
  });

  const [urlInput, setUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [track, setTrack] = useState<TrackStage>("ai_engineering");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [activeId, setActiveId] = useState<string | null>(searchParams.get("v"));
  const [theaterMode, setTheaterMode] = useState(false);
  const [playerZoom, setPlayerZoom] = useState<number>(100);
  const [statusFilter, setStatusFilter] = useState<"all" | "watching" | "completed" | "to_watch">("all");

  const [notesTab, setNotesTab] = useState<"ai_transcript" | "manual">("ai_transcript");
  const [transcriptInput, setTranscriptInput] = useState("");
  const [generatingNotes, setGeneratingNotes] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [parkText, setParkText] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const paramId = searchParams.get("v");
    if (paramId) setActiveId(paramId);
  }, [searchParams]);

  const activeVideo: YouTubeLesson | null =
    videos.find((v) => v.id === activeId) ??
    videos.find((v) => v.status === "watching") ??
    videos[0] ??
    null;

  useEffect(() => {
    if (!activeVideo) return;
    setNoteDraft(activeVideo.notes ?? "");
    setAiError(null);

    if (activeVideo.status === "to_watch") {
      updateYouTubeLesson(activeVideo.id, { status: "watching" })
        .then(() => queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] }))
        .catch(() => {});
    }
  }, [activeVideo?.id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const selectVideo = (video: YouTubeLesson) => {
    setActiveId(video.id);
    setSearchParams({ v: video.id }, { replace: true });
    if (video.status === "to_watch") {
      void updateYouTubeLesson(video.id, { status: "watching" }).then(() =>
        queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] })
      );
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSavePosition = (seconds: number) => {
    if (!activeVideo) return;
    updateYouTubeLesson(activeVideo.id, { last_position_seconds: seconds })
      .then(() => queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] }))
      .catch(() => {});
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const videoId = parseYouTubeVideoId(urlInput);
    if (!videoId) {
      setFormError("Please paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).");
      return;
    }

    setAdding(true);
    try {
      const cleanUrl = `https://www.youtube.com/watch?v=${videoId}`;
      const meta = await fetchYouTubeMetadata(cleanUrl);
      const finalTitle = titleInput.trim() || meta.title || `YouTube Lesson (${videoId})`;
      const created = await createYouTubeLesson({
        videoId,
        url: cleanUrl,
        title: finalTitle,
        channel: meta.channel ?? "",
        track,
      });
      await updateYouTubeLesson(created.id, { status: "watching" });
      setUrlInput("");
      setTitleInput("");
      setActiveId(created.id);
      setSearchParams({ v: created.id }, { replace: true });
      await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
      showToast("Added & started watching — timestamp saves automatically!");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save video.");
    } finally {
      setAdding(false);
    }
  };

  const handleGenerateAiNotes = async () => {
    if (!activeVideo || !transcriptInput.trim() || generatingNotes) return;
    setGeneratingNotes(true);
    setAiError(null);
    try {
      const markdown = await generateVideoNotesApi({
        videoTitle: activeVideo.title,
        transcript: transcriptInput.trim(),
      });
      // Save on the video record AND create a Video Note in the Notes tab
      await updateYouTubeLesson(activeVideo.id, { ai_notes: markdown });
      await createNote({
        kind: "video_note",
        blockId: activeVideo.id,
        highlightText: activeVideo.title,
        content: markdown,
        color: "#2DD4BF",
      });
      setTranscriptInput("");
      await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
      await queryClient.invalidateQueries({ queryKey: ["notes-all"] });
      showToast("Full AI study notes generated & saved to your Notes tab!");
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "Could not generate notes.");
    } finally {
      setGeneratingNotes(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeVideo) return;
    setSavingNote(true);
    try {
      await updateYouTubeLesson(activeVideo.id, { notes: noteDraft });
      if (noteDraft.trim()) {
        await createNote({
          kind: "video_note",
          blockId: activeVideo.id,
          highlightText: activeVideo.title,
          content: noteDraft.trim(),
          color: "#2DD4BF",
        });
        await queryClient.invalidateQueries({ queryKey: ["notes-all"] });
      }
      await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
      showToast("Saved & synced to Notes tab!");
    } finally {
      setSavingNote(false);
    }
  };

  const handleToggleWatched = async (video: YouTubeLesson) => {
    const nextStatus = video.status === "completed" ? "watching" : "completed";
    await updateYouTubeLesson(video.id, { status: nextStatus });
    await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
    await queryClient.invalidateQueries({ queryKey: ["preferences"] });
    if (nextStatus === "completed") showToast("Marked Watched! +30 XP");
  };

  const handleParkThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parkText.trim()) return;
    await createNote({
      kind: "parked_thought",
      content: activeVideo ? `[Video: ${activeVideo.title}] ${parkText.trim()}` : parkText.trim(),
    });
    setParkText("");
    showToast("Thought parked to Notes! Stay focused.");
  };

  const watchingCount = videos.filter((v) => v.status === "watching").length;
  const completedCount = videos.filter((v) => v.status === "completed").length;
  const toWatchCount = videos.filter((v) => v.status === "to_watch").length;
  const filteredVideos =
    statusFilter === "all" ? videos : videos.filter((v) => v.status === statusFilter);

  const playerHeightVh = Math.round(Math.min(84, Math.max(42, 66 * (playerZoom / 100))));

  return (
    <div className="space-y-5">
      {/* Compact Header + Controls */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[var(--accent)] flex items-center gap-1.5">
            <Youtube className="w-3.5 h-3.5" /> Zero-Distraction Video Studio
          </span>
          <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tight">
            YouTube Study Player
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeVideo && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs">
              <button
                onClick={() => setPlayerZoom((z) => Math.max(65, z - 10))}
                disabled={playerZoom <= 65}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-35 cursor-pointer"
                title="Zoom Out Player"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPlayerZoom(100)}
                className="px-1.5 font-mono text-[11px] font-semibold text-[var(--text)] hover:text-[var(--accent)] cursor-pointer"
                title="Reset Player Zoom to 100%"
              >
                {playerZoom}%
              </button>
              <button
                onClick={() => setPlayerZoom((z) => Math.min(130, z + 10))}
                disabled={playerZoom >= 130}
                className="p-1 rounded-lg text-[var(--muted)] hover:text-[var(--text)] disabled:opacity-35 cursor-pointer"
                title="Zoom In Player"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <PomodoroTimer />

          {activeVideo && (
            <button
              onClick={() => setTheaterMode((v) => !v)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                theaterMode
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
              title="Toggle Distraction-Free Focus Mode"
            >
              {theaterMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {theaterMode ? "Exit Focus" : "Focus Mode"}
            </button>
          )}
        </div>
      </header>

      {/* Paste YouTube URL Form */}
      {!theaterMode && (
        <form onSubmit={handleAddVideo} className="ns-card p-4 space-y-2.5">
          <div className="grid gap-2.5 md:grid-cols-12">
            <div className="md:col-span-5 relative">
              <Link2 className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-3" />
              <input
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
                placeholder="Paste YouTube URL (e.g. https://youtu.be/...)"
                className="w-full pl-10 pr-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="md:col-span-3">
              <input
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder="Custom title (optional — auto-fills)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as TrackStage)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                <option value="foundations">Foundations</option>
                <option value="core_ml">Core ML</option>
                <option value="deep_learning">Deep Learning</option>
                <option value="ai_engineering">AI Engineering</option>
                <option value="systems">Systems</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={adding}
                className="w-full py-2 px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" /> {adding ? "Adding..." : "Watch"}
              </button>
            </div>
          </div>
          {formError && <p className="text-xs text-[var(--danger)]">{formError}</p>}
        </form>
      )}

      {/* BIG CINEMA PLAYER WITH AUTO-RESUME */}
      {isLoading ? (
        <div className="ns-card p-10 text-center text-sm text-[var(--muted)]">Loading your video studio...</div>
      ) : !activeVideo ? (
        <EmptyState
          icon={<Youtube className="w-6 h-6" />}
          title="Paste your first YouTube lecture above"
          description="Watch lectures in a big, distraction-free cinema player — your exact watch timestamp and AI transcript notes save automatically to Supabase."
        />
      ) : (
        <div className="space-y-5">
          {/* Full-Width Zoomable Cinema Container */}
          <div className="flex justify-center">
            <div
              style={{
                width: `${Math.min(100, playerZoom)}%`,
                height: `${playerHeightVh}vh`,
              }}
              className="rounded-2xl overflow-hidden border border-[var(--border)] bg-black shadow-2xl transition-all duration-200 min-h-[260px]"
            >
              <YouTubeResumePlayer
                key={activeVideo.id}
                videoId={activeVideo.video_id}
                startSeconds={activeVideo.last_position_seconds ?? 0}
                onSavePosition={handleSavePosition}
              />
            </div>
          </div>

          {/* Active Video Meta & Mark Watched Bar */}
          <div className="ns-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider">
                <span className="text-[var(--accent)]">
                  {TRACK_META[activeVideo.track]?.label ?? activeVideo.track}
                </span>
                {activeVideo.channel && <span className="text-[var(--muted)]">· {activeVideo.channel}</span>}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] ${
                    activeVideo.status === "completed"
                      ? "bg-[var(--success)]/15 text-[var(--success)]"
                      : "bg-[var(--highlight)]/15 text-[var(--highlight)]"
                  }`}
                >
                  {activeVideo.status === "completed" ? "Watched ✓" : "Watching Now"}
                </span>
                {(activeVideo.last_position_seconds ?? 0) > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[10px]">
                    Auto-saved @ {formatTimestamp(activeVideo.last_position_seconds)}
                  </span>
                )}
              </div>
              <h2 className="font-display font-bold text-lg leading-snug">
                {activeVideo.title}
              </h2>
            </div>

            <button
              onClick={() => void handleToggleWatched(activeVideo)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                activeVideo.status === "completed"
                  ? "border-[var(--success)] bg-[var(--success)]/15 text-[var(--success)]"
                  : "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {activeVideo.status === "completed" ? "Watched ✓ (Undo)" : "Mark Watched (+30 XP)"}
            </button>
          </div>

          {/* AI Transcript-to-Notes + Manual Notes + Park a Thought */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="md:col-span-8 ns-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl bg-[var(--bg)] border border-[var(--border)] p-0.5">
                  <button
                    onClick={() => setNotesTab("ai_transcript")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      notesTab === "ai_transcript"
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Auto AI Notes (Transcript)
                  </button>
                  <button
                    onClick={() => setNotesTab("manual")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                      notesTab === "manual"
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" /> Quick Scratchpad
                  </button>
                </div>

                {activeVideo.ai_notes && (
                  <Link
                    to="/notes"
                    className="text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    View in Notes Tab →
                  </Link>
                )}
              </div>

              {notesTab === "ai_transcript" ? (
                <div className="space-y-3">
                  <p className="text-xs text-[var(--muted)]">
                    Copy the transcript from YouTube (<em>Description → Show transcript</em>), paste it below, and NeuralShelf will turn the whole lecture into structured ADHD-friendly notes and save them straight into your <strong>Notes</strong> tab!
                  </p>
                  <textarea
                    value={transcriptInput}
                    onChange={(e) => setTranscriptInput(e.target.value)}
                    rows={4}
                    placeholder="Paste YouTube video transcript here..."
                    className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3 text-xs font-mono text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                  {aiError && (
                    <div className="p-2.5 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/40 text-xs text-[var(--danger)]">
                      {aiError}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => void handleGenerateAiNotes()}
                      disabled={!transcriptInput.trim() || generatingNotes}
                      className="px-4 py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer"
                    >
                      {generatingNotes ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      {generatingNotes ? "Generating Full Study Notes..." : "Generate Full AI Notes & Save to Notes Tab"}
                    </button>

                    <label className="px-3.5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]/50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                      <FileUp className="w-3.5 h-3.5 text-[var(--accent)]" />
                      Upload Transcript / Note (.txt/.md)
                      <input
                        type="file"
                        accept=".txt,.md,.markdown,.srt,.vtt,text/plain"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const txt = await f.text();
                          setTranscriptInput(txt);
                          showToast(`Loaded "${f.name}" — click Generate or save directly!`);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  {activeVideo.ai_notes && (
                    <div className="mt-3 p-4 sm:p-5 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2 max-h-96 overflow-y-auto">
                      <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent)]">
                        Saved AI Study Notes for This Video
                      </div>
                      <MarkdownNoteView content={activeVideo.ai_notes} />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="px-3 py-1 rounded-lg bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/50 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer">
                      <FileUp className="w-3.5 h-3.5 text-[var(--accent)]" />
                      Upload Note File (.md/.txt)
                      <input
                        type="file"
                        accept=".txt,.md,.markdown,text/plain"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f || !activeVideo) return;
                          const txt = await f.text();
                          if (!txt.trim()) return;
                          setNoteDraft(txt);
                          await updateYouTubeLesson(activeVideo.id, { notes: txt });
                          await createNote({
                            kind: "video_note",
                            blockId: activeVideo.id,
                            highlightText: activeVideo.title,
                            content: txt.trim(),
                            color: "#2DD4BF",
                          });
                          await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
                          await queryClient.invalidateQueries({ queryKey: ["notes-all"] });
                          showToast("Uploaded video note & saved to Notes tab!");
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      onClick={() => void handleSaveNotes()}
                      disabled={savingNote}
                      className="px-3 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> {savingNote ? "Saving..." : "Save & Sync to Notes"}
                    </button>
                  </div>
                  <textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    rows={5}
                    placeholder="Jot down quick takeaways, timestamps (e.g. 12:40 — attention trick), or code snippets..."
                    className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3 text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              )}
            </div>

            <form onSubmit={handleParkThought} className="md:col-span-4 ns-card p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[var(--highlight)] flex items-center gap-1.5">
                  <Focus className="w-3.5 h-3.5" /> Park a Thought
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Distraction popped up? Dump it here so you don't open a new tab.
                </p>
                <textarea
                  value={parkText}
                  onChange={(e) => setParkText(e.target.value)}
                  rows={4}
                  placeholder="Dump thought here..."
                  className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-2.5 text-xs text-[var(--text)] focus:outline-none focus:border-[var(--highlight)]"
                />
              </div>
              <button
                type="submit"
                disabled={!parkText.trim()}
                className="w-full py-2 rounded-xl bg-[var(--highlight)]/15 border border-[var(--highlight)]/40 text-[var(--highlight)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Park & Keep Watching
              </button>
            </form>
          </div>

          {/* Watch History & Saved Queue */}
          {!theaterMode && (
            <section className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-display font-bold flex items-center gap-2">
                  <span>Your Watch History & Queue</span>
                  <span className="text-xs font-mono font-normal text-[var(--muted)]">
                    ({watchingCount} watching · {completedCount} watched · {toWatchCount} queued)
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { key: "all", label: `All (${videos.length})` },
                      { key: "watching", label: `Watching (${watchingCount})` },
                      { key: "completed", label: `Watched (${completedCount})` },
                      { key: "to_watch", label: `To Watch (${toWatchCount})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1 rounded-xl text-xs font-medium border cursor-pointer ${
                        statusFilter === tab.key
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredVideos.map((v) => {
                  const isSelected = v.id === activeVideo.id;
                  return (
                    <div
                      key={v.id}
                      onClick={() => selectVideo(v)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex gap-3 items-start ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                          : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent)]/50"
                      }`}
                    >
                      <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-black shrink-0">
                        <img
                          src={getYouTubeThumbnail(v.video_id)}
                          alt={v.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                          <Play className="w-4 h-4 text-white fill-white" />
                        </div>
                        {(v.last_position_seconds ?? 0) > 0 && (
                          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
                            {formatTimestamp(v.last_position_seconds)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="font-semibold text-xs leading-snug line-clamp-2 text-[var(--text)]">
                          {v.title}
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              v.status === "completed"
                                ? "text-[var(--success)]"
                                : v.status === "watching"
                                  ? "text-[var(--highlight)]"
                                  : "text-[var(--muted)]"
                            }`}
                          >
                            {v.status === "completed" ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" /> Watched
                              </>
                            ) : v.status === "watching" ? (
                              <>
                                <Eye className="w-3 h-3" /> Watching
                              </>
                            ) : (
                              <>
                                <Clock className="w-3 h-3" /> To Watch
                              </>
                            )}
                          </span>
                          <button
                            onClick={async (e) => {
                              e.stopPropagation();
                              await deleteYouTubeLesson(v.id);
                              await queryClient.invalidateQueries({ queryKey: ["youtube-lessons"] });
                            }}
                            className="p-1 text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                            title="Remove video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 lg:bottom-24 right-6 z-50 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--accent)]/50 shadow-xl text-xs font-medium text-[var(--text)]">
          {toast}
        </div>
      )}
    </div>
  );
};
