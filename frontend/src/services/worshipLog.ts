import { JUZ_STARTS } from '../data/juz';
import { addDays, fromKey, toSeconds, type DateKey } from '../lib/dates';
import { toHijri } from './hijri';
import type { DayTimes } from './prayerTimes';
import { SURAHS } from './quran';

export type FastStatus = 'fasted' | 'missed' | 'excused';
export const FAST_STATUSES: FastStatus[] = ['fasted', 'missed', 'excused'];

export interface Place {
  surah: number;
  ayah: number;
}

export const DEEDS = ['prayer', 'quran', 'dhikr', 'dua', 'charity'] as const;
export type Deed = (typeof DEEDS)[number];

/** One night of prayer. It carries the date of the evening it began on. */
export interface Night {
  rakats?: number;
  from?: Place;
  to?: Place;
  deeds?: Deed[];
  reflection?: string;
}

/** Everything here is what the person marked. It stays on the device. */
export interface WorshipLog {
  fasts: Record<DateKey, FastStatus>;
  fastNotes: Record<DateKey, string>;
  /** The day the person said they are fasting. It becomes a record only when they confirm it. */
  fastingOn: DateKey | null;
  pages: Record<DateKey, number>;
  pageGoal: number;
  nights: Record<DateKey, Night>;
  juzPerNight: number;
}

export const EMPTY_LOG: WorshipLog = {
  fasts: {}, fastNotes: {}, fastingOn: null, pages: {}, pageGoal: 20, nights: {}, juzPerNight: 1
};

export function setFast(log: WorshipLog, day: DateKey, status: FastStatus | null): WorshipLog {
  const { [day]: _before, ...rest } = log.fasts;
  return {
    ...log,
    fasts: status ? { ...rest, [day]: status } : rest,
    fastingOn: log.fastingOn === day ? null : log.fastingOn
  };
}

/** How far the fasting day is by the clock. It says nothing about whether the fast was kept. */
export function fastClock(times: DayTimes, seconds: number): { phase: 'before' | 'during' | 'after'; percent: number; left: number } {
  const start = toSeconds(times.fajr);
  const end = toSeconds(times.maghrib);
  if (seconds < start) return { phase: 'before', percent: 0, left: start - seconds };
  if (seconds >= end) return { phase: 'after', percent: 100, left: 0 };
  return { phase: 'during', percent: Math.floor(((seconds - start) / (end - start)) * 100), left: end - seconds };
}

export type FastAdvice = 'eid' | 'tashriq' | 'white' | 'weekly' | null;

/** Days on which fasting is forbidden, or was a habit of the Prophet, peace be upon him. */
export function fastAdvice(day: DateKey, adjust = 0): FastAdvice {
  const hijri = toHijri(day, adjust);
  if ((hijri.month === 10 && hijri.day === 1) || (hijri.month === 12 && hijri.day === 10)) return 'eid';
  if (hijri.month === 12 && hijri.day >= 11 && hijri.day <= 13) return 'tashriq';
  if (hijri.month === 9) return null;
  if (hijri.day >= 13 && hijri.day <= 15) return 'white';
  return [1, 4].includes(fromKey(day).getDay()) ? 'weekly' : null;
}

/** After midnight and before Fajr it is still the night of the evening before. */
export function currentNight(today: DateKey, seconds: number, times: DayTimes | null): DateKey {
  return seconds < toSeconds(times?.fajr ?? '05:00') ? addDays(today, -1) : today;
}

const FIRST = SURAHS.reduce<number[]>((all, surah) => [...all, all.at(-1)! + surah.ayahs], [0]);
export const TOTAL_AYAHS = FIRST[114];

/** The number of an ayah counted from the start of the Quran, from 1 to 6236. */
export const placeToNumber = ({ surah, ayah }: Place) => FIRST[surah - 1] + ayah;

export function numberToPlace(n: number): Place {
  const surah = FIRST.findIndex((before, i) => n > before && n <= FIRST[i + 1]) + 1;
  return { surah, ayah: n - FIRST[surah - 1] };
}

/** Where to go on: the ayah after the last one read on an earlier night. Starts over after a whole reading. */
export function nextPlace(nights: Record<DateKey, Night>, night: DateKey): Place {
  const last = Object.keys(nights).filter((day) => day < night && nights[day].to).sort().at(-1);
  if (!last) return { surah: 1, ayah: 1 };
  return numberToPlace((placeToNumber(nights[last].to!) % TOTAL_AYAHS) + 1);
}

/** The end of the reading when it goes on for this many juz. A juz that was already begun counts as one. */
export function planEnd(from: Place, juz: number): Place {
  const start = placeToNumber(from);
  const starts = JUZ_STARTS.map(([surah, ayah]) => placeToNumber({ surah, ayah }));
  const current = starts.findLastIndex((n) => n <= start);
  const next = starts[current + juz];
  return numberToPlace(next ? next - 1 : TOTAL_AYAHS);
}

export function updateNight(log: WorshipLog, night: DateKey, change: Partial<Night>): WorshipLog {
  const { [night]: before, ...rest } = log.nights;
  const next = Object.fromEntries(Object.entries({ ...before, ...change })
    .filter(([, value]) => value !== undefined && value !== '' && value !== 0 && !(Array.isArray(value) && value.length === 0))) as Night;
  return { ...log, nights: Object.keys(next).length > 0 ? { ...rest, [night]: next } : rest };
}

export interface CharityEntry {
  id: string;
  date: DateKey;
  kind: 'sadaqah' | 'zakat' | 'fitr';
  amount?: number;
  currency?: string;
  note?: string;
}

/** Sums per currency. Different currencies are never added together. */
export function charityTotals(entries: CharityEntry[]): Array<[currency: string, total: number]> {
  const totals = new Map<string, number>();
  for (const { amount, currency } of entries) {
    if (amount && currency) totals.set(currency, (totals.get(currency) ?? 0) + amount);
  }
  return [...totals].sort(([a], [b]) => a.localeCompare(b));
}
