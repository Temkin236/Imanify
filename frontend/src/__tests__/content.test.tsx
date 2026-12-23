import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Markdown } from '../components/chat/Markdown';
import { AZKAR } from '../data/azkarData';
import azkarQuran from '../data/azkarQuran.json';
import { AZKAR_SOURCES } from '../data/azkarSources';
import { readFileSync } from 'node:fs';
import dailyHadith from '../data/dailyHadith.json';
import dailyVerses from '../data/dailyVerses.json';
import { JUZ_STARTS } from '../data/juz';
import { am } from '../i18n/am';
import { ar } from '../i18n/ar';
import { en } from '../i18n/en';
import { hrefFor, parseRoute } from '../lib/router';
import { isAyah, searchSurahs, splitOpening, SURAHS } from '../services/quran';

// Vitest runs in the frontend folder.
const tracker = readFileSync('../docs/AZKAR_VERIFICATION.md', 'utf8');

describe('translations', () => {
  const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  it.each([['am', am], ['ar', ar]] as const)('%s has every text with the same placeholders', (_name, messages) => {
    expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort());
    for (const key of Object.keys(en) as Array<keyof typeof en>) {
      expect(messages[key].trim(), key).not.toBe('');
      // "One day" may drop the number, as in Arabic.
      if (!key.endsWith('.one')) expect(placeholders(messages[key]), key).toEqual(placeholders(en[key]));
    }
  });
});

describe('Quran data', () => {
  it('has 114 surahs and 6236 ayahs', () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.reduce((sum, s) => sum + s.ayahs, 0)).toBe(6236);
  });

  it('knows which verses exist', () => {
    expect(isAyah(2, 286)).toBe(true);
    expect(isAyah(2, 287)).toBe(false);
    expect(isAyah(115, 1)).toBe(false);
    expect(isAyah(1, 1.5)).toBe(false);
    expect(isAyah(NaN, 1)).toBe(false);
  });

  it('starts all 30 juz at real verses, in order', () => {
    expect(JUZ_STARTS).toHaveLength(30);
    expect(JUZ_STARTS.every(([surah, ayah]) => isAyah(surah, ayah))).toBe(true);
    const order = JUZ_STARTS.map(([surah, ayah]) => surah * 1000 + ayah);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it('is searchable by number, name and loose spelling', () => {
    expect(searchSurahs('36')[0].id).toBe(36);
    expect(searchSurahs('yasin').map((s) => s.id)).toContain(36);
    expect(searchSurahs('')).toHaveLength(114);
    expect(searchSurahs('zzzz')).toHaveLength(0);
  });

  it('separates the opening Basmala without changing a letter', () => {
    // First ayahs exactly as alquran.cloud sent them on 22 December 2026.
    const cow = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ الٓمٓ';
    const power = 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةِ ٱلْقَدْرِ';
    expect(splitOpening(2, 1, cow)).toEqual({ opening: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', arabic: 'الٓمٓ' });
    for (const [surah, text] of [[2, cow], [97, power]] as const) {
      const { opening, arabic } = splitOpening(surah, 1, text);
      expect(`${opening} ${arabic}`).toBe(text);
    }
    // It is ayah 1 of Al-Fatihah, and At-Tawbah has none.
    expect(splitOpening(1, 1, '\ufeffبِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ').opening).toBeUndefined();
    expect(splitOpening(9, 1, 'بَرَآءَةٌۭ مِّنَ ٱللَّهِ وَرَسُولِهِۦٓ إِلَى ٱلَّذِينَ عَٰهَدتُّم مِّنَ ٱلْمُشْرِكِينَ').opening).toBeUndefined();
  });

  it('gives daily content a source', () => {
    expect(dailyVerses.every((v) => isAyah(v.surah, v.ayah) && v.arabic && v.english && v.amharic)).toBe(true);
    expect(dailyHadith.every((h) => h.url.startsWith('https://sunnah.com/') && h.grade && h.arabic && h.amharic)).toBe(true);
  });
});

describe('azkar data', () => {
  it('has unique ids and real counts', () => {
    expect(new Set(AZKAR.map((a) => a.id)).size).toBe(AZKAR.length);
    expect(AZKAR.every((a) => Number.isInteger(a.count) && a.count > 0)).toBe(true);
  });

  it('states a source status for every entry, with a link and grade for each verified one', () => {
    expect(Object.keys(AZKAR_SOURCES).map(Number)).toEqual(AZKAR.map((a) => a.id));
    for (const source of Object.values(AZKAR_SOURCES)) {
      if (source.url) expect(source.url).toMatch(/^https:\/\/sunnah\.com\//);
      if (source.status === 'verified') expect(source.url && source.grade).toBeTruthy();
      // A promise of reward must never stand next to a weak or missing source.
      else expect(source.reward).toBeUndefined();
    }
  });

  it('explains a reward that makes no sense alone', () => {
    for (const { reward, rewardContext } of Object.values(AZKAR_SOURCES)) {
      if (reward?.startsWith('It ')) expect(rewardContext).toBeTruthy();
      if (rewardContext) expect(reward).toBeTruthy();
    }
  });

  it('has undamaged Arabic, Amharic and titles', () => {
    const arabic = /^[\u0600-\u06ff\s0-9—()،.]+$/;
    const amharic = /^[\u1200-\u139f\s0-9،!()«»…ﷺ።፣፤፦-]*$/;
    for (const a of AZKAR) {
      expect(a.arabic, `${a.id}`).toMatch(arabic);
      expect(a.title_ar, `${a.id}`).toMatch(arabic);
      expect(a.title_am, `${a.id}`).toMatch(amharic);
      expect(a.amharic, `${a.id}`).toMatch(amharic);
      expect(Boolean(a.amharic), `${a.id}`).toBe(!(a.id in azkarQuran));
    }
  });

  it('agrees with the tracker in docs/AZKAR_VERIFICATION.md', () => {
    const rows = [...tracker.matchAll(/^\| (\d+) \| .*? \| (Verified|Needs source verification) \|/gm)];
    expect(rows.map((row) => [Number(row[1]), row[2] === 'Verified']))
      .toEqual(AZKAR.map((a) => [a.id, AZKAR_SOURCES[a.id].status === 'verified']));
  });
});

describe('routes', () => {
  it('round-trip through the address bar', () => {
    const route = parseRoute(new URL(hrefFor('quran', { surah: 2, ayah: 255 }), 'https://x.test').search);
    expect(route.tab).toBe('quran');
    expect(route.params.toString()).toBe('surah=2&ayah=255');
  });

  it('send unknown screens home', () => {
    expect(parseRoute('?tab=admin').tab).toBe('home');
    expect(hrefFor('home')).toBe('/');
  });
});

describe('assistant Markdown', () => {
  const html = (text: string) => renderToStaticMarkup(<Markdown text={text} />);

  it('never lets an answer inject markup or script links', () => {
    expect(html('<img src=x onerror=alert(1)>')).not.toContain('<img');
    expect(html('[tap](javascript:alert(1))')).not.toContain('href');
  });

  it('renders lists, bold text and Arabic direction', () => {
    expect(html('- one\n- **two**')).toMatch(/<ul[^>]*><li>one<\/li><li><strong[^>]*>two<\/strong><\/li><\/ul>/);
    expect(html('بسم الله الرحمن الرحيم')).toContain('dir="rtl"');
  });
});
