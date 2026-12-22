/**
 * Azkar whose meaning, count and number were compared with the linked
 * sunnah.com page. Every other entry keeps the reference it arrived with and is
 * shown as "listed, not yet checked", with its reward claim hidden.
 */
export const CHECKED_AZKAR: Record<number, { reference: string; grade: string; url: string }> = {
  1: { reference: 'Sahih al-Bukhari 6306', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6306' },
  3: { reference: 'Sunan Abi Dawud 5088', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:5088' },
  4: { reference: 'Sahih al-Bukhari 6405', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6405' },
  9: { reference: 'Sahih Muslim 2723', grade: 'Sahih', url: 'https://sunnah.com/muslim:2723' },
  12: { reference: 'Sunan Abi Dawud 5088', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:5088' },
  17: { reference: 'Sahih Muslim 591', grade: 'Sahih', url: 'https://sunnah.com/muslim:591' },
  23: { reference: 'Sahih al-Bukhari 6312', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6312' },
  26: { reference: 'Sahih al-Bukhari 2311', grade: 'Sahih', url: 'https://sunnah.com/bukhari:2311' },
  29: { reference: 'Sunan Abi Dawud 2357', grade: 'Hasan (Al-Albani)', url: 'https://sunnah.com/abudawud:2357' },
  31: { reference: 'Jami` at-Tirmidhi 3513', grade: 'Sahih (Darussalam)', url: 'https://sunnah.com/tirmidhi:3513' },
  35: { reference: 'Sunan Abi Dawud 5095', grade: 'Sahih (Al-Albani)', url: 'https://sunnah.com/abudawud:5095' },
  38: { reference: 'Sahih Muslim 713', grade: 'Sahih', url: 'https://sunnah.com/muslim:713a' },
  39: { reference: 'Sahih Muslim 713', grade: 'Sahih', url: 'https://sunnah.com/muslim:713a' },
  45: { reference: 'Sahih al-Bukhari 6369', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6369' },
  49: { reference: 'Sahih al-Bukhari 6369', grade: 'Sahih', url: 'https://sunnah.com/bukhari:6369' },
  55: { reference: 'Sahih al-Bukhari 3293', grade: 'Sahih', url: 'https://sunnah.com/bukhari:3293' },
  64: { reference: 'Sahih Muslim 597', grade: 'Sahih', url: 'https://sunnah.com/muslim:597a' },
  65: { reference: 'Sahih Muslim 597', grade: 'Sahih', url: 'https://sunnah.com/muslim:597a' },
  76: { reference: 'Sahih al-Bukhari 142', grade: 'Sahih', url: 'https://sunnah.com/bukhari:142' },
  84: { reference: 'Sahih Muslim 918', grade: 'Sahih', url: 'https://sunnah.com/muslim:918a' },
  92: { reference: 'Jami` at-Tirmidhi 3505', grade: 'Sahih (Darussalam)', url: 'https://sunnah.com/tirmidhi:3505' },
  93: { reference: 'Sahih al-Bukhari 3371', grade: 'Sahih', url: 'https://sunnah.com/bukhari:3371' }
};

/** Ethiopic letters, digits and ordinary punctuation. Anything else means the text is damaged. */
const CLEAN_AMHARIC = /^[\u1200-\u139F\u2D80-\u2DDF\s0-9.,;:!?()[\]'"“”‘’\-–—/ﷺ«»…]+$/;

export function readableAmharic(text: string): string | null {
  return CLEAN_AMHARIC.test(text) ? text : null;
}
