import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import { addDays, fromKey, toSeconds, type DateKey } from '../lib/dates';
import { listKeys, readJSON, removeKey, writeJSON } from '../lib/storage';
import type { Place } from '../types';

export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type Prayer = (typeof PRAYERS)[number];
export type TimeName = Prayer | 'sunrise';

export type DayTimes = Record<TimeName, string>;
export type School = 'standard' | 'hanafi';

/** Aladhan's own method numbers. */
export const METHODS = { 1: 'Karachi', 2: 'NorthAmerica', 3: 'MuslimWorldLeague', 4: 'UmmAlQura', 5: 'Egyptian' } as const;
export type MethodId = keyof typeof METHODS;

export interface MonthTimes {
  timeZone: string;
  /** "service" is Aladhan. "device" is calculated here when it cannot be reached. */
  source: 'service' | 'device';
  days: Record<DateKey, DayTimes>;
}

const CACHE = 'times:';
const MAX_CACHED_MONTHS = 6;

function cacheKey(place: Place, month: string, method: MethodId, school: School): string {
  return `${CACHE}${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}:${method}:${school}:${month}`;
}

export function cachedMonth(place: Place, month: string, method: MethodId, school: School): MonthTimes | null {
  return readJSON<MonthTimes | null>(cacheKey(place, month, method, school), null);
}

interface AladhanDay {
  timings: Record<string, string>;
  date: { gregorian: { date: string } };
  meta: { timezone: string };
}

/** Aladhan returns "05:12 (EAT)". */
function readTime(value: string | undefined): string {
  const time = value?.match(/^\d{2}:\d{2}/)?.[0];
  if (!time) throw new Error('Unexpected prayer time format');
  return time;
}

export async function fetchMonth(place: Place, month: string, method: MethodId, school: School): Promise<MonthTimes> {
  const [year, number] = month.split('-').map(Number);
  const query = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    method: String(method),
    school: school === 'hanafi' ? '1' : '0'
  });
  const response = await fetch(`https://api.aladhan.com/v1/calendar/${year}/${number}?${query}`, {
    signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error(`Prayer time service answered ${response.status}`);
  const { data } = (await response.json()) as { data: AladhanDay[] };

  const days: Record<DateKey, DayTimes> = {};
  for (const day of data) {
    const [d, m, y] = day.date.gregorian.date.split('-');
    days[`${y}-${m}-${d}`] = {
      fajr: readTime(day.timings.Fajr), sunrise: readTime(day.timings.Sunrise), dhuhr: readTime(day.timings.Dhuhr),
      asr: readTime(day.timings.Asr), maghrib: readTime(day.timings.Maghrib), isha: readTime(day.timings.Isha)
    };
  }
  const result: MonthTimes = { timeZone: data[0].meta.timezone, source: 'service', days };

  const saved = listKeys(CACHE);
  if (saved.length >= MAX_CACHED_MONTHS) saved.forEach(removeKey);
  writeJSON(cacheKey(place, month, method, school), result);
  return result;
}

/** Astronomical calculation on the device, for when the service cannot be reached. */
export function calculateDay(place: Place, key: DateKey, method: MethodId, school: School): DayTimes {
  const parameters = CalculationMethod[METHODS[method]]();
  parameters.madhab = school === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const times = new PrayerTimes(new Coordinates(place.latitude, place.longitude), fromKey(key), parameters);
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: place.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const names: TimeName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  return Object.fromEntries(names.map((name) => {
    const time = times[name];
    // Near the poles the sun may not rise or set. Say so instead of inventing a time.
    if (Number.isNaN(time.getTime())) throw new Error('No calculated time for this place and date');
    return [name, clock.format(time)];
  })) as DayTimes;
}

export function calculateMonth(place: Place, month: string, method: MethodId, school: School): MonthTimes {
  const days: Record<DateKey, DayTimes> = {};
  for (let key = `${month}-01`; key.startsWith(month); key = addDays(key, 1)) {
    days[key] = calculateDay(place, key, method, school);
  }
  return { timeZone: place.timeZone, source: 'device', days };
}

export interface NextPrayer {
  name: Prayer;
  time: string;
  secondsLeft: number;
  tomorrow: boolean;
}

export type Sky = 'night' | 'dawn' | 'day' | 'dusk';

/** Dawn runs from Fajr to sunrise, and dusk from Maghrib to Isha. */
export function skyAt(times: DayTimes, seconds: number): Sky {
  const isha = toSeconds(times.isha);
  // In high summer Isha can fall after midnight.
  const lateIsha = isha < toSeconds(times.fajr);
  if (lateIsha && seconds < isha) return 'dusk';
  if (seconds < toSeconds(times.fajr)) return 'night';
  if (seconds < toSeconds(times.sunrise)) return 'dawn';
  if (seconds < toSeconds(times.maghrib)) return 'day';
  return lateIsha || seconds < isha ? 'dusk' : 'night';
}

export function findNextPrayer(today: DayTimes, tomorrow: DayTimes | null, secondsNow: number): NextPrayer | null {
  for (const name of PRAYERS) {
    const at = toSeconds(today[name]);
    // Isha can fall after midnight in northern summers.
    const actual = name === 'isha' && at < toSeconds(today.maghrib) ? at + 86_400 : at;
    if (actual > secondsNow) return { name, time: today[name], secondsLeft: actual - secondsNow, tomorrow: false };
  }
  if (!tomorrow) return null;
  return {
    name: 'fajr', time: tomorrow.fajr, secondsLeft: toSeconds(tomorrow.fajr) + 86_400 - secondsNow, tomorrow: true
  };
}
