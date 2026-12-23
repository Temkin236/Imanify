import { useState } from 'react';
import { HandHeart, ScrollText, Sparkles } from 'lucide-react';
import { AZKAR } from '../../data/azkarData';
import { AZKAR_SOURCES } from '../../data/azkarSources';
import qadr from '../../data/laylatulQadr.json';
import { usePreferences } from '../../context/PreferencesContext';
import { useWorship } from '../../context/WorshipContext';
import { useWorshipLog } from '../../hooks/useWorshipLog';
import { useI18n } from '../../i18n';
import { addDays, formatDate, wallClock, type DateKey } from '../../lib/dates';
import { Link } from '../../lib/router';
import { hijriMonthLength, hijriMonthStart, nextHijri, toHijri } from '../../services/hijri';
import { currentNight, DEEDS, updateNight, type Deed } from '../../services/worshipLog';
import { SourceLink } from '../SourceLink';
import { Notice, Section } from '../ui';

const DUA = 31;

export function LaylatulQadrView() {
  const { t, language } = useI18n();
  const { prefs: { hijriAdjust: adjust } } = usePreferences();
  const { schedule } = useWorship();
  const [log, setLog] = useWorshipLog();
  const today = schedule.todayKey;
  const tonight = currentNight(today, wallClock(new Date(), schedule.timeZone).seconds, schedule.today);

  const start = toHijri(today, adjust).month === 9 ? hijriMonthStart(today, adjust) : nextHijri(today, 9, 1, adjust);
  // The night before day 21 is the first of the last ten.
  const nights = Array.from({ length: hijriMonthLength(start, adjust) - 20 }, (_, i) => ({ number: 21 + i, key: addDays(start, 19 + i) }));
  const [chosen, setChosen] = useState<DateKey | null>(null);
  const selected = nights.find((n) => n.key === chosen) ?? nights.find((n) => n.key === tonight) ?? nights[0];
  const open = selected.key <= tonight;
  const night = log.nights[selected.key];
  const dua = AZKAR.find((a) => a.id === DUA)!;
  const source = AZKAR_SOURCES[DUA];

  const toggle = (deed: Deed) => setLog((l) => {
    const deeds = l.nights[selected.key]?.deeds ?? [];
    return updateNight(l, selected.key, { deeds: deeds.includes(deed) ? deeds.filter((d) => d !== deed) : [...deeds, deed] });
  });

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Section title={t('qadr.nights')} icon={Sparkles} tone="violet">
        <Notice>{t('qadr.unknown')}</Notice>
        <ul className="mt-4 grid grid-cols-5 gap-1.5">
          {nights.map(({ number, key }) => {
            const done = log.nights[key]?.deeds?.length ?? 0;
            const odd = number % 2 === 1;
            return (
              <li key={key}>
                <button type="button" onClick={() => setChosen(key)} aria-pressed={key === selected.key}
                  aria-label={[t('night.ofRamadan', { night: number }), odd && t('qadr.odd'), done > 0 && t('qadr.deedCount', { count: done })].filter(Boolean).join(', ')}
                  className={`tabular flex h-14 w-full flex-col items-center justify-center rounded-xl border font-bold ${odd ? 'border-gold' : 'border-line'} ${done ? 'bg-primary text-on-primary' : ''} ${key === selected.key ? 'ring-2 ring-aurora' : ''}`}>
                  {number}<span className="text-xs leading-none" aria-hidden>{done ? `${done}/${DEEDS.length}` : ' '}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-muted">{t('qadr.oddNote')}</p>

        <h3 className="mt-5 font-bold">{t('night.ofRamadan', { night: selected.number })}</h3>
        <p className="text-sm text-muted">{t('qadr.begins', { date: formatDate(selected.key, language, { weekday: 'long', day: 'numeric', month: 'long' }) })}</p>
        {open ? <>
          <ul className="mt-2">
            {DEEDS.map((deed) => (
              <li key={deed}>
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={night?.deeds?.includes(deed) ?? false} onChange={() => toggle(deed)} />{t(`deed.${deed}`)}
                </label>
              </li>
            ))}
          </ul>
          <label htmlFor="qadr-reflection" className="mt-2 mb-1 block font-semibold">{t('qadr.reflection')}</label>
          <textarea id="qadr-reflection" rows={3} maxLength={1000} className="field" value={night?.reflection ?? ''}
            onChange={(e) => setLog((l) => updateNight(l, selected.key, { reflection: e.target.value }))} />
          <p className="mt-1 text-sm text-muted">{t('common.onDevice')}</p>
        </> : <p className="mt-3 text-muted">{t('qadr.opensLater')}</p>}
      </Section>

      <div className="space-y-4">
        <Section title={t('qadr.dua')} icon={HandHeart} tone="gold">
          <p lang="ar" dir="rtl" className="font-arabic text-2xl leading-loose">{dua.arabic}</p>
          <p dir="ltr" className="mt-2 text-sm text-gold italic">{dua.transliteration}</p>
          {language !== 'ar' && <p lang={language} className="mt-2">{language === 'am' ? dua.amharic : dua.english}</p>}
          <SourceLink source={source.reference!} grade={source.grade} url={source.url!} />
        </Section>
        <Section title={t('qadr.about')} icon={ScrollText} tone="sapphire">
          <p lang="ar" className="quran-text text-2xl">{qadr.verses.map((v) => v.arabic).join(' ۝ ')}</p>
          {language !== 'ar' && <p lang={language} className="mt-3">{qadr.verses.map((v) => (language === 'am' ? v.amharic : v.english)).join(' ')}</p>}
          <Link to="quran" params={{ surah: 97 }} className="inline-flex min-h-11 items-center text-sm font-semibold text-aurora">{t('qadr.surah')}</Link>
          <ul className="mt-2 space-y-4 border-t border-line pt-4">
            {qadr.hadith.map((h) => (
              <li key={h.source}>
                <p lang="ar" dir="rtl" className="font-arabic text-xl leading-loose">{h.arabic}</p>
                {language !== 'ar' && <p lang={language} className="mt-1">{language === 'am' ? h.amharic : h.english}</p>}
                <SourceLink source={h.source} grade={h.grade} url={h.url} />
              </li>
            ))}
          </ul>
          {language === 'am' && <p className="text-sm text-muted">{t('common.draftTranslation')}</p>}
        </Section>
      </div>
    </div>
  );
}
