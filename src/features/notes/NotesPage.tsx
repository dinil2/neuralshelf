import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, ChevronDown, ChevronUp, Download, Trash2, Youtube } from "lucide-react";
import { deleteNote, fetchNotes } from "@/shared/api/libraryApi";
import { downloadMarkdown } from "@/shared/lib/exportMarkdown";
import { EmptyState } from "@/shared/ui/Skeleton";
import { MarkdownNoteView } from "@/shared/ui/MarkdownNoteView";

export const NotesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "video_note" | "parked_thought" | "bookmark" | "note">("all");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const { data: notes = [] } = useQuery({ queryKey: ["notes-all"], queryFn: () => fetchNotes() });

  const filtered = filter === "all" ? notes : notes.filter((n) => n.kind === filter);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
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
            Full AI-generated YouTube lecture notes, lesson bookmarks, and parked thoughts in one searchable place.
          </p>
        </div>
        {filtered.length > 0 && (
          <button
            onClick={exportAll}
            className="px-4 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold flex items-center gap-2 self-start cursor-pointer"
          >
            <Download className="w-4 h-4 text-[var(--accent)]" /> Export Markdown
          </button>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: "All" },
            { key: "video_note", label: "Video Notes" },
            { key: "parked_thought", label: "Parked Thoughts" },
            { key: "bookmark", label: "Bookmarks" },
            { key: "note", label: "Notes" },
          ] as const
        ).map((k) => (
          <button
            key={k.key}
            onClick={() => setFilter(k.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
              filter === k.key
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="w-6 h-6" />}
          title="No notes saved yet"
          description="Generate full lecture notes from a YouTube transcript in YT Studio, bookmark lesson cards, or park thoughts while studying."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => {
            const isVideo = n.kind === "video_note";
            const isOpen = expandedIds[n.id] ?? isVideo;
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

                    {isVideo && (
                      <h2 className="font-display font-bold text-base text-[var(--text)] pt-1">
                        {n.highlight_text ?? "YouTube Lecture Notes"}
                      </h2>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isVideo && (
                      <>
                        <button
                          onClick={() =>
                            downloadMarkdown(
                              `${(n.highlight_text ?? "video-notes").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`,
                              `# ${n.highlight_text ?? "YouTube Lecture Notes"}\n\n${n.content}`
                            )
                          }
                          className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--accent)] cursor-pointer"
                          title="Export this video note as Markdown"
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
                      </>
                    )}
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

                {(!isVideo || isOpen) && (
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
    </div>
  );
};
