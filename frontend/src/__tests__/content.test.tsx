import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Markdown } from '../components/chat/Markdown';
import { AZKAR } from '../data/azkarData';
import { CHECKED_AZKAR } from '../data/azkarSources';
import dailyHadith from '../data/dailyHadith.json';
import dailyVerses from '../data/dailyVerses.json';
import { JUZ_STARTS } from '../data/juz';
import { am } from '../i18n/am';
import { ar } from '../i18n/ar';
import { en } from '../i18n/en';
import { hrefFor, parseRoute } from '../lib/router';
import { isAyah, searchSurahs, splitOpening, SURAHS } from '../services/quran';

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
    expect(dailyVerses.every((v) => isAyah(v.surah, v.ayah) && v.arabic && v.english)).toBe(true);
    expect(dailyHadith.every((h) => h.url.startsWith('https://sunnah.com/') && h.grade)).toBe(true);
  });
});

describe('azkar data', () => {
  it('has unique ids and real counts', () => {
    expect(new Set(AZKAR.map((a) => a.id)).size).toBe(AZKAR.length);
    expect(AZKAR.every((a) => Number.isInteger(a.count) && a.count > 0)).toBe(true);
  });

  it('only marks entries that exist as checked, each with a link and grade', () => {
    const ids = new Set(AZKAR.map((a) => a.id));
    for (const [id, source] of Object.entries(CHECKED_AZKAR)) {
      expect(ids.has(Number(id))).toBe(true);
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.grade).toBeTruthy();
    }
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
