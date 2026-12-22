import { useEffect, useMemo, useState } from 'react';
import { BadgeCheck, Check, CircleAlert, ExternalLink, RotateCcw, Search, Volume2 } from 'lucide-react';
import { Button, Choice, Empty, IconButton, PageHeader, Progress, useFeedback } from '../components/ui';
import { useWorship } from '../context/WorshipContext';
import { AZKAR } from '../data/azkarData';
import azkarQuran from '../data/azkarQuran.json';
import { AZKAR_SOURCES } from '../data/azkarSources';
import { useI18n } from '../i18n';
import { useRouter } from '../lib/router';
import { azkarTitle, categoryProgress, countOne, dayStreak, forToday, resetItems } from '../services/azkar';
import type { AzkarItem, Language, VerseText } from '../types';

const CATEGORIES: Array<AzkarItem['category']> = ['morning', 'evening', 'after_prayer', 'sleep', 'daily', 'protection', 'ramadan'];
const QURAN_TEXT = azkarQuran as Record<string, VerseText[]>;

export default function AzkarPage() {
  const { t, language } = useI18n();
  const { params, navigate } = useRouter();
  const { azkar, setAzkar } = useWorship();
  const { confirm } = useFeedback();
  const [query, setQuery] = useState('');
  const asked = params.get('category') as AzkarItem['category'];
  const category = CATEGORIES.includes(asked) ? asked : new Date().getHours() < 14 ? 'morning' : 'evening';
  const target = Number(params.get('dhikr'));

  const items = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return AZKAR.filter((a) => a.category === category);
    return AZKAR.filter((a) => [a.title_en, a.title_am, a.title_ar, a.english, a.amharic, a.arabic, a.transliteration ?? '']
      .some((value) => value.toLowerCase().includes(text)));
  }, [category, query]);
  const progress = categoryProgress(azkar, category);
  const counts = forToday(azkar).counts;

  useEffect(() => {
    if (target) document.getElementById(`dhikr-${target}`)?.scrollIntoView({ block: 'center' });
  }, [target]);

  return (
    <>
      <PageHeader title={t('nav.azkar')} subtitle={t('azkar.subtitle')}>
        <span className="font-semibold text-gold">{t('azkar.streak', { count: dayStreak(azkar.days) })}</span>
      </PageHeader>
      <label htmlFor="azkar-search" className="sr-only">{t('azkar.search')}</label>
      <input id="azkar-search" type="search" className="field mb-2" value={query} placeholder={t('azkar.search')} onChange={(e) => setQuery(e.target.value)} />
      {!query.trim() && <>
        <Choice label={t('azkar.category')} value={category} options={CATEGORIES.map((c) => ({ value: c, label: t(`azkar.${c}`) }))}
          onChange={(next) => navigate('azkar', { category: next }, { replace: true })} />
        <div className="card my-3 flex items-center gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-sm font-semibold">{t(progress.done === progress.total ? 'azkar.allDone' : 'azkar.progress', progress)}</p>
            <Progress value={progress.done} max={progress.total} label={t(`azkar.${category}`)} />
          </div>
          <IconButton label={t('azkar.resetAll')} icon={RotateCcw} disabled={!items.some((a) => counts[a.id])} onClick={async () => {
            if (await confirm({ title: t('azkar.resetAll'), message: t('azkar.resetConfirm'), action: t('azkar.reset') })) {
              setAzkar((p) => resetItems(p, items.map((a) => a.id)));
            }
          }} />
        </div>
      </>}
      {items.length === 0 && <Empty icon={Search} title={t('search.none')} />}
      <ul className="grid items-start gap-4 lg:grid-cols-2">
        {items.map((item) => (
          <Dhikr key={item.id} item={item} count={counts[item.id] ?? 0} language={language}
            onCount={() => setAzkar((p) => countOne(p, item))}
            onReset={async () => {
              if (await confirm({ title: t('azkar.reset'), message: t('azkar.resetOne', { title: azkarTitle(item, language) }), action: t('azkar.reset') })) {
                setAzkar((p) => resetItems(p, [item.id]));
              }
            }} />
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">{t('azkar.localNote')}</p>
    </>
  );
}

function Dhikr({ item, count, language, onCount, onReset }: {
  item: AzkarItem; count: number; language: Language; onCount: () => void; onReset: () => void;
}) {
  const { t } = useI18n();
  const source = AZKAR_SOURCES[item.id];
  const title = azkarTitle(item, language);
  const verses = QURAN_TEXT[item.id];
  const done = count >= item.count;
  const canSpeak = 'speechSynthesis' in window;

  const speak = () => {
    const speech = new SpeechSynthesisUtterance(item.arabic.replace(/[()\d—]/g, ' '));
    speech.lang = 'ar-SA';
    speech.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };
  const tap = () => {
    navigator.vibrate?.(count + 1 === item.count ? [30, 40, 30] : 12);
    onCount();
  };

  return (
    <li id={`dhikr-${item.id}`} className={`card p-4 sm:p-5 ${done ? 'border-primary' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="pt-2 font-bold">{title}</h2>
        {/* A synthetic voice must not read Quran, so passages link to the recitation instead. */}
        {canSpeak && !verses && <IconButton label={t('azkar.speak')} icon={Volume2} onClick={speak} />}
      </div>
      {verses
        ? <p lang="ar" className="quran-text mt-2 text-2xl">{verses.map((v) => v.arabic).join(' ۝ ')}</p>
        : <p lang="ar" dir="rtl" className="mt-2 font-arabic text-2xl leading-loose">{item.arabic}</p>}
      {item.transliteration && !verses && <p dir="ltr" className="mt-3 text-sm text-gold italic">{item.transliteration}</p>}
      {language === 'en' && <p lang="en" dir="ltr" className="mt-3">{verses ? verses.map((v) => v.english).join(' ') : item.english}</p>}
      {language === 'am' && <p lang="am" className="mt-3">{verses ? verses.map((v) => v.amharic).join(' ') : item.amharic}</p>}
      {language === 'am' && !verses && <p className="mt-2 text-sm text-muted">{t('common.draftTranslation')}</p>}
      {language === 'en' && source.reward && <p lang="en" dir="ltr" className="mt-3 text-sm text-success">{source.reward}</p>}

      <div className="mt-4 text-sm">
        {source.status !== 'verified' && (
          <p className="flex items-start gap-1.5 text-warning"><CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden />{t(`azkar.${source.status}`)}</p>
        )}
        {source.url && (
          <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-aurora">
            {source.status === 'verified' && <BadgeCheck size={16} aria-hidden />}
            <bdi>{source.reference}{source.grade && ` · ${source.grade}`}</bdi><ExternalLink size={14} aria-hidden />
          </a>
        )}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <Button onClick={tap} disabled={done} variant={done ? 'secondary' : 'primary'} className="min-h-14 flex-1 text-lg disabled:opacity-100"
          aria-label={t('azkar.countLabel', { title, count, total: item.count })}>
          {done ? <><Check size={20} aria-hidden />{t('azkar.done')}</> : <span className="tabular" dir="ltr">{count} / {item.count}</span>}
        </Button>
        <IconButton label={t('azkar.reset')} icon={RotateCcw} disabled={count === 0} onClick={onReset} className="size-14" />
      </div>
    </li>
  );
}
