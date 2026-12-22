import { addDays, type DateKey } from '../lib/dates';
import { toHijri } from './hijri';

/**
 * Only dates that are fixed in the Hijri calendar. `differs` marks days whose
 * date or observance Muslims do not agree on. The app says so and promises no
 * reward for any of them.
 */
export interface IslamicDate {
  id:
    | 'newYear' | 'ashura' | 'mawlid' | 'isra' | 'midShaban' | 'ramadan' | 'lastTen' | 'fitr' | 'dhulHijjah'
    | 'tarwiyah' | 'arafah' | 'adha' | 'tashreeq';
  month: number;
  day: number;
  differs?: boolean;
}

export const ISLAMIC_DATES: IslamicDate[] = [
  { id: 'newYear', month: 1, day: 1 },
  { id: 'ashura', month: 1, day: 10 },
  { id: 'mawlid', month: 3, day: 12, differs: true },
  { id: 'isra', month: 7, day: 27, differs: true },
  { id: 'midShaban', month: 8, day: 15, differs: true },
  { id: 'ramadan', month: 9, day: 1 },
  { id: 'lastTen', month: 9, day: 21 },
  { id: 'fitr', month: 10, day: 1 },
  { id: 'dhulHijjah', month: 12, day: 1 },
  { id: 'tarwiyah', month: 12, day: 8 },
  { id: 'arafah', month: 12, day: 9 },
  { id: 'adha', month: 12, day: 10 },
  { id: 'tashreeq', month: 12, day: 11 }
];

export function datesOn(key: DateKey, adjust = 0): IslamicDate[] {
  const hijri = toHijri(key, adjust);
  return ISLAMIC_DATES.filter((d) => d.month === hijri.month && d.day === hijri.day);
}

export function upcomingDates(from: DateKey, count: number, adjust = 0): Array<{ date: DateKey; event: IslamicDate }> {
  const found: Array<{ date: DateKey; event: IslamicDate }> = [];
  for (let i = 0; i < 400 && found.length < count; i++) {
    const date = addDays(from, i);
    for (const event of datesOn(date, adjust)) found.push({ date, event });
  }
  return found.slice(0, count);
}
