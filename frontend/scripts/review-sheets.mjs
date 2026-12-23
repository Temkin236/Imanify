/**
 * Writes the sheets that reviewers fill in, from the text the app really uses:
 * docs/AZKAR_REVIEW.md, docs/review/amharic.csv and docs/review/arabic.csv.
 * Run it with: npm run review:sheets
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const docs = fileURLToPath(new URL('../../docs/', import.meta.url));
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const load = (file) => vite.ssrLoadModule(`/src/${file}`);
const { en } = await load('i18n/en.ts');
const { am } = await load('i18n/am.ts');
const { ar } = await load('i18n/ar.ts');
const { AZKAR } = await load('data/azkarData.ts');
const { AZKAR_SOURCES } = await load('data/azkarSources.ts');
const json = async (name) => JSON.parse(await readFile(`${root}/src/data/${name}.json`, 'utf8'));
const hadith = await json('dailyHadith');
const qadr = await json('laylatulQadr');
/** Quran passages are shown from here and not from azkarData.ts. */
const quran = await json('azkarQuran');
const passage = (id, language) => quran[id]?.map((v) => v[language]).join(' ');
await vite.close();

/** Where each text is used, so a reviewer can find it in the app. */
const sources = [];
for (const entry of await readdir(`${root}/src`, { recursive: true })) {
  if (/\.tsx?$/.test(entry) && !/__tests__|i18n\/(en|am|ar)\.ts/.test(entry)) sources.push([entry.split('/').pop(), await readFile(`${root}/src/${entry}`, 'utf8')]);
}
const usedIn = (key) => sources.filter(([, code]) => code.includes(`'${key}'`)).map(([file]) => file).join(', ') || `Chosen while the app runs (${key.split('.')[0]}.*)`;

/** Excel shows Amharic and Arabic correctly only when the file starts with a byte order mark. */
const csv = (rows) => `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')}\r\n`;

function sheet(language, column, texts) {
  const rows = [['Priority', 'ID', 'Where', 'English', `${language} now`, 'OK? (yes / no)', 'Better text', 'Comment', 'Reviewer and date']];
  const add = (priority, id, where, english, now) => rows.push([priority, id, where, english, now, '', '', '', '']);
  for (const a of AZKAR) {
    add('1 Religious', `azkar.${a.id}.title`, `Azkar, ${a.category}`, a.title_en, a[`title_${column}`]);
    if (column === 'am' && a.amharic) add('1 Religious', `azkar.${a.id}.meaning`, `Azkar, ${a.category}. Arabic: ${a.arabic}`, a.english, a.amharic);
  }
  if (column === 'am') {
    hadith.forEach((h, i) => add('1 Religious', `dailyHadith.${i + 1}`, `Home, hadith of the day. ${h.source}. Arabic: ${h.arabic}`, h.english, h.amharic));
    qadr.hadith.forEach((h, i) => add('1 Religious', `laylatulQadr.${i + 1}`, `Ramadan, last ten nights. ${h.source}. Arabic: ${h.arabic}`, h.english, h.amharic));
  }
  for (const key of Object.keys(en)) {
    const worship = /^(azkar|ramadan|fast|night|qadr|charity|event|prayer|deed|quran)\./.test(key);
    add(worship ? '2 Worship words' : '3 Everything else', key, usedIn(key), en[key], texts[key]);
  }
  return rows;
}

const open = AZKAR.filter((a) => AZKAR_SOURCES[a.id].status !== 'verified');
const azkar = `# Azkar review

These ${open.length} entries could not be verified. The app shows each one with a warning and without any reward. Nobody with religious knowledge has decided on them yet,
and nothing here is a ruling. How all ${AZKAR.length} were compared is in [AZKAR_VERIFICATION.md](AZKAR_VERIFICATION.md).

**For the reviewer:** a scholar or a student of hadith. Fill in the last part of each entry. Name a source for every change of wording.

- **Keep with the warning**: the app stays as it is.
- **Replace**: write the words and the source.
- **Remove**: the entry is taken out of the app.
- **Verified**: only with a source that supports these words for this use.

This file is made by \`npm run review:sheets\` in \`frontend\`. Send the filled copy to the maintainer before it is made again.

${open.map((a) => {
    const s = AZKAR_SOURCES[a.id];
    const line = (name, value) => `| ${name} | ${String(value).replaceAll('|', '\\|').replaceAll('\n', '<br>')} |`;
    return `## ${a.id}. ${a.title_en}

| | |
| :--- | :--- |
${[
    line('Status in the app', s.status === 'weak' ? 'In the source, but graded weak or fabricated' : 'No source found for these words in this use'),
    line('Category and count', `${a.category}, ${a.count}`),
    line('Arabic', passage(a.id, 'arabic') ?? a.arabic),
    line('English', passage(a.id, 'english') ?? a.english),
    line('Amharic', passage(a.id, 'amharic') ?? a.amharic),
    line('Reference', s.reference ? (s.url ? `[${s.reference}](${s.url})` : s.reference) : 'None found'),
    line('Grade', s.grade ?? 'None'),
    line('What is open', s.note ?? 'The grade'),
    line('**Decision**', '☐ Keep with the warning ☐ Replace ☐ Remove ☐ Verified'),
    line('**Source or reason**', ' '),
    line('**Reviewer, qualification, date**', ' ')
  ].join('\n')}
`;
  }).join('\n')}`;

/** Filled-in reviews must not be lost, so a sheet with answers is left alone. */
async function save(path, text, isFilled) {
  const old = await readFile(path, 'utf8').catch(() => '');
  if (old && isFilled(old)) throw new Error(`${path} has answers in it. Move it away first.`);
  await writeFile(path, text);
  console.log(`Wrote ${path}`);
}
await mkdir(`${docs}review`, { recursive: true });
const emptyRow = /,"","","",""$/;
const csvFilled = (text) => text.trim().split('\r\n').slice(1).some((row) => !emptyRow.test(row));
await save(`${docs}review/amharic.csv`, csv(sheet('Amharic', 'am', am)), csvFilled);
await save(`${docs}review/arabic.csv`, csv(sheet('Arabic', 'ar', ar)), csvFilled);
await save(`${docs}AZKAR_REVIEW.md`, azkar, (text) => text.includes('☑') || /\*\*(Source or reason|Reviewer, qualification, date)\*\* \| +[^ |]/.test(text));
