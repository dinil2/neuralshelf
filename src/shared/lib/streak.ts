export const STREAK_MILESTONES = [5, 10, 30, 50, 100] as const;

export interface WeekDayStatus {
  date: string;
  shortLabel: string;
  active: boolean;
  isToday: boolean;
}

export interface StreakSummary {
  streakCount: number;
  consecutiveDays: number;
  weekDays: WeekDayStatus[];
  currentTier: {
    days: number;
    title: string;
    subtitle: string;
    flameScale: number;
    accentHex: string;
  };
  nextMilestone: number | null;
  daysToNext: number;
  isMilestoneHit: boolean;
}

const TIER_CONFIG = [
  {
    days: 100,
    title: "100-Day AI Architect Legend",
    subtitle: "Triple-digit mastery! Blue-white plasma flame unlocked.",
    flameScale: 1.25,
    accentHex: "#38BDF8",
  },
  {
    days: 50,
    title: "50-Day Unstoppable Builder",
    subtitle: "Halfway to 100! Deep neural momentum.",
    flameScale: 1.18,
    accentHex: "#A855F7",
  },
  {
    days: 30,
    title: "30-Day Neural Habit",
    subtitle: "A full month of showing up for your future self!",
    flameScale: 1.12,
    accentHex: "#F43F5E",
  },
  {
    days: 10,
    title: "10-Day Double-Digit Fire",
    subtitle: "Double digits! Your brain now craves the daily quick win.",
    flameScale: 1.07,
    accentHex: "#F97316",
  },
  {
    days: 5,
    title: "5-Day High-Five Streak",
    subtitle: "First milestone unlocked! Consistency beats cramming.",
    flameScale: 1.03,
    accentHex: "#FB923C",
  },
  {
    days: 1,
    title: "Daily Study Flame Lit",
    subtitle: "You showed up today — every AI engineer starts one day at a time!",
    flameScale: 1.0,
    accentHex: "#FF7A1A",
  },
];

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function computeStreakSummary(
  activeDays: string[] = [],
  referenceDate: Date = new Date()
): StreakSummary {
  const todayStr = referenceDate.toISOString().slice(0, 10);
  const uniqueSet = new Set(activeDays.filter(Boolean));
  // Ensure at least 0 or actual count
  const totalActive = uniqueSet.size;

  // Consecutive days ending today or yesterday
  let consecutive = 0;
  const cursor = new Date(referenceDate);
  const cursorToday = cursor.toISOString().slice(0, 10);
  if (!uniqueSet.has(cursorToday)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (uniqueSet.has(cursor.toISOString().slice(0, 10))) {
    consecutive += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  // Non-punishing ADHD-friendly streak count (never wipes total active days on a rest day)
  const streakCount = Math.max(consecutive, totalActive);

  // Build 7-day rolling strip ending today
  const weekDays: WeekDayStatus[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(referenceDate);
    d.setUTCDate(d.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    weekDays.push({
      date: iso,
      shortLabel: DAY_LABELS[d.getUTCDay()],
      active: uniqueSet.has(iso),
      isToday: iso === todayStr,
    });
  }

  const effectiveForTier = Math.max(1, streakCount);
  const currentTier =
    TIER_CONFIG.find((t) => effectiveForTier >= t.days) ?? TIER_CONFIG[TIER_CONFIG.length - 1];

  const nextMilestone = STREAK_MILESTONES.find((m) => m > streakCount) ?? null;
  const daysToNext = nextMilestone ? nextMilestone - streakCount : 0;
  const isMilestoneHit = (STREAK_MILESTONES as readonly number[]).includes(streakCount);

  return {
    streakCount,
    consecutiveDays: consecutive,
    weekDays,
    currentTier,
    nextMilestone,
    daysToNext,
    isMilestoneHit,
  };
}
