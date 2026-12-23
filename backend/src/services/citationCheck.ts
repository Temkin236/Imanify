/**
 * Compares the citations in an AI answer with the references we supplied.
 * It cannot prove a citation wrong. It only tells the reader which ones came
 * from the model's memory and need checking.
 */
import type { HadithReference, QuranReference } from '../data/islamicReferences.js';

const COLLECTIONS: Array<[RegExp, string]> = [
  [/bukhari|بخاري|ቡኻሪ|ቡሃሪ/i, 'bukhari'],
  [/muslim|مسلم|ሙስሊም/i, 'muslim'],
  [/abu?\s*da(?:wu|oo|u)d|ab[iu]\s*da(?:wu|oo|u)d|داود|ዳውድ/i, 'abudawud'],
  [/tirmidh?i|ترمذي|ቲርሚዚ|ቲርሚዝ/i, 'tirmidhi'],
  [/nasa'?i|نسائي|ነሳኢ/i, 'nasai'],
  [/ibn\s*majah|ابن\s*ماج|ኢብን\s*ማጃ/i, 'ibnmajah'],
  [/ahmad|أحمد|አህመድ/i, 'ahmad']
];

// "Muslim" alone is an ordinary word, so it only counts after "Sahih", or its Arabic or Amharic form.
const HADITH_CITATION =
  /((?:sahih\s+)?(?:al-)?bukhari|(?:sahih\s+)muslim|(?:sunan\s+)?ab[ui]\s*da(?:wu|oo|u)d|(?:jami['`]?\s+)?(?:at-)?tirmidh?i|(?:sunan\s+)?(?:an-)?nasa'?i|(?:sunan\s+)?ibn\s*majah|(?:musnad\s+)?ahmad|(?:صحيح\s+)?البخاري|صحيح\s+مسلم|(?:سنن\s+)?أبي?و?\s*داود|(?:جامع\s+|سنن\s+)?الترمذي|(?:سنن\s+)?النسائي|(?:سنن\s+)?ابن\s*ماج[هة]|(?:مسند\s+)?أحمد|(?:ሶሒህ\s+|ሰሂህ\s+|ሳሂህ\s+)?(?:አል-?\s?)?ቡ[ኻሃ]ሪ|(?:ሶሒህ|ሰሂህ|ሳሂህ)\s+ሙስሊም|አቡ\s*ዳውድ|ቲርሚ[ዚዝ]ይ?|ነሳኢይ?|ኢብን\s*ማጃህ?)[\s,:#(\-–]*(?:hadith\s*|حديث\s*|ሐዲስ\s*|ሀዲስ\s*)?(?:no\.?\s*|number\s*|رقم\s*|ቁጥር\s*)?(\d{1,5})/gi;

// Needs a surah word nearby, so clock times such as "at 5:30" are not read as verses.
const QURAN_CITATION =
  /(?:qur'?an|surah|sura|ayah|verse|القرآن|سورة|الآية|ቁርኣን|ቁርአን|ሱራ|ሱረቱ|አንቀጽ)[^\n\d]{0,60}(\d{1,3})\s*[:፡]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3})(?![\d:]))?/gi;

/** Eastern Arabic digits as ordinary ones, so ٢:٢٥٥ is read as 2:255. */
const latinDigits = (text: string) => text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660));

function hadithKey(text: string, number: string): string {
  const collection = COLLECTIONS.find(([pattern]) => pattern.test(text))?.[1] ?? text.toLowerCase();
  return `${collection}:${Number(number)}`;
}

export function findUnverifiedCitations(
  text: string,
  supplied: { quran: QuranReference[]; hadith: HadithReference[] }
): string[] {
  const answer = latinDigits(text);
  const knownVerses = new Set(supplied.quran.map((q) => `${q.surah}:${q.ayah}`));
  const knownHadith = new Set<string>();
  for (const reference of supplied.hadith) {
    for (const match of reference.source.matchAll(HADITH_CITATION)) {
      knownHadith.add(hadithKey(match[1], match[2]));
    }
  }

  const unverified = new Set<string>();
  for (const match of answer.matchAll(QURAN_CITATION)) {
    const [, surah, first, last] = match;
    const verses = Array.from({ length: Math.max(1, Number(last ?? first) - Number(first) + 1) }, (_, i) => Number(first) + i);
    if (verses.length > 286 || verses.some((ayah) => !knownVerses.has(`${Number(surah)}:${ayah}`))) {
      unverified.add(`Quran ${surah}:${first}${last ? `-${last}` : ''}`);
    }
  }
  for (const match of answer.matchAll(HADITH_CITATION)) {
    if (!knownHadith.has(hadithKey(match[1], match[2]))) unverified.add(`${match[1].trim()} ${match[2]}`);
  }
  return [...unverified];
}
