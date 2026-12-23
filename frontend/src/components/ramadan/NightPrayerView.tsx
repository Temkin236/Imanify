import { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, History, Minus, MoonStar, Plus, ScrollText, Trash2 } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { useWorship } from '../../context/WorshipContext';
import { useWorshipLog } from '../../hooks/useWorshipLog';
import { useI18n } from '../../i18n';
import { addDays, formatDate, wallClock } from '../../lib/dates';
import { Link } from '../../lib/router';
import { toHijri } from '../../services/hijri';
import { surahInfo } from '../../services/quran';
import {
  currentNight, nextPlace, placeToNumber, planEnd, TOTAL_AYAHS, updateNight, type Place
} from '../../services/worshipLog';
import { AyahPicker } from '../AyahPicker';
import { SourceLink } from '../SourceLink';
import { Button, Choice, IconButton, Notice, Progress, Section, useFeedback } from '../ui';

const RECENT = 10;

/** Taraweeh in Ramadan, and night prayer in the rest of the year. */
export function NightPrayerView() {
  const { t, language } = useI18n();
  const { prefs: { hijriAdjust } } = usePreferences();
  const { schedule } = useWorship();
  const { toast, confirm } = useFeedback();
  const [log, setLog] = useWorshipLog();
  const tonight = currentNight(schedule.todayKey, wallClock(new Date(), schedule.timeZone).seconds, schedule.today);
  const [chosen, setChosen] = useState<string | null>(null);
  const night = chosen ?? tonight;
  const saved = log.nights[night];

  // The night belongs to the Hijri day that follows it.
  const hijri = toHijri(addDays(night, 1), hijriAdjust);
  const isRamadan = hijri.month === 9;
  const from = saved?.from ?? nextPlace(log.nights, night);
  const end = planEnd(from, log.juzPerNight);
  const [draft, setDraft] = useState<{ night: string; to: Place } | null>(null);
  const to = (draft?.night === night ? draft.to : null) ?? saved?.to ?? end;
  const backwards = placeToNumber(to) < placeToNumber(from);
  const name = (place: Place) => `${language === 'ar' ? surahInfo(place.surah).name : surahInfo(place.surah).latin} ${place.surah}:${place.ayah}`;

  const nights = Object.entries(log.nights).filter(([, n]) => n.rakats || n.to).sort(([a], [b]) => b.localeCompare(a));
  const lastRead = nights.find(([, n]) => n.to)?.[1].to;
  const reached = lastRead ? placeToNumber(lastRead) : 0;
  const rakats = saved?.rakats ?? 0;
  const dateOf = (day: string) => formatDate(day, language, { weekday: 'short', day: 'numeric', month: 'long' });

  const saveReading = () => {
    if (!setLog((l) => updateNight(l, night, { from, to }))) return toast(t('common.notSaved'), 'error');
    setDraft(null);
    toast(t('night.saved'));
  };
  const remove = async () => {
    if (!(await confirm({ title: t('night.remove'), message: t('night.removeConfirm'), action: t('common.remove') }))) return;
    setLog((l) => updateNight(l, night, { rakats: undefined, from: undefined, to: undefined }));
    setDraft(null);
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Section title={t(isRamadan ? 'night.taraweeh' : 'night.title')} icon={MoonStar} tone="violet">
        <div className="mb-3 flex items-center">
          <IconButton label={t('night.previous')} icon={ChevronLeft} className="rtl:-scale-x-100" onClick={() => setChosen(addDays(night, -1))} />
          <p className="min-w-0 flex-1 text-center" aria-live="polite">
            <span className="block font-bold">{night === tonight ? t('night.tonight') : dateOf(night)}</span>
            <span className="block text-sm text-muted">{isRamadan ? t('night.ofRamadan', { night: hijri.day }) : dateOf(night)}</span>
          </p>
          <IconButton label={t('night.next')} icon={ChevronRight} className="rtl:-scale-x-100" disabled={night >= tonight} onClick={() => setChosen(addDays(night, 1))} />
        </div>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-raised/60 p-3">
          <p className="font-semibold">{t('night.rakats')} <span className="tabular ms-1 text-xl" aria-live="polite">{rakats}</span></p>
          <div className="flex">
            <IconButton label={t('night.lessRakats')} icon={Minus} disabled={rakats === 0} onClick={() => setLog((l) => updateNight(l, night, { rakats: Math.max(0, rakats - 1) }))} />
            <IconButton label={t('night.moreRakats')} icon={Plus} disabled={rakats >= 100} onClick={() => setLog((l) => updateNight(l, night, { rakats: rakats + 1 }))} />
          </div>
        </div>
        <p className="mt-1 text-sm text-muted">{t('night.rakatsNote')}</p>

        <div className="mt-4 space-y-4">
          <AyahPicker label={t('night.from')} value={from} onChange={(place) => setLog((l) => updateNight(l, night, { from: place }))} />
          <AyahPicker label={t('night.to')} value={to} onChange={(place) => setDraft({ night, to: place })} />
          {backwards && <Notice kind="warning">{t('night.backwards')}</Notice>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={saveReading} disabled={backwards}>{t('night.save')}</Button>
            <Link to="quran" params={{ surah: from.surah, ayah: from.ayah }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-raised px-4 font-semibold hover:border-aurora">
              <BookOpen size={18} aria-hidden />{t('night.open')}
            </Link>
            {(saved?.rakats || saved?.to || saved?.from) && <IconButton label={t('night.remove')} icon={Trash2} onClick={() => void remove()} />}
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">{t('common.onDevice')}</p>
      </Section>

      <div className="space-y-4">
        <Section title={t('night.progress')} icon={BookOpen} tone="success">
          <p className="mb-2 font-semibold">{lastRead ? t('night.reached', { place: name(lastRead) }) : t('night.notStarted')}</p>
          <Progress value={reached} max={TOTAL_AYAHS} label={t('night.progress')} />
          <p className="mt-1 text-sm text-muted">{t('night.ayahs', { done: reached, total: TOTAL_AYAHS })}</p>
          <p className="mt-4 mb-1 font-semibold">{t('night.plan')}</p>
          <Choice label={t('night.plan')} value={log.juzPerNight} options={[1, 2, 3].map((value) => ({ value, label: String(value) }))}
            onChange={(juzPerNight) => setLog((l) => ({ ...l, juzPerNight }))} />
          <p className="mt-2 text-sm">{t('night.planText', { from: name(from), to: name(end) })}</p>
        </Section>
        <Section title={t('night.log')} icon={History} tone="sapphire">
          {nights.length === 0 ? <p className="text-muted">{t('night.empty')}</p> : (
            <ul className="divide-y divide-line">
              {nights.slice(0, RECENT).map(([day, n]) => (
                <li key={day}><button type="button" onClick={() => setChosen(day)} className="min-h-12 w-full py-2 text-start">
                  <span className="font-semibold">{dateOf(day)}</span>
                  <span className="block text-sm text-muted">
                    {[n.rakats && t('night.rakatCount', { count: n.rakats }), n.from && n.to && `${name(n.from)} – ${name(n.to)}`].filter(Boolean).join(' · ')}
                  </span>
                </button></li>
              ))}
            </ul>
          )}
        </Section>
        <Section title={t('night.why')} icon={ScrollText} tone="gold">
          <p>{t('night.hadith')}</p>
          <SourceLink source="Sahih al-Bukhari 2009" grade="Sahih" url="https://sunnah.com/bukhari:2009" />
        </Section>
      </div>
    </div>
  );
}
