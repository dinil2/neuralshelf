export const MONTHLY_FREEZE_ALLOWANCE = 3;

export const STREAK_MILESTONES = [5, 10, 30, 50, 75, 100, 200, 250] as const;

export interface WeekDayStatus {
  date: string;
  shortLabel: string;
  active: boolean;
  frozen: boolean;
  isToday: boolean;
}

export interface StreakTier {
  days: number;
  title: string;
  subtitle: string;
  flameScale: number;
  accentHex: string;
  flamePalette: {
    outerTop: string;
    outerMid: string;
    outerBottom: string;
    midTop: string;
    core: string;
  };
}

export interface StreakSummary {
  streakCount: number;
  consecutiveDays: number;
  totalActiveDays: number;
  weekDays: WeekDayStatus[];
  currentTier: StreakTier;
  nextMilestone: number | null;
  daysToNext: number;
  isMilestoneHit: boolean;
  monthlyFreezeAllowance: number;
  freezesUsedThisMonth: number;
  freezesRemainingThisMonth: number;
  isFrozenRightNow: boolean;
  wasUnfrozenToday: boolean;
}

const TIER_CONFIG: StreakTier[] = [
  {
    days: 250,
    title: "250-Day Principal AI Titan",
    subtitle: "Quarter-thousand days! Cosmic gold-violet supernova flame unlocked.",
    flameScale: 1.28,
    accentHex: "#F59E0B",
    flamePalette: {
      outerTop: "#FDE047",
      outerMid: "#F59E0B",
      outerBottom: "#7C3AED",
      midTop: "#FEF9C3",
      core: "#FFFFFF",
    },
  },
  {
    days: 200,
    title: "200-Day Double-Century Master",
    subtitle: "200 days of compounding engineering skill — emerald aurora flame unlocked!",
    flameScale: 1.25,
    accentHex: "#10B981",
    flamePalette: {
      outerTop: "#34D399",
      outerMid: "#10B981",
      outerBottom: "#0369A1",
      midTop: "#A7F3D0",
      core: "#ECFDF5",
    },
  },
  {
    days: 100,
    title: "100-Day AI Architect Legend",
    subtitle: "Triple-digit mastery! Blue-white plasma flame unlocked.",
    flameScale: 1.22,
    accentHex: "#38BDF8",
    flamePalette: {
      outerTop: "#2DD4BF",
      outerMid: "#38BDF8",
      outerBottom: "#1D4ED8",
      midTop: "#BAE6FD",
      core: "#F0F9FF",
    },
  },
  {
    days: 75,
    title: "75-Day Diamond Discipline",
    subtitle: "Three-quarters to 100! High-voltage crimson-magenta flame unlocked.",
    flameScale: 1.18,
    accentHex: "#EC4899",
    flamePalette: {
      outerTop: "#F472B6",
      outerMid: "#EC4899",
      outerBottom: "#9333EA",
      midTop: "#FBCFE8",
      core: "#FDF2F8",
    },
  },
  {
    days: 50,
    title: "50-Day Unstoppable Builder",
    subtitle: "Halfway to 100! Deep amethyst neural momentum.",
    flameScale: 1.15,
    accentHex: "#A855F7",
    flamePalette: {
      outerTop: "#E879F9",
      outerMid: "#A855F7",
      outerBottom: "#6D28D9",
      midTop: "#F3E8FF",
      core: "#FAF5FF",
    },
  },
  {
    days: 30,
    title: "30-Day Neural Habit",
    subtitle: "A full month of showing up for your future self!",
    flameScale: 1.11,
    accentHex: "#F43F5E",
    flamePalette: {
      outerTop: "#FB7185",
      outerMid: "#F43F5E",
      outerBottom: "#BE123C",
      midTop: "#FDE047",
      core: "#FFF1F2",
    },
  },
  {
    days: 10,
    title: "10-Day Double-Digit Fire",
    subtitle: "Double digits! Your brain now craves the daily quick win.",
    flameScale: 1.06,
    accentHex: "#F97316",
    flamePalette: {
      outerTop: "#FFB703",
      outerMid: "#F97316",
      outerBottom: "#C2410C",
      midTop: "#FDE047",
      core: "#FFFBEB",
    },
  },
  {
    days: 5,
    title: "5-Day High-Five Streak",
    subtitle: "First milestone unlocked! Consistency beats cramming.",
    flameScale: 1.03,
    accentHex: "#FB923C",
    flamePalette: {
      outerTop: "#FF9500",
      outerMid: "#FF5E00",
      outerBottom: "#B91C1C",
      midTop: "#FDE047",
      core: "#FFF3C4",
    },
  },
  {
    days: 1,
    title: "Daily Study Flame Lit",
    subtitle: "You showed up today — every AI engineer starts one day at a time!",
    flameScale: 1.0,
    accentHex: "#FF7A1A",
    flamePalette: {
      outerTop: "#FF9500",
      outerMid: "#FF4D00",
      outerBottom: "#B91C1C",
      midTop: "#FDE047",
      core: "#FFF3C4",
    },
  },
];

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parseIsoUtc(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function addDaysIso(iso: string, delta: number): string {
  const d = parseIsoUtc(iso);
  d.setUTCDate(d.getUTCDate() + delta);
  return toIsoDate(d);
}

/**
 * Reconciles missed days between the user's most recent active day and `referenceDate`
 * using Duolingo-style monthly Streak Freezes (3 per calendar month YYYY-MM).
 *
 * - For each missed day in chronological order:
 *   If that missed day's YYYY-MM has fewer than 3 frozen days used, 1 freeze is automatically
 *   consumed to protect the streak while you were away.
 *   If 0 freezes remain in that month, the streak breaks on that missed day and no further
 *   freezes are consumed.
 */
export function reconcileMonthlyFreezes(
  activeDays: string[] = [],
  frozenDays: string[] = [],
  referenceDate: Date = new Date()
): {
  frozenDays: string[];
  newlyFrozen: string[];
  streakBroken: boolean;
} {
  const todayStr = toIsoDate(referenceDate);
  const activeSorted = Array.from(new Set(activeDays.filter(Boolean))).sort();
  const frozenSet = new Set(frozenDays.filter((d) => Boolean(d) && !activeSorted.includes(d)));

  // Find latest active day strictly before today
  const priorActive = activeSorted.filter((d) => d < todayStr);
  if (priorActive.length === 0) {
    return {
      frozenDays: Array.from(frozenSet).sort(),
      newlyFrozen: [],
      streakBroken: false,
    };
  }

  const lastActive = priorActive[priorActive.length - 1];
  const newlyFrozen: string[] = [];
  let streakBroken = false;

  // Count freezes already used per YYYY-MM
  const usedByMonth = new Map<string, number>();
  for (const fd of frozenSet) {
    const ym = fd.slice(0, 7);
    usedByMonth.set(ym, (usedByMonth.get(ym) ?? 0) + 1);
  }

  let cursor = addDaysIso(lastActive, 1);
  // Guard against absurdly old dates (> 400 days)
  const diffMs = parseIsoUtc(todayStr).getTime() - parseIsoUtc(lastActive).getTime();
  const gapDays = Math.round(diffMs / 86_400_000) - 1;
  if (gapDays > 31) {
    return {
      frozenDays: Array.from(frozenSet).sort(),
      newlyFrozen: [],
      streakBroken: true,
    };
  }

  while (cursor < todayStr) {
    if (!frozenSet.has(cursor)) {
      const ym = cursor.slice(0, 7);
      const used = usedByMonth.get(ym) ?? 0;
      if (used < MONTHLY_FREEZE_ALLOWANCE) {
        frozenSet.add(cursor);
        usedByMonth.set(ym, used + 1);
        newlyFrozen.push(cursor);
      } else {
        streakBroken = true;
        break;
      }
    }
    cursor = addDaysIso(cursor, 1);
  }

  return {
    frozenDays: Array.from(frozenSet).sort(),
    newlyFrozen,
    streakBroken,
  };
}

export function computeStreakSummary(
  activeDays: string[] = [],
  frozenDays: string[] = [],
  referenceDate: Date = new Date()
): StreakSummary {
  const todayStr = toIsoDate(referenceDate);
  const yesterdayStr = addDaysIso(todayStr, -1);
  const currentMonth = todayStr.slice(0, 7);

  const activeSet = new Set(activeDays.filter(Boolean));
  // Auto-reconcile in memory too so UI previews & read-only views always reflect accurate freeze bridges
  const reconciled = reconcileMonthlyFreezes(activeDays, frozenDays, referenceDate);
  const frozenSet = new Set(reconciled.frozenDays.filter((d) => !activeSet.has(d)));

  const freezesUsedThisMonth = Array.from(frozenSet).filter((d) =>
    d.startsWith(currentMonth)
  ).length;
  const freezesRemainingThisMonth = Math.max(
    0,
    MONTHLY_FREEZE_ALLOWANCE - freezesUsedThisMonth
  );

  // Walk backward across unbroken chain of (active ∪ frozen) days.
  // Active days increment the streak count; frozen days preserve/bridge the chain without resetting!
  let streakCount = 0;
  let chainCursor = todayStr;

  if (!activeSet.has(chainCursor) && !frozenSet.has(chainCursor)) {
    chainCursor = yesterdayStr;
  }

  while (activeSet.has(chainCursor) || frozenSet.has(chainCursor)) {
    if (activeSet.has(chainCursor)) {
      streakCount += 1;
    }
    chainCursor = addDaysIso(chainCursor, -1);
  }

  // Is the streak currently encased in ice (today is frozen, or today not visited yet & yesterday was frozen)?
  const isFrozenRightNow =
    !activeSet.has(todayStr) &&
    streakCount > 0 &&
    (frozenSet.has(todayStr) || frozenSet.has(yesterdayStr));

  // Did the learner return today right after a frozen missed day, unfreezing & continuing the streak?
  const wasUnfrozenToday =
    activeSet.has(todayStr) && frozenSet.has(yesterdayStr) && streakCount > 1;

  // Build 7-day rolling strip ending today
  const weekDays: WeekDayStatus[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(referenceDate);
    d.setUTCDate(d.getUTCDate() - offset);
    const iso = toIsoDate(d);
    weekDays.push({
      date: iso,
      shortLabel: DAY_LABELS[d.getUTCDay()],
      active: activeSet.has(iso),
      frozen: !activeSet.has(iso) && frozenSet.has(iso),
      isToday: iso === todayStr,
    });
  }

  const effectiveForTier = Math.max(1, streakCount);
  const currentTier =
    TIER_CONFIG.find((t) => effectiveForTier >= t.days) ??
    TIER_CONFIG[TIER_CONFIG.length - 1];

  const nextMilestone = STREAK_MILESTONES.find((m) => m > streakCount) ?? null;
  const daysToNext = nextMilestone ? nextMilestone - streakCount : 0;
  const isMilestoneHit = (STREAK_MILESTONES as readonly number[]).includes(streakCount);

  return {
    streakCount,
    consecutiveDays: streakCount,
    totalActiveDays: activeSet.size,
    weekDays,
    currentTier,
    nextMilestone,
    daysToNext,
    isMilestoneHit,
    monthlyFreezeAllowance: MONTHLY_FREEZE_ALLOWANCE,
    freezesUsedThisMonth,
    freezesRemainingThisMonth,
    isFrozenRightNow,
    wasUnfrozenToday,
  };
}
