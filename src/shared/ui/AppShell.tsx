import React, { useEffect, useMemo, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Compass,
  Flame,
  Home,
  Layers,
  LogOut,
  Menu,
  Moon,
  Network,
  Search,
  Settings,
  Sparkles,
  Sun,
  Upload,
  User,
  X,
  Youtube,
} from "lucide-react";
import { useReaderStore } from "@/shared/store/useReaderStore";
import { supabase } from "@/shared/lib/supabase";
import {
  fetchUserPreferences,
  getCurrentUser,
  recordDailyVisit,
} from "@/shared/api/libraryApi";
import { computeStreakSummary } from "@/shared/lib/streak";
import { CommandPalette } from "./CommandPalette";
import { FloatingTutorWidget } from "@/features/tutor/FloatingTutorWidget";
import { ProfileModal } from "@/features/profile/ProfileModal";
import { StreakCelebrationModal } from "@/features/streak/StreakCelebrationModal";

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
  const location = useLocation();
  const queryClient = useQueryClient();

  const theme = useReaderStore((s) => s.theme);
  const toggleTheme = useReaderStore((s) => s.toggleTheme);
  const reduceMotion = useReaderStore((s) => s.reduceMotion);
  const setCommandPaletteOpen = useReaderStore((s) => s.setCommandPaletteOpen);

  const [profileOpen, setProfileOpen] = useState(false);
  const [streakOpen, setStreakOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });
  const { data: prefs } = useQuery({
    queryKey: ["preferences"],
    queryFn: fetchUserPreferences,
  });

  // Record daily visit & auto-open Duolingo-style Fire Streak modal once per day on arrival
  useEffect(() => {
    let mounted = true;
    const today = new Date().toISOString().slice(0, 10);
    const seenKey = `ns-streak-popup-${today}`;

    recordDailyVisit()
      .then(() => {
        if (!mounted) return;
        void queryClient.invalidateQueries({ queryKey: ["preferences"] });
        if (!localStorage.getItem(seenKey)) {
          localStorage.setItem(seenKey, "1");
          setStreakOpen(true);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [queryClient]);

  // Listen for custom event from HomePage streak pill
  useEffect(() => {
    const onOpenStreak = () => setStreakOpen(true);
    window.addEventListener("ns:open-streak", onOpenStreak);
    return () => window.removeEventListener("ns:open-streak", onOpenStreak);
  }, []);

  const streak = useMemo(
    () => computeStreakSummary(prefs?.active_days ?? [], prefs?.frozen_days ?? []),
    [prefs?.active_days, prefs?.frozen_days]
  );

  const userInitial = ((user?.email ?? "N")[0] ?? "N").toUpperCase();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)] ns-bg-grid text-[var(--text)] relative">
      {/* Lightweight GPU-only Ambient Depth Planes (zero filter:blur shader cost) */}
      <div
        className="pointer-events-none fixed -top-40 -left-32 w-[540px] h-[540px] rounded-full opacity-35 z-0"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 22%, transparent) 0%, transparent 68%)",
        }}
      />
      <div
        className="pointer-events-none fixed -bottom-24 -right-24 w-[480px] h-[480px] rounded-full opacity-25 z-0"
        style={{
          background:
            "radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, transparent 68%)",
        }}
      />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-xl fixed inset-y-0 left-0 z-30">
        <div className="p-5 flex items-center justify-between border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt="NeuralShelf"
              className="w-8 h-8 rounded-xl shadow-sm"
            />
            <div>
              <div className="font-display font-bold text-base tracking-tight leading-none">
                NeuralShelf
              </div>
              <div className="text-[11px] text-[var(--muted)] mt-0.5">
                ADHD-First AI Study OS
              </div>
            </div>
          </div>

          {/* Mini Duolingo Fire Badge in Sidebar Header */}
          <button
            onClick={() => setStreakOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--flame)]/15 border border-[var(--flame)]/35 text-[var(--flame)] font-mono font-bold text-xs hover:scale-105 transition-transform cursor-pointer"
            title="View your Duolingo-style study streak"
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{streak.streakCount}</span>
          </button>
        </div>

        {/* Cmd+K Search Trigger */}
        <div className="px-4 pt-4 pb-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg)]/80 border border-[var(--border)] text-xs text-[var(--muted)] hover:border-[var(--accent)]/50 transition-colors cursor-pointer"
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
                  `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "text-[var(--accent)]"
                      : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-elevated)]/60"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 -z-10"
                      />
                    )}
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Dock: Round Profile Avatar BEFORE Theme Toggle + Sign Out */}
        <div className="p-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
          <button
            onClick={() => setProfileOpen(true)}
            className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[var(--accent)] to-sky-500 p-[1.5px] shrink-0 hover:scale-105 transition-transform cursor-pointer shadow-sm"
            title="Open your Profile & Stats"
            aria-label="Open Profile"
          >
            <span className="w-full h-full rounded-full bg-[var(--surface)] flex items-center justify-center font-display font-bold text-xs text-[var(--accent)]">
              {userInitial || <User className="w-4 h-4" />}
            </span>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--success)] ring-2 ring-[var(--surface)]" />
          </button>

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
            className="flex items-center justify-center p-2 rounded-xl text-xs font-medium text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--surface-elevated)] transition-colors cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-30 h-14 px-3.5 flex items-center justify-between bg-[var(--surface)]/90 backdrop-blur-xl border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" alt="NeuralShelf" className="w-7 h-7 rounded-lg" />
          <span className="font-display font-bold text-sm">NeuralShelf</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Mobile Fire Streak Pill */}
          <button
            onClick={() => setStreakOpen(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--flame)]/15 border border-[var(--flame)]/35 text-[var(--flame)] font-mono font-bold text-xs cursor-pointer"
            aria-label="Open streak"
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{streak.streakCount}</span>
          </button>

          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Round Profile Icon BEFORE Theme Button */}
          <button
            onClick={() => setProfileOpen(true)}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--accent)] to-sky-500 p-[1.5px] flex items-center justify-center cursor-pointer"
            aria-label="Open Profile"
            title="Profile"
          >
            <span className="w-full h-full rounded-full bg-[var(--surface)] flex items-center justify-center font-display font-bold text-xs text-[var(--accent)]">
              {userInitial}
            </span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Full Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 pt-14 bg-black/60 backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="bg-[var(--surface)] border-b border-[var(--border)] px-4 py-3 grid grid-cols-2 gap-1.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium ${
                      isActive
                        ? "bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30"
                        : "text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content with GPU-only Route Entrance Choreography */}
      <main className="relative z-10 flex-1 lg:pl-64 pt-14 lg:pt-0 pb-20 lg:pb-10 min-w-0">
        <motion.div
          key={location.pathname}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8"
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)]/95 backdrop-blur-xl border-t border-[var(--border)] flex justify-around py-2 px-1">
        {[
          { to: "/", label: "Home", icon: Home },
          { to: "/roadmap", label: "Path", icon: Compass },
          { to: "/library", label: "Books", icon: BookOpen },
          { to: "/notes", label: "Notes", icon: Bookmark },
          { to: "/videos", label: "YT", icon: Youtube },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium ${
                  isActive ? "text-[var(--accent)]" : "text-[var(--muted)]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="mobile-active-pill"
                      className="absolute inset-0 rounded-xl bg-[var(--accent-soft)] -z-10"
                    />
                  )}
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <CommandPalette />
      <FloatingTutorWidget />
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onOpenStreak={() => setStreakOpen(true)}
        user={user}
        prefs={prefs}
      />
      <StreakCelebrationModal
        open={streakOpen}
        onClose={() => setStreakOpen(false)}
        activeDays={prefs?.active_days ?? []}
        frozenDays={prefs?.frozen_days ?? []}
      />
    </div>
  );
};
