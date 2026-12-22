import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { PlaceBar } from '../components/PlaceBar';
import { Button, IconButton, Notice, PageHeader, Progress, Section, useFeedback } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useNow } from '../hooks/useNow';
import { useI18n, type MessageKey } from '../i18n';
import { addDays, daysBetween, formatCountdown, formatDate, formatTime, toSeconds, wallClock, type DateKey } from '../lib/dates';
import { Link } from '../lib/router';
import { useStored, userKey } from '../lib/storage';
import { categoryProgress, dayStreak } from '../services/azkar';
import { hijriMonthLength, hijriMonthStart, nextHijri, toHijri } from '../services/hijri';
import { PRAYERS } from '../services/prayerTimes';

type FastStatus = 'fasted' | 'missed' | 'excused';

interface RamadanLog {
  fasts: Record<DateKey, FastStatus>;
  pages: Record<DateKey, number>;
  pageGoal: number;
}

const EMPTY: RamadanLog = { fasts: {}, pages: {}, pageGoal: 20 };
const STATUSES: FastStatus[] = ['fasted', 'missed', 'excused'];
const TONE: Record<FastStatus, string> = {
  fasted: 'bg-primary text-on-primary border-primary',
  missed: 'border-danger text-danger',
  excused: 'border-violet text-violet'
};
const MARK: Record<FastStatus, string> = { fasted: '✓', missed: '✕', excused: '–' };

export default function RamadanPage() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { prefs } = usePreferences();
  const { schedule, prayers, azkar } = useWorship();
  const { toast } = useFeedback();
  const [log, setLog] = useStored<RamadanLog>(userKey(user.id, 'ramadan'), EMPTY);
  const [chosen, setChosen] = useState<DateKey | null>(null);
  const clock = wallClock(useNow(), schedule.timeZone);
  const today = schedule.todayKey;
  const hijri = toHijri(today, prefs.hijriAdjust);
  const isRamadan = hijri.month === 9;
  const start = isRamadan ? hijriMonthStart(today, prefs.hijriAdjust) : nextHijri(today, 9, 1, prefs.hijriAdjust);
  const length = hijriMonthLength(start, prefs.hijriAdjust);
  const days = Array.from({ length }, (_, i) => addDays(start, i));
  const selected = chosen && days.includes(chosen) ? chosen : isRamadan ? today : null;

  const pages = log.pages[today] ?? 0;
  const fastedDays = days.filter((d) => log.fasts[d] === 'fasted');
  const count = (status: FastStatus) => days.filter((d) => log.fasts[d] === status).length;
  const prayed = days.reduce((sum, d) => sum + PRAYERS.filter((p) => prayers[d]?.[p]).length, 0);
  const setPages = (change: number) => setLog((l) => ({ ...l, pages: { ...l.pages, [today]: Math.max(0, (l.pages[today] ?? 0) + change) } }));
  const setFast = (status: FastStatus) => {
    if (!selected) return;
    setLog((l) => {
      const { [selected]: before, ...rest } = l.fasts;
      return { ...l, fasts: before === status ? rest : { ...rest, [selected]: status } };
    });
    if (status === 'fasted' && log.fasts[selected] !== 'fasted') toast(t('ramadan.recorded'));
  };

  const times = schedule.today;
  const toFajr = times ? toSeconds(times.fajr) - clock.seconds : 0;
  const toMaghrib = times ? toSeconds(times.maghrib) - clock.seconds : 0;
  const countdown = times && (toFajr > 0 ? { key: 'ramadan.untilSuhoor' as const, left: toFajr } : toMaghrib > 0 ? { key: 'ramadan.untilIftar' as const, left: toMaghrib } : null);
  const morning = categoryProgress(azkar, 'morning');
  const evening = categoryProgress(azkar, 'evening');

  const summary: Array<[MessageKey, string]> = [
    ['ramadan.fasted', `${count('fasted')}/${length}`],
    ['ramadan.streak', t('common.days', { count: dayStreak(fastedDays, today) })],
    ['ramadan.notFasted', String(count('missed') + count('excused'))],
    ['ramadan.prayers', String(prayed)],
    ['ramadan.pagesRead', String(days.reduce((sum, d) => sum + (log.pages[d] ?? 0), 0))]
  ];

  return (
    <>
      <PageHeader title={t('nav.ramadan')} subtitle={t('ramadan.subtitle')} />
      <div className="hero mb-4 p-5">
        {isRamadan ? <>
          <p className="text-sm">{t('ramadan.dayOf', { day: hijri.day, total: length })}</p>
          {countdown && <p className="mt-1 flex flex-wrap items-end justify-between gap-2"><span className="text-xl font-bold">{t(countdown.key)}</span><span dir="ltr" role="timer" className="tabular text-4xl font-bold text-aurora">{formatCountdown(countdown.left)}</span></p>}
          {!countdown && times && <p className="mt-1 text-xl font-bold">{t('ramadan.fastOver')}</p>}
        </> : <>
          <p className="text-2xl font-bold">{t('ramadan.startsIn', { count: daysBetween(today, start) })}</p>
          <p>{t('ramadan.expected', { date: formatDate(start, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        </>}
        <p className="mt-2 text-sm">{t('calendar.sighting')}</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Section title={t('ramadan.fasting')}>
          <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
            {days.map((day, i) => {
              const status = log.fasts[day];
              return (
                <li key={day}>
                  <button type="button" disabled={day > today} aria-pressed={day === selected} onClick={() => setChosen(day)}
                    aria-label={`${t('ramadan.day', { day: i + 1 })}${status ? `, ${t(`ramadan.${status}`)}` : ''}`}
                    className={`tabular flex h-12 w-full flex-col items-center justify-center rounded-xl border text-sm font-bold disabled:opacity-40 ${status ? TONE[status] : 'border-line'} ${day === selected ? 'ring-2 ring-aurora' : ''}`}>
                    {i + 1}<span className="text-xs leading-none" aria-hidden>{status ? MARK[status] : ' '}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {selected ? (
            <div className="mt-4">
              <p className="mb-2 font-semibold">{formatDate(selected, language, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((status) => <Button key={status} variant={log.fasts[selected] === status ? 'primary' : 'secondary'} aria-pressed={log.fasts[selected] === status} onClick={() => setFast(status)}>{t(`ramadan.${status}`)}</Button>)}
              </div>
            </div>
          ) : <p className="mt-4 text-sm text-muted">{t('ramadan.opensLater')}</p>}
          <p className="mt-3 text-sm text-muted">{t('ramadan.excusedNote')} {t('common.onDevice')}</p>
        </Section>

        <div className="space-y-4">
          <Section title={t('ramadan.times')}>
            <PlaceBar />
            {times ? (
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-raised/60 p-3"><dt className="text-sm text-muted">{t('ramadan.suhoorEnds')}</dt><dd className="tabular text-2xl font-bold">{formatTime(times.fajr, language, prefs.hour12)}</dd></div>
                <div className="rounded-xl bg-raised/60 p-3"><dt className="text-sm text-muted">{t('ramadan.iftar')}</dt><dd className="tabular text-2xl font-bold">{formatTime(times.maghrib, language, prefs.hour12)}</dd></div>
              </dl>
            ) : schedule.status === 'error' && <Notice kind="error" onRetry={schedule.retry}>{t('prayer.unavailable')}</Notice>}
          </Section>

          <Section title={t('ramadan.goals')}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="font-semibold">{t('ramadan.pages')} <span className="tabular text-muted">{pages}/{log.pageGoal}</span></p>
              <div className="flex">
                <IconButton label={t('ramadan.lessPages')} icon={Minus} disabled={pages === 0} onClick={() => setPages(-1)} />
                <IconButton label={t('ramadan.morePages')} icon={Plus} onClick={() => setPages(1)} />
              </div>
            </div>
            <Progress value={pages} max={log.pageGoal} label={t('ramadan.pages')} />
            <label className="mt-3 flex items-center justify-between gap-3 text-sm font-semibold">{t('ramadan.pageGoal')}
              <input type="number" min={1} max={604} className="field w-24" value={log.pageGoal} onChange={(e) => { const pageGoal = Number(e.target.value); if (pageGoal >= 1 && pageGoal <= 604) setLog((l) => ({ ...l, pageGoal })); }} />
            </label>
            {([['morning', morning], ['evening', evening]] as const).map(([name, progress]) => (
              <Link key={name} to="azkar" params={{ category: name }} className="mt-2 flex min-h-11 items-center justify-between font-semibold">{t(`action.${name}`)}<span className="tabular text-aurora">{progress.done}/{progress.total}</span></Link>
            ))}
          </Section>
        </div>
      </div>

      <Section title={t('ramadan.summary')} className="mt-4">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {summary.map(([label, value]) => <div key={label}><dt className="text-sm text-muted">{t(label)}</dt><dd className="text-xl font-bold">{value}</dd></div>)}
        </dl>
        <p className="mt-4 text-gold">{t('ramadan.encourage')}</p>
      </Section>
    </>
  );
}
