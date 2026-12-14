import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookCheck,
  Bookmark,
  Flame,
  LogOut,
  Settings,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";
import {
  fetchAllProgress,
  fetchNotes,
  fetchUserPreferences,
  fetchYouTubeLessons,
  getCurrentUser,
} from "@/shared/api/libraryApi";
import { computeStreakSummary, STREAK_MILESTONES } from "@/shared/lib/streak";
import { supabase } from "@/shared/lib/supabase";
import { useReaderStore } from "@/shared/store/useReaderStore";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onOpenStreak: () => void;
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
}) => {
  const navigate = useNavigate();
  const reduceMotion = useReaderStore((s) => s.reduceMotion);

  const { data: user } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
    enabled: open,
  });
  const { data: prefs } = useQuery({
    queryKey: ["preferences"],
    queryFn: fetchUserPreferences,
    enabled: open,
  });
  const { data: progress = [] } = useQuery({
    queryKey: ["progress"],
    queryFn: fetchAllProgress,
    enabled: open,
  });
  const { data: videos = [] } = useQuery({
    queryKey: ["youtube-lessons"],
    queryFn: fetchYouTubeLessons,
    enabled: open,
  });
  const { data: notes = [] } = useQuery({
    queryKey: ["notes-all"],
    queryFn: () => fetchNotes(),
    enabled: open,
  });

  const streak = useMemo(
    () => computeStreakSummary(prefs?.active_days ?? []),
    [prefs?.active_days]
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
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.95, y: 8 }}
          transition={{ type: "spring", stiffness: 360, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-2xl overflow-hidden space-y-5"
        >
          {/* Ambient Accent Halo */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-60"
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
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--accent)] to-sky-500 p-0.5 shadow-lg">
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
            <div className="h-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
              <div
                style={{ width: `${xpPct}%` }}
                className="h-full bg-gradient-to-r from-[var(--accent)] to-sky-400 transition-all duration-500"
              />
            </div>
          </div>

          {/* 4-Stat Bento Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                onClose();
                onOpenStreak();
              }}
              className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--flame)]/60 text-left transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--flame)]">
                <Flame className="w-3.5 h-3.5 fill-current" /> Streak
              </div>
              <div className="font-display font-bold text-xl mt-1 group-hover:text-[var(--flame)] transition-colors">
                {streak.streakCount} {streak.streakCount === 1 ? "Day" : "Days"}
              </div>
            </button>

            <div className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--accent)]">
                <BookCheck className="w-3.5 h-3.5" /> Lessons Done
              </div>
              <div className="font-display font-bold text-xl mt-1">{completedLessons}</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-rose-400">
                <Youtube className="w-3.5 h-3.5" /> Videos Watched
              </div>
              <div className="font-display font-bold text-xl mt-1">{watchedVideos}</div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--highlight)]">
                <Bookmark className="w-3.5 h-3.5" /> Saved Notes
              </div>
              <div className="font-display font-bold text-xl mt-1">{notes.length}</div>
            </div>
          </div>

          {/* Streak Milestone Badges */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[var(--highlight)]" /> Streak Milestones
            </div>
            <div className="grid grid-cols-5 gap-2">
              {STREAK_MILESTONES.map((m) => {
                const unlocked = streak.streakCount >= m;
                return (
                  <button
                    key={m}
                    onClick={() => {
                      onClose();
                      onOpenStreak();
                    }}
                    className={`py-2 rounded-xl border text-center transition-all cursor-pointer ${
                      unlocked
                        ? "border-[var(--flame)] bg-[var(--flame)]/15 text-[var(--flame)] font-bold shadow-sm"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] opacity-65 hover:opacity-100"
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
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
