import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Sparkles, Trophy, X } from "lucide-react";
import { computeStreakSummary, STREAK_MILESTONES } from "@/shared/lib/streak";
import { useReaderStore } from "@/shared/store/useReaderStore";

interface StreakCelebrationModalProps {
  open: boolean;
  onClose: () => void;
  activeDays: string[];
}

export const StreakCelebrationModal: React.FC<StreakCelebrationModalProps> = ({
  open,
  onClose,
  activeDays,
}) => {
  const reduceMotion = useReaderStore((s) => s.reduceMotion);
  const [previewCount, setPreviewCount] = useState<number | null>(null);

  const effectiveDays = useMemo(() => {
    if (previewCount === null) return activeDays;
    // Generate synthetic dates for milestone preview (5, 10, 30, 50, 100)
    const out: string[] = [];
    const now = new Date();
    for (let i = 0; i < previewCount; i++) {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - i);
      out.push(d.toISOString().slice(0, 10));
    }
    return out;
  }, [activeDays, previewCount]);

  const summary = useMemo(() => computeStreakSummary(effectiveDays), [effectiveDays]);

  if (!open) return null;

  const isPlasma = summary.streakCount >= 100;
  const isPurple = summary.streakCount >= 50 && summary.streakCount < 100;

  const outerStop1 = isPlasma ? "#38BDF8" : isPurple ? "#C084FC" : "#FF4D00";
  const outerStop2 = isPlasma ? "#2DD4BF" : isPurple ? "#EC4899" : "#FF9500";
  const innerStop = isPlasma ? "#E0F2FE" : "#FFF3C4";

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => {
          setPreviewCount(null);
          onClose();
        }}
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.94, y: 10 }}
          transition={{ type: "spring", stiffness: 360, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-7 shadow-2xl overflow-hidden text-center"
        >
          {/* Ambient Top Flame Halo */}
          <div
            style={{
              background: `radial-gradient(circle at 50% 0%, ${summary.currentTier.accentHex}33, transparent 68%)`,
            }}
            className="pointer-events-none absolute inset-0"
          />

          <button
            onClick={() => {
              setPreviewCount(null);
              onClose();
            }}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer z-10"
            aria-label="Close streak modal"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Animated Multi-Layered Duolingo-Style 3D Flame SVG */}
          <div className="relative mx-auto w-32 h-36 flex items-center justify-center select-none">
            {/* Rising GPU Sparks */}
            <span
              style={{ backgroundColor: outerStop2 }}
              className="ns-spark-1 absolute top-5 left-7 w-2.5 h-2.5 rounded-full"
            />
            <span
              style={{ backgroundColor: outerStop1 }}
              className="ns-spark-2 absolute top-3 right-8 w-2 h-2 rounded-full"
            />
            <span
              style={{ backgroundColor: innerStop }}
              className="ns-spark-3 absolute top-8 right-5 w-1.5 h-1.5 rounded-full"
            />

            <svg
              viewBox="0 0 120 140"
              className="w-28 h-32 ns-flame-anim drop-shadow-[0_12px_24px_rgba(255,122,26,0.45)]"
              style={{ transform: `scale(${summary.currentTier.flameScale})` }}
            >
              <defs>
                <linearGradient id="nsFlameOuter" x1="60" y1="8" x2="60" y2="132" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={outerStop2} />
                  <stop offset="60%" stopColor={outerStop1} />
                  <stop offset="100%" stopColor="#B91C1C" />
                </linearGradient>
                <linearGradient id="nsFlameMid" x1="60" y1="36" x2="60" y2="128" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FDE047" />
                  <stop offset="100%" stopColor={outerStop2} />
                </linearGradient>
              </defs>
              {/* Outer Flame Body */}
              <path
                d="M62 8C62 8 98 42 98 82C98 109 79 130 60 130C41 130 22 109 22 82C22 61 34 45 39 38C39 49 46 54 46 54C43 33 54 17 62 8Z"
                fill="url(#nsFlameOuter)"
              />
              {/* Mid Bright Flame */}
              <path
                d="M61 40C61 40 84 62 84 88C84 106 73 121 60 121C47 121 36 106 36 88C36 73 46 61 52 54C52 63 58 66 58 66C56 54 58 46 61 40Z"
                fill="url(#nsFlameMid)"
              />
              {/* White-Hot Core */}
              <path
                d="M60 72C60 72 72 84 72 98C72 108 66 116 60 116C54 116 48 108 48 98C48 88 55 79 60 72Z"
                fill={innerStop}
              />
            </svg>
          </div>

          {/* Big Streak Counter */}
          <div className="relative space-y-1 mt-1">
            {summary.isMilestoneHit && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--highlight)]/15 border border-[var(--highlight)]/40 text-[var(--highlight)] text-[11px] font-mono font-bold uppercase tracking-wider mb-1">
                <Trophy className="w-3.5 h-3.5" /> Milestone Unlocked!
              </div>
            )}
            <div
              style={{ color: summary.currentTier.accentHex }}
              className="text-4xl sm:text-5xl font-display font-bold tracking-tight"
            >
              {summary.streakCount} {summary.streakCount === 1 ? "day" : "days"}
            </div>
            <h2 className="text-lg font-display font-bold text-[var(--text)]">
              {summary.currentTier.title}
            </h2>
            <p className="text-xs text-[var(--muted)] max-w-xs mx-auto leading-relaxed">
              {summary.currentTier.subtitle}
            </p>
          </div>

          {/* Duolingo-Style 7-Day Week Tracker */}
          <div className="mt-5 p-4 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
            <div className="grid grid-cols-7 gap-1.5">
              {summary.weekDays.map((d) => (
                <div key={d.date} className="flex flex-col items-center gap-1.5">
                  <span
                    className={`text-[11px] font-mono font-semibold ${
                      d.isToday ? "text-[var(--accent)]" : "text-[var(--muted)]"
                    }`}
                  >
                    {d.shortLabel}
                  </span>
                  <div
                    style={
                      d.active
                        ? {
                            backgroundColor: summary.currentTier.accentHex,
                            boxShadow: `0 0 14px ${summary.currentTier.accentHex}66`,
                          }
                        : undefined
                    }
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-transform ${
                      d.active
                        ? "text-white scale-105"
                        : d.isToday
                          ? "border-2 border-dashed border-[var(--accent)] text-[var(--muted)]"
                          : "bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]/50"
                    }`}
                  >
                    {d.active ? <Check className="w-4 h-4 stroke-[3]" /> : ""}
                  </div>
                </div>
              ))}
            </div>

            {summary.nextMilestone && (
              <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--muted)]">
                <span>Next milestone: <strong className="text-[var(--text)]">{summary.nextMilestone}-Day Fire</strong></span>
                <span className="font-mono text-[var(--accent)]">{summary.daysToNext}d to go</span>
              </div>
            )}
          </div>

          {/* Interactive Milestone Fire Preview Bar (5, 10, 30, 50, 100 days) */}
          <div className="mt-4 space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-[var(--highlight)]" /> Tap to preview milestone flames
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                onClick={() => setPreviewCount(null)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                  previewCount === null
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold"
                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                Mine
              </button>
              {STREAK_MILESTONES.map((m) => (
                <button
                  key={m}
                  onClick={() => setPreviewCount(m)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border cursor-pointer ${
                    previewCount === m
                      ? "border-[var(--highlight)] bg-[var(--highlight)]/15 text-[var(--highlight)] font-bold"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  {m}d 🔥
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => {
              setPreviewCount(null);
              onClose();
            }}
            style={{ backgroundColor: summary.currentTier.accentHex }}
            className="mt-5 w-full py-3 rounded-2xl text-white font-display font-bold text-sm shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
          >
            Keep the Flame Alive!
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
