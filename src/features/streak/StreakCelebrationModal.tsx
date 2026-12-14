import React, { useMemo, useState } from "react";
import { Check, Snowflake, Sparkles, Trophy, X } from "lucide-react";
import {
  computeStreakSummary,
  MONTHLY_FREEZE_ALLOWANCE,
  STREAK_MILESTONES,
} from "@/shared/lib/streak";

interface StreakCelebrationModalProps {
  open: boolean;
  onClose: () => void;
  activeDays: string[];
  frozenDays?: string[];
}

type PreviewMode =
  | { kind: "mine" }
  | { kind: "frozen" }
  | { kind: "unfrozen" }
  | { kind: "milestone"; days: number };

export const StreakCelebrationModal: React.FC<StreakCelebrationModalProps> = ({
  open,
  onClose,
  activeDays,
  frozenDays = [],
}) => {
  const [preview, setPreview] = useState<PreviewMode>({ kind: "mine" });

  const { effectiveActive, effectiveFrozen } = useMemo(() => {
    const now = new Date();
    const isoOffset = (offsetDays: number) => {
      const d = new Date(now);
      d.setUTCDate(d.getUTCDate() - offsetDays);
      return d.toISOString().slice(0, 10);
    };

    if (preview.kind === "mine") {
      return { effectiveActive: activeDays, effectiveFrozen: frozenDays };
    }

    if (preview.kind === "frozen") {
      // Simulate a 4-day streak where today was missed & protected by 1 of the 3 monthly freezes!
      return {
        effectiveActive: [isoOffset(1), isoOffset(2), isoOffset(3), isoOffset(4)],
        effectiveFrozen: [isoOffset(0)],
      };
    }

    if (preview.kind === "unfrozen") {
      // Simulate missing yesterday (frozen ❄️) and returning today (unfrozen 🔥 to continue at 5 days!)
      return {
        effectiveActive: [
          isoOffset(0),
          isoOffset(2),
          isoOffset(3),
          isoOffset(4),
          isoOffset(5),
        ],
        effectiveFrozen: [isoOffset(1)],
      };
    }

    // Milestone preview (5, 10, 30, 50, 75, 100, 200, 250)
    const out: string[] = [];
    for (let i = 0; i < preview.days; i++) {
      out.push(isoOffset(i));
    }
    return { effectiveActive: out, effectiveFrozen: [] };
  }, [activeDays, frozenDays, preview]);

  const summary = useMemo(
    () => computeStreakSummary(effectiveActive, effectiveFrozen),
    [effectiveActive, effectiveFrozen]
  );

  if (!open) return null;

  const isFrozen = summary.isFrozenRightNow;
  const accentColor = isFrozen ? "#38BDF8" : summary.currentTier.accentHex;
  const palette = isFrozen
    ? {
        outerTop: "#7DD3FC",
        outerMid: "#38BDF8",
        outerBottom: "#0284C7",
        midTop: "#E0F2FE",
        core: "#FFFFFF",
      }
    : summary.currentTier.flamePalette;

  const handleClose = () => {
    setPreview({ kind: "mine" });
    onClose();
  };

  return (
    <div
      className="ns-modal-overlay fixed inset-0 z-50 bg-black/78 flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ns-modal-card relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 shadow-2xl text-center"
      >
        {/* Top Ambient Flame / Ice Halo */}
        <div
          style={{
            background: `radial-gradient(circle at 50% 0%, ${accentColor}33, transparent 68%)`,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 h-40 rounded-t-3xl"
        />

        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] cursor-pointer z-10"
          aria-label="Close streak modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Animated Multi-Layered Duolingo-Style 3D Flame / Ice Shield SVG */}
        <div className="relative mx-auto w-28 h-32 flex items-center justify-center select-none">
          <span
            style={{ backgroundColor: palette.outerTop }}
            className="ns-spark-1 absolute top-4 left-5 w-2.5 h-2.5 rounded-full"
          />
          <span
            style={{ backgroundColor: palette.outerMid }}
            className="ns-spark-2 absolute top-2 right-6 w-2 h-2 rounded-full"
          />
          <span
            style={{ backgroundColor: palette.core }}
            className="ns-spark-3 absolute top-7 right-4 w-1.5 h-1.5 rounded-full"
          />

          <svg
            viewBox="0 0 120 140"
            className="w-24 h-28 ns-flame-anim"
            style={{
              transform: `scale(${isFrozen ? 1.05 : summary.currentTier.flameScale})`,
              filter: `drop-shadow(0 10px 20px ${accentColor}66)`,
            }}
          >
            <defs>
              <linearGradient
                id="nsFlameOuter"
                x1="60"
                y1="8"
                x2="60"
                y2="132"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={palette.outerTop} />
                <stop offset="58%" stopColor={palette.outerMid} />
                <stop offset="100%" stopColor={palette.outerBottom} />
              </linearGradient>
              <linearGradient
                id="nsFlameMid"
                x1="60"
                y1="36"
                x2="60"
                y2="128"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={palette.midTop} />
                <stop offset="100%" stopColor={palette.outerTop} />
              </linearGradient>
            </defs>

            {/* Optional Ice Crystal Facet Shield when Frozen */}
            {isFrozen && (
              <polygon
                points="60,4 104,42 96,112 60,136 24,112 16,42"
                fill="rgba(56, 189, 248, 0.16)"
                stroke="#7DD3FC"
                strokeWidth="2.5"
              />
            )}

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
            {/* White-Hot / Ice Core */}
            <path
              d="M60 72C60 72 72 84 72 98C72 108 66 116 60 116C54 116 48 108 48 98C48 88 55 79 60 72Z"
              fill={palette.core}
            />
          </svg>
        </div>

        {/* Status / Milestone Pill */}
        <div className="relative space-y-1">
          {isFrozen && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/45 text-sky-300 text-[11px] font-mono font-bold uppercase tracking-wider mb-0.5">
              <Snowflake className="w-3.5 h-3.5" /> Streak Frozen · Protected in Ice!
            </div>
          )}
          {!isFrozen && summary.wasUnfrozenToday && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-[11px] font-mono font-bold uppercase tracking-wider mb-0.5">
              ❄️ → 🔥 Streak Unfrozen & Continued!
            </div>
          )}
          {!isFrozen && summary.isMilestoneHit && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--highlight)]/15 border border-[var(--highlight)]/40 text-[var(--highlight)] text-[11px] font-mono font-bold uppercase tracking-wider mb-0.5">
              <Trophy className="w-3.5 h-3.5" /> Milestone Unlocked!
            </div>
          )}

          <div
            style={{ color: accentColor }}
            className="text-4xl font-display font-bold tracking-tight"
          >
            {summary.streakCount} {summary.streakCount === 1 ? "day" : "days"}
          </div>
          <h2 className="text-base sm:text-lg font-display font-bold text-[var(--text)]">
            {isFrozen
              ? "Streak Frozen — Safe Until You Return!"
              : summary.wasUnfrozenToday
                ? `Welcome Back! ${summary.currentTier.title}`
                : summary.currentTier.title}
          </h2>
          <p className="text-xs text-[var(--muted)] max-w-xs mx-auto leading-relaxed">
            {isFrozen
              ? "You missed a day, so 1 monthly Streak Freeze automatically locked your streak in ice. Come back tomorrow and it unfreezes automatically!"
              : summary.wasUnfrozenToday
                ? "Your monthly Streak Freeze saved yesterday in ice, and visiting today unfroze your flame so you kept every single day!"
                : summary.currentTier.subtitle}
          </p>
        </div>

        {/* Duolingo-Style 7-Day Week Tracker (Shows 🔥 Active & ❄️ Frozen Days) */}
        <div className="mt-4 p-3.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)]">
          <div className="grid grid-cols-7 gap-1.5">
            {summary.weekDays.map((d) => (
              <div key={d.date} className="flex flex-col items-center gap-1">
                <span
                  className={`text-[10px] font-mono font-semibold ${
                    d.isToday ? "text-[var(--accent)]" : "text-[var(--muted)]"
                  }`}
                >
                  {d.shortLabel}
                </span>
                <div
                  style={
                    d.active
                      ? {
                          backgroundColor: accentColor,
                          boxShadow: `0 0 12px ${accentColor}66`,
                        }
                      : undefined
                  }
                  title={
                    d.frozen
                      ? `${d.date} — Saved by Monthly Streak Freeze ❄️`
                      : d.active
                        ? `${d.date} — Study Flame Active 🔥`
                        : d.date
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    d.active
                      ? "text-white"
                      : d.frozen
                        ? "bg-sky-500/20 border-2 border-sky-400 text-sky-300 shadow-[0_0_10px_rgba(56,189,248,0.35)]"
                        : d.isToday
                          ? "border-2 border-dashed border-[var(--accent)] text-[var(--muted)]"
                          : "bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]/50"
                  }`}
                >
                  {d.active ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : d.frozen ? (
                    <span className="text-[11px] leading-none">❄️</span>
                  ) : (
                    ""
                  )}
                </div>
              </div>
            ))}
          </div>

          {summary.nextMilestone && (
            <div className="mt-2.5 pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--muted)]">
              <span>
                Next milestone:{" "}
                <strong className="text-[var(--text)]">{summary.nextMilestone}-Day Fire</strong>
              </span>
              <span className="font-mono text-[var(--accent)]">{summary.daysToNext}d to go</span>
            </div>
          )}
        </div>

        {/* Duolingo-Style Monthly Streak Freeze Shield Bar (3 per month) */}
        <div className="mt-3 p-3 rounded-2xl bg-[var(--bg)] border border-sky-400/30 flex items-center justify-between gap-3 text-left">
          <div className="min-w-0">
            <div className="text-xs font-display font-bold text-sky-400 flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5 shrink-0" />
              <span>
                {summary.freezesRemainingThisMonth} / {MONTHLY_FREEZE_ALLOWANCE} Streak Freezes
              </span>
            </div>
            <p className="text-[10px] text-[var(--muted)] leading-snug mt-0.5">
              3 free shields every month. Miss a day → freezes in ❄️ ice, then unfreezes when you return!
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {Array.from({ length: MONTHLY_FREEZE_ALLOWANCE }).map((_, idx) => {
              const available = idx < summary.freezesRemainingThisMonth;
              return (
                <span
                  key={idx}
                  className={`w-7 h-7 rounded-xl flex items-center justify-center border text-xs ${
                    available
                      ? "bg-sky-500/20 border-sky-400/60 text-sky-200"
                      : "bg-[var(--surface)] border-[var(--border)] opacity-35"
                  }`}
                >
                  ❄️
                </span>
              );
            })}
          </div>
        </div>

        {/* Interactive Preview Bar: Frozen, Unfrozen & All 8 Milestones (5..250) */}
        <div className="mt-3.5 space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[var(--muted)] flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-[var(--highlight)]" /> Preview Freeze & Milestone Flames
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1">
            <button
              onClick={() => setPreview({ kind: "mine" })}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer ${
                preview.kind === "mine"
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)]"
              }`}
            >
              Mine
            </button>
            <button
              onClick={() => setPreview({ kind: "frozen" })}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer ${
                preview.kind === "frozen"
                  ? "border-sky-400 bg-sky-500/20 text-sky-300 font-bold"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-sky-300"
              }`}
            >
              Frozen ❄️
            </button>
            <button
              onClick={() => setPreview({ kind: "unfrozen" })}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer ${
                preview.kind === "unfrozen"
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 font-bold"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-emerald-300"
              }`}
            >
              Unfrozen 🔥
            </button>
            {STREAK_MILESTONES.map((m) => (
              <button
                key={m}
                onClick={() => setPreview({ kind: "milestone", days: m })}
                className={`px-2 py-1 rounded-lg text-[10px] font-mono border cursor-pointer ${
                  preview.kind === "milestone" && preview.days === m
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
          onClick={handleClose}
          style={{ backgroundColor: accentColor }}
          className="mt-4 w-full py-2.5 rounded-2xl text-slate-950 font-display font-bold text-sm shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
        >
          {isFrozen ? "Got It — Unfreeze Tomorrow!" : "Keep the Flame Alive!"}
        </button>
      </div>
    </div>
  );
};
