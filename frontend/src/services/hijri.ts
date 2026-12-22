import { addDays, fromKey, type DateKey } from '../lib/dates';
import type { Language } from '../types';

export interface HijriDate {
  day: number;
  month: number;
  year: number;
}

export const HIJRI_MONTHS: Record<Language, string[]> = {
  en: ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab',
    'Sha\'ban', 'Ramadan', 'Shawwal', 'Dhul-Qi\'dah', 'Dhul-Hijjah'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان',
    'شوال', 'ذو القعدة', 'ذو الحجة'],
  am: ['ሙሐረም', 'ሰፈር', 'ረቢዑል አወል', 'ረቢዑ ሣኒ', 'ጁማደል ኡላ', 'ጁማደል ኣኺራ', 'ረጀብ', 'ሻዕባን', 'ረመዳን', 'ሸዋል',
    'ዙልቂዕዳ', 'ዙልሒጃ']
};

const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  day: 'numeric', month: 'numeric', year: 'numeric'
});

/**
 * Hijri date for a calendar day, from the Umm al-Qura calendar built into the
 * browser. `adjust` moves it by a day or two to match local moon sighting.
 */
export function toHijri(key: DateKey, adjust = 0): HijriDate {
  const parts = Object.fromEntries(
    formatter.formatToParts(fromKey(adjust ? addDays(key, adjust) : key)).map((p) => [p.type, p.value])
  );
  return { day: Number(parts.day), month: Number(parts.month), year: parseInt(parts.year, 10) };
}

export function formatHijri(date: HijriDate, language: Language): string {
  const era = { en: 'AH', am: 'ሂጅራ', ar: 'هـ' }[language];
  return `${date.day} ${HIJRI_MONTHS[language][date.month - 1]} ${date.year} ${era}`;
}

/** The first day of the Hijri month that contains the given day. */
export function hijriMonthStart(key: DateKey, adjust = 0): DateKey {
  return addDays(key, 1 - toHijri(key, adjust).day);
}

export function hijriMonthLength(start: DateKey, adjust = 0): number {
  return toHijri(addDays(start, 29), adjust).day === 1 ? 29 : 30;
}

/** The next day, today included, on which the given Hijri day and month fall. */
export function nextHijri(from: DateKey, month: number, day: number, adjust = 0): DateKey {
  let start = hijriMonthStart(from, adjust);
  for (let i = 0; i < 14; i++) {
    const length = hijriMonthLength(start, adjust);
    const candidate = addDays(start, day - 1);
    if (toHijri(start, adjust).month === month && day <= length && candidate >= from) return candidate;
    start = addDays(start, length);
  }
  return from;
}
