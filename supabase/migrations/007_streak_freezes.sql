-- 007_streak_freezes.sql
-- Adds monthly Duolingo-style streak freeze tracking (3 freezes per calendar month)

alter table public.user_preferences
  add column if not exists frozen_days text[] not null default '{}';
