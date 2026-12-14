import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bookmark,
  ChevronDown,
  ChevronUp,
  Download,
  FileUp,
  Plus,
  Trash2,
  X,
  Youtube,
} from "lucide-react";
import { createNote, deleteNote, fetchNotes } from "@/shared/api/libraryApi";
import { downloadMarkdown } from "@/shared/lib/exportMarkdown";
import { EmptyState } from "@/shared/ui/Skeleton";
import { MarkdownNoteView } from "@/shared/ui/MarkdownNoteView";

export const NotesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [filter, setFilter] = useState<
    "all" | "video_note" | "parked_thought" | "bookmark" | "note"
  >("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteKind, setNoteKind] = useState<"note" | "video_note" | "parked_thought">("note");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const { data: notes = [] } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => fetchNotes(),
  });

  const filtered = filter === "all" ? notes : notes.filter((n) => n.kind === filter);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim() || saving) return;
    setSaving(true);
    try {
      const formattedContent =
        noteKind === "video_note" || !noteTitle.trim()
          ? noteBody.trim()
          : `## ${noteTitle.trim()}\n\n${noteBody.trim()}`;

      await createNote({
        kind: noteKind,
        highlightText: noteTitle.trim() || undefined,
        content: formattedContent,
      });
      setNoteTitle("");
      setNoteBody("");
      setCreateOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["notes-all"] });
      showToast("Note saved to your database!");
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    if (!text.trim()) {
      showToast("Uploaded file was empty.");
      return;
    }
    const cleanTitle = file.name.replace(/\.(md|markdown|txt)$/i, "");
    await createNote({
      kind: "note",
      highlightText: cleanTitle,
      content: text.trim().startsWith("#")
        ? text.trim()
        : `## ${cleanTitle}\n\n${text.trim()}`,
    });
    await queryClient.invalidateQueries({ queryKey: ["notes-all"] });
    showToast(`Uploaded "${cleanTitle}" into Notes!`);
  };

  const exportAll = () => {
    const md = [
      "# NeuralShelf — Personal Notes, Video Summaries & Parked Thoughts",
      "",
      ...filtered.map((n) =>
        n.kind === "video_note"
          ? `## [Video] ${n.highlight_text ?? "YouTube Lesson"}\n\n${n.content}\n`
          : `- **[${n.kind}]** ${n.content}`
      ),
    ].join("\n");
    downloadMarkdown("neuralshelf-notes.md", md);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            Notes & Video Summaries
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Full AI-generated YouTube lecture notes, uploaded Markdown/text notes, bookmarks, and parked thoughts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            onClick={() => setCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Note
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--accent)]/50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Upload a .md or .txt note file from your device"
          >
            <FileUp className="w-4 h-4 text-[var(--accent)]" /> Upload Note (.md/.txt)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,text/plain,text/markdown"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              void handleFileUpload(f);
              e.target.value = "";
            }}
          />

          {filtered.length > 0 && (
            <button
              onClick={exportAll}
              className="px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[var(--highlight)]" /> Export
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "All" },
            { key: "video_note", label: "Video Notes" },
            { key: "note", label: "My Notes" },
            { key: "parked_thought", label: "Parked Thoughts" },
            { key: "bookmark", label: "Bookmarks" },
          ] as const
        ).map((k) => (
          <button
            key={k.key}
            onClick={() => setFilter(k.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
              filter === k.key
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="No notes in this tab yet"
          description="Click '+ New Note' or 'Upload Note (.md/.txt)' above, or generate full lecture notes from a YouTube transcript in YT Studio."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const isVideo = n.kind === "video_note";
            const isOpen = expandedIds[n.id] ?? true;
            return (
              <div key={n.id} className="ns-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                          isVideo
                            ? "bg-[var(--accent-soft)] border-[var(--accent)]/40 text-[var(--accent)]"
                            : "bg-[var(--bg)] border-[var(--border)] text-[var(--highlight)]"
                        }`}
                      >
                        {isVideo && <Youtube className="w-3 h-3" />}
                        {n.kind.replace("_", " ")}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--muted)]">
                        {new Date(n.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    {n.highlight_text && (
                      <h2 className="font-display font-bold text-base text-[var(--text)] pt-1">
                        {n.highlight_text}
                      </h2>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() =>
                        downloadMarkdown(
                          `${(n.highlight_text ?? "note").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
                          n.highlight_text
                            ? `# ${n.highlight_text}\n\n${n.content}`
                            : n.content
                        )
                      }
                      className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--accent)] cursor-pointer"
                      title="Export as Markdown"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleExpand(n.id)}
                      className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                      title={isOpen ? "Collapse note" : "Expand note"}
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={async () => {
                        await deleteNote(n.id);
                        queryClient.invalidateQueries({ queryKey: ["notes-all"] });
                      }}
                      className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--danger)] cursor-pointer"
                      title="Delete note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="bg-[var(--bg)]/80 p-4 sm:p-5 rounded-xl border border-[var(--border)]">
                    <MarkdownNoteView content={n.content} />
                  </div>
                )}

                <div className="flex items-center gap-4 text-xs">
                  {isVideo && n.block_id && (
                    <Link
                      to={`/videos?v=${n.block_id}`}
                      className="text-[var(--accent)] font-semibold hover:underline"
                    >
                      Open Video in YT Studio →
                    </Link>
                  )}
                  {n.lesson_id && (
                    <Link
                      to={`/lesson/${n.lesson_id}`}
                      className="text-[var(--accent)] font-semibold hover:underline"
                    >
                      Jump to lesson →
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Paste New Note Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreateNote}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg ns-card p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Create or Paste a Note</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs text-[var(--muted)]">Title (optional)</label>
                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Transformer KV-Cache Summary"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted)]">Category</label>
                <select
                  value={noteKind}
                  onChange={(e) =>
                    setNoteKind(e.target.value as "note" | "video_note" | "parked_thought")
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm"
                >
                  <option value="note">Study Note</option>
                  <option value="video_note">Video Note</option>
                  <option value="parked_thought">Parked Thought</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[var(--muted)]">
                Note Content (Markdown supported: ## headings, - bullets, **bold**, ```code```)
              </label>
              <textarea
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                required
                rows={7}
                placeholder="Write or paste your study notes here..."
                className="w-full rounded-xl bg-[var(--bg)] border border-[var(--border)] p-3 text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !noteBody.trim()}
                className="px-5 py-2 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Note"}
              </button>
            </div>
          </form>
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
