/**
 * SM-2 Spaced Repetition Scheduler
 * Ratings: 0 = Again, 3 = Hard, 4 = Good, 5 = Easy
 */

export type ReviewRating = 0 | 3 | 4 | 5;

export interface Sm2State {
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
}

export interface Sm2Result extends Sm2State {
  next_review_at: string;
}

export function calculateNextReview(
  prev: Sm2State,
  rating: ReviewRating,
  now: Date = new Date()
): Sm2Result {
  let { ease_factor, interval_days, repetitions, lapses } = prev;

  if (rating < 3) {
    repetitions = 0;
    interval_days = 1;
    lapses += 1;
  } else {
    if (repetitions === 0) {
      interval_days = 1;
    } else if (repetitions === 1) {
      interval_days = 6;
    } else {
      interval_days = Math.round(interval_days * ease_factor);
    }

    if (rating === 3) {
      interval_days = Math.max(1, Math.round(interval_days * 0.8));
    } else if (rating === 5) {
      interval_days = Math.round(interval_days * 1.3);
    }

    repetitions += 1;
  }

  ease_factor = Number(
    Math.max(
      1.3,
      ease_factor + (0.1 - (5 - rating) * (0.08 + (5 - rating) * 0.02))
    ).toFixed(2)
  );

  const nextDate = new Date(now.getTime() + interval_days * 24 * 60 * 60 * 1000);

  return {
    ease_factor,
    interval_days,
    repetitions,
    lapses,
    next_review_at: nextDate.toISOString(),
  };
}
