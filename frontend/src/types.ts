export type Language = 'en' | 'am' | 'ar';

export interface AzkarItem {
  id: number;
  category: 'morning' | 'evening' | 'after_prayer' | 'sleep' | 'ramadan' | 'daily' | 'protection';
  title_en: string;
  title_am: string;
  title_ar: string;
  arabic: string;
  transliteration?: string;
  english: string;
  /** Empty for Quran passages, which use a published translation instead. */
  amharic: string;
  count: number;
}

export interface SurahInfo {
  id: number;
  name: string;
  latin: string;
  meaning: string;
  type: string;
  ayahs: number;
}

export interface VerseText {
  surah: number;
  ayah: number;
  arabic: string;
  english: string;
  amharic: string;
}

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  /** IANA zone. Prayer times are always shown in the place's own time. */
  timeZone: string;
  source: 'default' | 'gps' | 'city' | 'manual';
}
