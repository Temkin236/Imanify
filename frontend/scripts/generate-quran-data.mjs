/**
 * Builds the small bundled Quran files from the `quran-json` package
 * (https://github.com/risan/quran-json, CC BY 4.0):
 *   npm install --no-save quran-json && node scripts/generate-quran-data.mjs
 * Text is copied as it is. Nothing here edits a verse.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const quran = require(process.argv[2] ?? 'quran-json/dist/quran_en.json');

const DAILY = [
  [2, 152], [2, 153], [2, 186], [2, 201], [2, 255], [2, 286], [3, 8], [3, 139], [3, 159], [3, 173], [6, 162],
  [7, 23], [9, 51], [13, 28], [14, 7], [16, 97], [16, 128], [17, 80], [20, 114], [21, 87], [25, 74], [29, 69],
  [33, 41], [39, 53], [40, 60], [49, 13], [50, 16], [55, 13], [57, 4], [65, 3], [94, 5], [94, 6], [103, 3]
];

const surahs = quran.map((s) => ({
  id: s.id, name: s.name, latin: s.transliteration, meaning: s.translation, type: s.type, ayahs: s.total_verses
}));
const verse = (surah, ayah) => {
  const found = quran[surah - 1].verses[ayah - 1];
  return { surah, ayah, arabic: found.text, english: found.translation };
};
const write = (name, data) =>
  writeFileSync(new URL(`../src/data/${name}`, import.meta.url), `${JSON.stringify(data, null, 1)}\n`);

write('surahs.json', surahs);
write('dailyVerses.json', DAILY.map(([s, a]) => verse(s, a)));

// Azkar that are Quran passages, so the app can show them in full.
const range = (surah, from, to) => Array.from({ length: to - from + 1 }, (_, i) => verse(surah, from + i));
const kursi = range(2, 255, 255);
const quls = [...range(112, 1, 4), ...range(113, 1, 5), ...range(114, 1, 6)];
write('azkarQuran.json', {
  16: kursi, 19: kursi, 26: kursi, 22: range(112, 1, 4), 24: quls, 47: quls, 96: quls, 70: range(2, 285, 286)
});
console.log(`${surahs.length} surahs, ${surahs.reduce((n, s) => n + s.ayahs, 0)} ayahs, ${DAILY.length} daily verses`);
