/**
 * Compares the citations in an AI answer with the references we supplied.
 * It cannot prove a citation wrong. It only tells the reader which ones came
 * from the model's memory and need checking.
 */
import type { HadithReference, QuranReference } from '../data/islamicReferences.js';

const COLLECTIONS: Array<[RegExp, string]> = [
  [/bukhari/i, 'bukhari'],
  [/muslim/i, 'muslim'],
  [/abu?\s*da(?:wu|oo|u)d|abi\s*da(?:wu|oo|u)d/i, 'abudawud'],
  [/tirmidh?i/i, 'tirmidhi'],
  [/nasa'?i/i, 'nasai'],
  [/ibn\s*majah/i, 'ibnmajah'],
  [/ahmad/i, 'ahmad']
];

const HADITH_CITATION =
  /((?:sahih\s+)?(?:al-)?bukhari|(?:sahih\s+)muslim|(?:sunan\s+)?ab[ui]\s*da(?:wu|oo|u)d|(?:jami'?\s+)?(?:at-)?tirmidh?i|(?:sunan\s+)?(?:an-)?nasa'?i|(?:sunan\s+)?ibn\s*majah|(?:musnad\s+)?ahmad)[\s,:#(]*(?:hadith\s*)?(?:no\.?\s*)?(\d{1,5})/gi;

// Requires a letter or "(" before the number, so clock times such as "at 5:30" need a surah word nearby.
const QURAN_CITATION = /(?:qur'?an|surah|sura|ayah|verse)[^\n\d]{0,60}(\d{1,3}):(\d{1,3})/gi;

function hadithKey(text: string, number: string): string {
  const collection = COLLECTIONS.find(([pattern]) => pattern.test(text))?.[1] ?? text.toLowerCase();
  return `${collection}:${Number(number)}`;
}

export function findUnverifiedCitations(
  answer: string,
  supplied: { quran: QuranReference[]; hadith: HadithReference[] }
): string[] {
  const knownVerses = new Set(supplied.quran.map((q) => `${q.surah}:${q.ayah}`));
  const knownHadith = new Set<string>();
  for (const reference of supplied.hadith) {
    for (const match of reference.source.matchAll(HADITH_CITATION)) {
      knownHadith.add(hadithKey(match[1], match[2]));
    }
  }

  const unverified = new Set<string>();
  for (const match of answer.matchAll(QURAN_CITATION)) {
    if (!knownVerses.has(`${Number(match[1])}:${Number(match[2])}`)) unverified.add(`Quran ${match[1]}:${match[2]}`);
  }
  for (const match of answer.matchAll(HADITH_CITATION)) {
    if (!knownHadith.has(hadithKey(match[1], match[2]))) unverified.add(`${match[1].trim()} ${match[2]}`);
  }
  return [...unverified];
}
