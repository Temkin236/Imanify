import type { Language } from '../types';

/** A calendar day as YYYY-MM-DD, with no time zone attached. */
export type DateKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function toKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Local noon, so that daylight-saving changes can never move the day. */
export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: DateKey, days: number): DateKey {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

export function daysBetween(from: DateKey, to: DateKey): number {
  return Math.round((fromKey(to).getTime() - fromKey(from).getTime()) / 86_400_000);
}

/** The date and the seconds since midnight on the wall clock of a time zone. */
export function wallClock(now: Date, timeZone: string): { key: DateKey; seconds: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }).formatToParts(now).map((p) => [p.type, p.value])
  );
  return {
    key: `${parts.year}-${parts.month}-${parts.day}`,
    seconds: Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second)
  };
}

export const LOCALES: Record<Language, string> = {
  en: 'en-GB',
  am: 'am-ET-u-ca-gregory-nu-latn',
  ar: 'ar-u-ca-gregory-nu-latn'
};

export function formatDate(key: DateKey, language: Language, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(LOCALES[language], options).format(fromKey(key));
}

export function toSeconds(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 3600 + m * 60;
}

export function formatTime(time: string, language: Language, hour12: boolean): string {
  if (!hour12) return time;
  const [h, m] = time.split(':').map(Number);
  return new Intl.DateTimeFormat(LOCALES[language], { hour: 'numeric', minute: '2-digit', hour12: true })
    .format(new Date(2024, 0, 1, h, m));
}

export function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}
