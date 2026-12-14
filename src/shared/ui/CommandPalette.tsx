import React, { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Compass,
  FileText,
  Home,
  Layers,
  Network,
  Search,
  Settings,
  Sparkles,
  Upload,
  CheckCircle2,
  Bookmark,
  Youtube,
} from "lucide-react";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { searchLibrary } from "@/shared/api/libraryApi";
import type { SearchResult } from "@/shared/types/database";

const NAV_COMMANDS = [
  { label: "Home — Up Next & Today's Mission", path: "/", icon: Home },
  { label: "Library — All Books", path: "/library", icon: BookOpen },
  { label: "Roadmap — Guided Reading Path", path: "/roadmap", icon: Compass },
  { label: "Concept Map — Cross-Book Graph", path: "/map", icon: Network },
  { label: "Review — Spaced Repetition Flashcards", path: "/review", icon: Layers },
  { label: "Glossary — Terms & Definitions", path: "/glossary", icon: Sparkles },
  { label: "Notes & Parked Thoughts", path: "/notes", icon: Bookmark },
  { label: "YT Studio — Distraction-Free YouTube Lessons", path: "/videos", icon: Youtube },
  { label: "Upload New PDF Book", path: "/upload", icon: Upload },
  { label: "Coverage Report", path: "/coverage", icon: CheckCircle2 },
  { label: "Settings — Reader & Timer", path: "/settings", icon: Settings },
];

export const CommandPalette: React.FC = () => {
  const open = useReaderStore((s) => s.commandPaletteOpen);
  const setOpen = useReaderStore((s) => s.setCommandPaletteOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchLibrary(query);
        setResults(res);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  const go = (path: string) => {
    setOpen(false);
    setQuery("");
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Palette" shouldFilter={!query.trim()}>
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
            <Search className="w-4 h-4 text-[var(--muted)] shrink-0" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search lessons, concepts, or jump to a page..."
              className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
              autoFocus
            />
            <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--surface-elevated)] text-[var(--muted)] border border-[var(--border)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1">
            {loading && (
              <div className="px-3 py-4 text-xs text-[var(--muted)] text-center">
                Searching your library...
              </div>
            )}

            {results.length > 0 && (
              <Command.Group heading="Library Matches" className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-2 py-1">
                {results.map((r) => (
                  <Command.Item
                    key={`${r.result_type}-${r.id}`}
                    value={r.title}
                    onSelect={() =>
                      go(r.lesson_id ? `/lesson/${r.lesson_id}` : `/glossary`)
                    }
                    className="flex items-start gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-sm text-[var(--text)] hover:bg-[var(--surface-elevated)] aria-selected:bg-[var(--accent-soft)]"
                  >
                    <FileText className="w-4 h-4 mt-0.5 text-[var(--accent)] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-medium truncate">{r.title}</div>
                      <div
                        className="text-xs text-[var(--muted)] line-clamp-1"
                        dangerouslySetInnerHTML={{ __html: r.snippet }}
                      />
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group heading="Quick Navigation" className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)] px-2 py-1">
              {NAV_COMMANDS.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.path}
                    value={item.label}
                    onSelect={() => go(item.path)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer text-sm text-[var(--text)] hover:bg-[var(--surface-elevated)] aria-selected:bg-[var(--accent-soft)]"
                  >
                    <Icon className="w-4 h-4 text-[var(--muted)]" />
                    <span>{item.label}</span>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
};
