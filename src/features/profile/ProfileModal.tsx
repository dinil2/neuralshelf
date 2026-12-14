import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import {
  Award,
  BookCheck,
  Bookmark,
  Flame,
  LogOut,
  Settings,
  Snowflake,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";
import {
  fetchAllProgress,
  fetchNotes,
  fetchYouTubeLessons,
} from "@/shared/api/libraryApi";
import {
  computeStreakSummary,
  MONTHLY_FREEZE_ALLOWANCE,
  STREAK_MILESTONES,
} from "@/shared/lib/streak";
import { supabase } from "@/shared/lib/supabase";
import type { UserPreferences } from "@/shared/types/database";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onOpenStreak: () => void;
  user?: User | null;
  prefs?: UserPreferences | null;
}

function getRankTitle(level: number): string {
  if (level >= 8) return "Principal AI Systems Architect";
  if (level >= 6) return "Production AI Engineer";
  if (level >= 4) return "Deep Learning Builder";
  if (level >= 3) return "Core ML Practitioner";
  if (level >= 2) return "Algorithm Explorer";
  return "AI Engineering Apprentice";
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  open,
  onClose,
  onOpenStreak,
  user,
  prefs,
}) => {
  const navigate = useNavigate();

  // Keep lightweight stats warm in background cache so opening Profile never waits or re-renders mid-animation
  const { data: progress = [] } = useQuery({
    queryKey: ["progress"],
    queryFn: fetchAllProgress,
    staleTime: 120_000,
  });
  const { data: videos = [] } = useQuery({
    queryKey: ["youtube-lessons"],
    queryFn: fetchYouTubeLessons,
    staleTime: 120_000,
  });
  const { data: notes = [] } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => fetchNotes(),
    staleTime: 120_000,
  });

  const streak = useMemo(
    () => computeStreakSummary(prefs?.active_days ?? [], prefs?.frozen_days ?? []),
    [prefs?.active_days, prefs?.frozen_days]
  );

  if (!open) return null;

  const email = user?.email ?? "learner@neuralshelf.app";
  const displayName = email.split("@")[0];
  const initial = (displayName[0] ?? "N").toUpperCase();

  const xp = prefs?.xp_total ?? 0;
  const level = prefs?.level ?? 1;
  const xpInLevel = xp % 250;
  const xpPct = Math.min(100, Math.round((xpInLevel / 250) * 100));

  const completedLessons = progress.filter((p) => p.status === "completed").length;
  const watchedVideos = videos.filter((v) => v.status === "completed").length;

  return (
    <div
      className="ns-modal-overlay fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ns-modal-card relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 shadow-2xl space-y-4"
      >
        {/* Top Ambient Accent Halo (zero blur filter shader cost) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-55 rounded-t-3xl"
          style={{
            background:
              "radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--accent) 28%, transparent), transparent 72%)",
          }}
        />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer z-10"
          aria-label="Close profile"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Avatar + Identity */}
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-15 h-15 rounded-full bg-gradient-to-br from-[var(--accent)] to-sky-500 p-0.5 shadow-md">
              <div className="w-full h-full rounded-full bg-[var(--surface)] flex items-center justify-center font-display font-bold text-2xl text-[var(--accent)]">
                {initial}
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-[var(--accent)] text-[var(--accent-fg)] font-mono font-bold text-[10px] shadow">
              Lv.{level}
            </span>
          </div>

          <div className="min-w-0">
            <h2 className="font-display font-bold text-lg text-[var(--text)] truncate capitalize">
              {displayName}
            </h2>
            <p className="text-xs text-[var(--muted)] truncate">{email}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-mono text-[var(--accent)]">
              <Sparkles className="w-3 h-3" /> {getRankTitle(level)}
            </span>
          </div>
        </div>

        {/* XP Level Bar */}
        <div className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--muted)]">Level {level} Progress</span>
            <span className="text-[var(--accent)] font-semibold">
              {xpInLevel} / 250 XP ({xp} total)
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
            <div
              style={{ width: `${xpPct}%` }}
              className="h-full bg-gradient-to-r from-[var(--accent)] to-sky-400"
            />
          </div>
        </div>

        {/* Monthly Duolingo-Style Streak Freezes (3 / month) */}
        <button
          onClick={() => {
            onClose();
            onOpenStreak();
          }}
          className="w-full p-3.5 rounded-2xl bg-[var(--bg)] border border-sky-400/30 hover:border-sky-400/70 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-display font-bold text-sky-400">
              <Snowflake className="w-3.5 h-3.5" /> Monthly Streak Freezes
            </div>
            <p className="text-[11px] text-[var(--muted)] mt-0.5">
              {streak.freezesRemainingThisMonth} of {MONTHLY_FREEZE_ALLOWANCE} left this month · Auto-protects missed days
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {Array.from({ length: MONTHLY_FREEZE_ALLOWANCE }).map((_, idx) => {
              const available = idx < streak.freezesRemainingThisMonth;
              return (
                <span
                  key={idx}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center border text-xs ${
                    available
                      ? "bg-sky-500/18 border-sky-400/50 text-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.25)]"
                      : "bg-[var(--surface)] border-[var(--border)] text-[var(--muted)] opacity-40"
                  }`}
                >
                  ❄️
                </span>
              );
            })}
          </div>
        </button>

        {/* 4-Stat Bento Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={() => {
              onClose();
              onOpenStreak();
            }}
            className="p-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--flame)]/60 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--flame)]">
              <Flame className="w-3.5 h-3.5 fill-current" /> Streak
            </div>
            <div className="font-display font-bold text-xl mt-0.5 group-hover:text-[var(--flame)] transition-colors">
              {streak.streakCount} {streak.streakCount === 1 ? "Day" : "Days"}
            </div>
          </button>

          <div className="p-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--accent)]">
              <BookCheck className="w-3.5 h-3.5" /> Lessons Done
            </div>
            <div className="font-display font-bold text-xl mt-0.5">{completedLessons}</div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-400">
              <Youtube className="w-3.5 h-3.5" /> Videos Watched
            </div>
            <div className="font-display font-bold text-xl mt-0.5">{watchedVideos}</div>
          </div>

          <div className="p-3 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--highlight)]">
              <Bookmark className="w-3.5 h-3.5" /> Saved Notes
            </div>
            <div className="font-display font-bold text-xl mt-0.5">{notes.length}</div>
          </div>
        </div>

        {/* All 8 Streak Milestone Badges (5, 10, 30, 50, 75, 100, 200, 250) */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-[var(--highlight)]" /> Streak Milestones
          </div>
          <div className="grid grid-cols-4 gap-2">
            {STREAK_MILESTONES.map((m) => {
              const unlocked = streak.streakCount >= m;
              return (
                <button
                  key={m}
                  onClick={() => {
                    onClose();
                    onOpenStreak();
                  }}
                  className={`py-2 rounded-xl border text-center transition-colors cursor-pointer ${
                    unlocked
                      ? "border-[var(--flame)] bg-[var(--flame)]/15 text-[var(--flame)] font-bold shadow-sm"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="text-xs font-mono">{m}d</div>
                  <div className="text-[10px]">{unlocked ? "🔥" : "🔒"}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => {
              onClose();
              navigate("/settings");
            }}
            className="flex-1 py-2.5 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--accent)]/50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-[var(--accent)]" /> Preferences
          </button>
          <button
            onClick={async () => {
              onClose();
              await supabase.auth.signOut();
            }}
            className="py-2.5 px-4 rounded-xl bg-[var(--danger)]/12 border border-[var(--danger)]/35 text-[var(--danger)] text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[var(--danger)]/20 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
