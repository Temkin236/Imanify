import { AZKAR } from '../data/azkarData';
import { addDays, toKey, type DateKey } from '../lib/dates';
import type { AzkarItem, Language } from '../types';

export interface AzkarProgress {
  date: DateKey;
  counts: Record<number, number>;
  /** Days on which at least one dhikr was completed. */
  days: DateKey[];
}

export const emptyProgress = (): AzkarProgress => ({ date: toKey(new Date()), counts: {}, days: [] });

export function azkarTitle(item: AzkarItem, language: Language): string {
  return { en: item.title_en, am: item.title_am, ar: item.title_ar }[language];
}

/** Counters start again each day. The history of active days stays. */
export function forToday(progress: AzkarProgress, today = toKey(new Date())): AzkarProgress {
  return progress.date === today ? progress : { date: today, counts: {}, days: progress.days };
}

export function countOne(saved: AzkarProgress, item: AzkarItem): AzkarProgress {
  const progress = forToday(saved);
  const next = Math.min(item.count, (progress.counts[item.id] ?? 0) + 1);
  const finished = next === item.count && !progress.days.includes(progress.date);
  return {
    ...progress,
    counts: { ...progress.counts, [item.id]: next },
    days: finished ? [...progress.days, progress.date].slice(-366) : progress.days
  };
}

export function resetItems(saved: AzkarProgress, ids: number[]): AzkarProgress {
  const progress = forToday(saved);
  const counts = { ...progress.counts };
  for (const id of ids) delete counts[id];
  return { ...progress, counts };
}

export function categoryProgress(saved: AzkarProgress, category: AzkarItem['category']): { done: number; total: number } {
  const { counts } = forToday(saved);
  const items = AZKAR.filter((a) => a.category === category);
  return { done: items.filter((a) => (counts[a.id] ?? 0) >= a.count).length, total: items.length };
}

/** Consecutive days up to today, or up to yesterday while today is still open. */
export function dayStreak(days: DateKey[], today = toKey(new Date())): number {
  const set = new Set(days);
  let day = set.has(today) ? today : addDays(today, -1);
  let streak = 0;
  for (; set.has(day); day = addDays(day, -1)) streak++;
  return streak;
}
