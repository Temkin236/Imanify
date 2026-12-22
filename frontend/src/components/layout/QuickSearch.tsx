import { useMemo, useState } from 'react';
import { BookOpen, HandHeart, Search } from 'lucide-react';
import { AZKAR } from '../../data/azkarData';
import { azkarTitle } from '../../services/azkar';
import { useI18n } from '../../i18n';
import { useRouter, type Params, type Tab } from '../../lib/router';
import { isAyah, searchSurahs, surahInfo } from '../../services/quran';
import { Dialog, Empty } from '../ui';
import { NAV } from './nav';

interface Result {
  key: string;
  label: string;
  hint: string;
  icon: typeof Search;
  tab: Tab;
  params?: Params;
}

/** Jumps to a screen, a surah, a verse such as "2:255", or a dhikr. */
export function QuickSearch({ onClose }: { onClose: () => void }) {
  const { t, language } = useI18n();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');

  const results = useMemo<Result[]>(() => {
    const text = query.trim().toLowerCase();
    const found: Result[] = NAV
      .filter((item) => t(item.label).toLowerCase().includes(text))
      .map((item) => ({ key: item.tab, label: t(item.label), hint: t('search.screen'), icon: item.icon, tab: item.tab }));
    if (!text) return found;

    const verse = text.match(/^(\d{1,3})\s*[:\s]\s*(\d{1,3})$/);
    if (verse && isAyah(Number(verse[1]), Number(verse[2]))) {
      const [surah, ayah] = [Number(verse[1]), Number(verse[2])];
      found.unshift({
        key: 'verse', label: `${surahInfo(surah).latin} ${surah}:${ayah}`, hint: t('search.verse'), icon: BookOpen,
        tab: 'quran', params: { surah, ayah }
      });
    }
    // Searching for only symbols would otherwise match every surah.
    const surahs = /[\p{L}\p{N}]/u.test(text) ? searchSurahs(text).slice(0, 6) : [];
    for (const surah of surahs.length === 114 ? [] : surahs) {
      found.push({
        key: `s${surah.id}`, label: `${surah.id}. ${surah.latin}`, hint: surah.name, icon: BookOpen, tab: 'quran',
        params: { surah: surah.id }
      });
    }
    for (const dhikr of AZKAR.filter((a) => a.title_en.toLowerCase().includes(text) || a.title_am.includes(text) || a.title_ar.includes(text)).slice(0, 5)) {
      found.push({
        key: `z${dhikr.id}`, label: azkarTitle(dhikr, language), hint: t('nav.azkar'),
        icon: HandHeart, tab: 'azkar', params: { category: dhikr.category, dhikr: dhikr.id }
      });
    }
    return found;
  }, [query, t, language]);

  const go = (result: Result) => {
    onClose();
    navigate(result.tab, result.params);
  };

  return (
    <Dialog open onClose={onClose} title={t('search.title')}>
      <form role="search" onSubmit={(event) => { event.preventDefault(); if (results[0]) go(results[0]); }}>
        <label htmlFor="quick-search" className="sr-only">{t('search.title')}</label>
        <input
          id="quick-search" type="search" className="field" data-autofocus autoComplete="off" value={query}
          placeholder={t('search.placeholder')} onChange={(event) => setQuery(event.target.value)}
        />
      </form>
      <ul className="mt-3">
        {results.map((result) => (
          <li key={result.key}>
            <button type="button" onClick={() => go(result)} className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-raised">
              <result.icon size={18} className="shrink-0 text-aurora" aria-hidden />
              <span className="min-w-0 flex-1 truncate font-semibold">{result.label}</span>
              <span className="shrink-0 text-sm text-muted">{result.hint}</span>
            </button>
          </li>
        ))}
      </ul>
      {results.length === 0 && <Empty icon={Search} title={t('search.none')} />}
    </Dialog>
  );
}
