import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Compass,
  Home,
  Layers,
  LogOut,
  Moon,
  Network,
  Search,
  Settings,
  Sparkles,
  Sun,
  Upload,
  Youtube,
} from "lucide-react";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { supabase } from "@/shared/lib/supabase";
import { CommandPalette } from "./CommandPalette";
import { FloatingTutorWidget } from "@/features/tutor/FloatingTutorWidget";

const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/roadmap", label: "Roadmap", icon: Compass },
  { to: "/library", label: "Library", icon: BookOpen },
  { to: "/map", label: "Concept Map", icon: Network },
  { to: "/review", label: "Review", icon: Layers },
  { to: "/glossary", label: "Glossary", icon: Sparkles },
  { to: "/notes", label: "Notes", icon: Bookmark },
  { to: "/videos", label: "YT Studio", icon: Youtube },
  { to: "/upload", label: "Upload PDF", icon: Upload },
  { to: "/coverage", label: "Coverage", icon: CheckCircle2 },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const AppShell: React.FC = () => {
  const theme = useReaderStore((s) => s.theme);
  const toggleTheme = useReaderStore((s) => s.toggleTheme);
  const setCommandPaletteOpen = useReaderStore((s) => s.setCommandPaletteOpen);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-[var(--border)] bg-[var(--surface)]/70 backdrop-blur-md fixed inset-y-0 left-0 z-30">
        <div className="p-5 flex items-center justify-between border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/15 border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)] font-display font-bold">
              N
            </div>
            <div>
              <div className="font-display font-bold text-base tracking-tight leading-none">
                NeuralShelf
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                ADHD-First AI Study OS
              </div>
            </div>
          </div>
        </div>

        {/* Cmd+K Search Trigger */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--muted)] hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              Search or jump...
            </span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--border)]">
              Ctrl K
            </kbd>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <button
            onClick={toggleTheme}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title="Toggle Dark / Light theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button
            onClick={handleSignOut}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-30 h-14 px-4 flex items-center justify-between bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/15 border border-[var(--accent)]/40 flex items-center justify-center text-[var(--accent)] font-display font-bold text-sm">
            N
          </div>
          <span className="font-display font-bold text-sm">NeuralShelf</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)]"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)]"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pt-14 lg:pt-0 pb-20 lg:pb-10 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-md border-t border-[var(--border)] flex justify-around py-2 px-1">
        {[
          { to: "/", label: "Home", icon: Home },
          { to: "/roadmap", label: "Path", icon: Compass },
          { to: "/library", label: "Books", icon: BookOpen },
          { to: "/review", label: "Review", icon: Layers },
          { to: "/videos", label: "YT", icon: Youtube },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                  isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette />
      <FloatingTutorWidget />
    </div>
  );
};
