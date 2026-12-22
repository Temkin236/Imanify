import surahs from '../data/surahs.json';
import type { SurahInfo } from '../types';

export const SURAHS = surahs as SurahInfo[];
export const surahInfo = (id: number): SurahInfo => SURAHS[id - 1];

export interface Ayah {
  /** Position in the surah. */
  number: number;
  arabic: string;
  /** The Basmala that opens a surah without being part of its first ayah. */
  opening?: string;
  english: string;
  amharic: string | null;
  audioUrl: string;
}

interface Edition {
  edition: { identifier: string };
  ayahs: Array<{ number: number; numberInSurah: number; text: string }>;
}

const EDITIONS = ['quran-uthmani', 'en.sahih', 'am.sadiq'] as const;

/** Compared without vowel marks, whose order and spelling vary between surahs. */
const BASMALA = 'بسم ٱلله ٱلرحمن ٱلرحيم';

/**
 * The service puts the Basmala in front of ayah 1. It is an ayah of its own only in
 * Al-Fatihah, so elsewhere it is separated, with every letter kept.
 */
export function splitOpening(surah: number, ayah: number, text: string): { opening?: string; arabic: string } {
  const clean = text.replace(/^\ufeff/, '');
  const words = clean.split(' ');
  const opening = words.slice(0, 4).join(' ');
  const separate = surah > 1 && ayah === 1 && words.length > 4 && opening.replace(/\p{M}/gu, '') === BASMALA;
  return separate ? { opening, arabic: words.slice(4).join(' ') } : { arabic: clean };
}

/** Text exactly as alquran.cloud supplies it: Uthmani script, Saheeh International, Sadiq & Sani. */
export async function fetchSurah(id: number, signal?: AbortSignal): Promise<Ayah[]> {
  const response = await fetch(`https://api.alquran.cloud/v1/surah/${id}/editions/${EDITIONS.join(',')}`, { signal });
  if (!response.ok) throw new Error(`Quran service answered ${response.status}`);
  const { data } = (await response.json()) as { data: Edition[] };
  const [arabic, english, amharic] = EDITIONS.map((name) => data.find((e) => e.edition.identifier === name));
  // A shifted or partial translation would sit under the wrong verse, so refuse it.
  if (arabic?.ayahs.length !== surahInfo(id).ayahs || english?.ayahs.length !== arabic.ayahs.length) {
    throw new Error('The Quran service sent an incomplete surah');
  }
  const matched = amharic?.ayahs.length === arabic.ayahs.length ? amharic : null;
  return arabic.ayahs.map((ayah, i) => ({
    number: ayah.numberInSurah,
    ...splitOpening(id, ayah.numberInSurah, ayah.text),
    english: english.ayahs[i].text,
    amharic: matched?.ayahs[i].text ?? null,
    audioUrl: `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.number}.mp3`
  }));
}

export function isAyah(surah: number, ayah: number): boolean {
  return Number.isInteger(surah) && surah >= 1 && surah <= 114 &&
    Number.isInteger(ayah) && ayah >= 1 && ayah <= surahInfo(surah).ayahs;
}

const simplify = (text: string) =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0670]/g, '').replace(/[^a-z0-9\u0600-\u06ff]/g, '');

/** Finds surahs by number, Arabic name, Latin name or meaning. */
export function searchSurahs(query: string): SurahInfo[] {
  const text = simplify(query);
  if (!text) return SURAHS;
  return SURAHS.filter((s) =>
    String(s.id) === text || [s.name, s.latin, s.meaning].some((name) => simplify(name).includes(text)));
}
