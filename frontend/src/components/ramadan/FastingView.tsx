import { useState } from 'react';
import { CalendarCheck, ChartNoAxesColumn, ChevronLeft, ChevronRight, Clock, Minus, Plus, Target } from 'lucide-react';
import { usePreferences } from '../../context/PreferencesContext';
import { useWorship } from '../../context/WorshipContext';
import { useWorshipLog } from '../../hooks/useWorshipLog';
import { useI18n, type MessageKey } from '../../i18n';
import { addDays, formatDate, formatTime, type DateKey } from '../../lib/dates';
import { Link } from '../../lib/router';
import { categoryProgress, dayStreak } from '../../services/azkar';
import { HIJRI_MONTHS, hijriMonthLength, hijriMonthStart, toHijri } from '../../services/hijri';
import { PRAYERS } from '../../services/prayerTimes';
import { FAST_STATUSES, fastAdvice, setFast, type FastStatus } from '../../services/worshipLog';
import { PlaceBar } from '../PlaceBar';
import { SourceLink } from '../SourceLink';
import { Button, IconButton, Notice, Progress, Section, useFeedback } from '../ui';

const TONE: Record<FastStatus, string> = {
  fasted: 'btn-primary text-on-primary border-primary',
  missed: 'border-danger text-danger',
  excused: 'border-violet text-violet'
};
const MARK: Record<FastStatus, string> = { fasted: '✓', missed: '✕', excused: '–' };
const ADVICE = {
  eid: { text: 'fast.eid', source: 'Sahih al-Bukhari 1990', url: 'https://sunnah.com/bukhari:1990' },
  tashriq: { text: 'fast.tashriq', source: 'Sahih Muslim 1141', url: 'https://sunnah.com/muslim:1141a' },
  white: { text: 'fast.white', source: 'Jami` at-Tirmidhi 761', url: 'https://sunnah.com/tirmidhi:761' },
  weekly: { text: 'fast.weekly', source: 'Jami` at-Tirmidhi 747', url: 'https://sunnah.com/tirmidhi:747' }
} as const;
/** The app loads marked prayers this far back, so older months cannot show a count. */
const PRAYER_DAYS = 60;

export function FastingView() {
  const { t, language } = useI18n();
  const { prefs: { hijriAdjust: adjust, hour12 } } = usePreferences();
  const { schedule, prayers, azkar } = useWorship();
  const { toast } = useFeedback();
  const [log, setLog] = useWorshipLog();
  const today = schedule.todayKey;
  const thisMonth = hijriMonthStart(today, adjust);
  const [start, setStart] = useState(thisMonth);
  const [chosen, setChosen] = useState<DateKey>(today);

  const length = hijriMonthLength(start, adjust);
  const days = Array.from({ length }, (_, i) => addDays(start, i));
  const month = toHijri(start, adjust);
  const isRamadan = month.month === 9;
  const title = `${HIJRI_MONTHS[language][month.month - 1]} ${month.year}`;
  const selected = days.includes(chosen) ? chosen : days[0];
  const canMark = selected <= today;
  const advice = fastAdvice(selected, adjust);

  const show = (first: DateKey) => {
    setStart(first);
    setChosen(first === thisMonth ? today : first);
  };
  const mark = (status: FastStatus) => {
    const adding = log.fasts[selected] !== status;
    if (!setLog((l) => setFast(l, selected, adding ? status : null))) return toast(t('common.notSaved'), 'error');
    if (adding && status === 'fasted') toast(t('ramadan.recorded'));
  };
  const setPages = (change: number) =>
    setLog((l) => ({ ...l, pages: { ...l.pages, [today]: Math.max(0, (l.pages[today] ?? 0) + change) } }));

  const count = (status: FastStatus) => days.filter((d) => log.fasts[d] === status).length;
  const fastedDays = Object.keys(log.fasts).filter((d) => log.fasts[d] === 'fasted');
  const pages = log.pages[today] ?? 0;
  const prayed = days[0] < addDays(today, -PRAYER_DAYS) ? '—'
    : String(days.reduce((sum, d) => sum + PRAYERS.filter((p) => prayers[d]?.[p]).length, 0));
  const summary: Array<[MessageKey, string]> = [
    ['ramadan.fasted', isRamadan ? `${count('fasted')}/${length}` : String(count('fasted'))],
    ['ramadan.streak', t('common.days', { count: dayStreak(fastedDays, today) })],
    ['ramadan.notFasted', String(count('missed') + count('excused'))],
    ['ramadan.prayers', prayed],
    ['ramadan.pagesRead', String(days.reduce((sum, d) => sum + (log.pages[d] ?? 0), 0))]
  ];
  const times = schedule.today;

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Section title={t('ramadan.fasting')} icon={CalendarCheck} tone="gold">
          <div className="mb-2 flex items-center">
            <IconButton label={t('calendar.previous')} icon={ChevronLeft} className="rtl:-scale-x-100" onClick={() => show(hijriMonthStart(addDays(start, -1), adjust))} />
            <p className="min-w-0 flex-1 text-center font-bold" aria-live="polite">{title}</p>
            <IconButton label={t('calendar.next')} icon={ChevronRight} className="rtl:-scale-x-100" disabled={start >= thisMonth} onClick={() => show(addDays(start, length))} />
          </div>
          <ul className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 lg:grid-cols-6">
            {days.map((day, i) => {
              const status = log.fasts[day];
              const hint = !status && ['white', 'weekly'].includes(fastAdvice(day, adjust) ?? '');
              return (
                <li key={day}>
                  <button type="button" aria-pressed={day === selected} onClick={() => setChosen(day)}
                    aria-label={`${formatDate(day, language, { day: 'numeric', month: 'long' })}, ${i + 1} ${title}${status ? `, ${t(`ramadan.${status}`)}` : ''}`}
                    className={`tabular flex h-12 w-full flex-col items-center justify-center rounded-xl border text-sm font-bold ${day > today ? 'text-muted' : ''} ${status ? TONE[status] : hint ? 'border-dashed border-gold' : 'border-line'} ${day === selected ? 'ring-2 ring-aurora' : ''}`}>
                    {i + 1}<span className="text-xs leading-none" aria-hidden>{status ? MARK[status] : ' '}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!isRamadan && <p className="mt-2 text-sm text-muted">{t('fast.legend')}</p>}
          <div className="mt-4 space-y-3">
            <p className="font-semibold">{formatDate(selected, language, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            {advice && <div className="text-sm"><p>{t(ADVICE[advice].text)}</p><SourceLink source={ADVICE[advice].source} url={ADVICE[advice].url} /></div>}
            {canMark && <>
              <div className="flex flex-wrap gap-2">
                {FAST_STATUSES.map((status) => <Button key={status} variant={log.fasts[selected] === status ? 'primary' : 'secondary'} aria-pressed={log.fasts[selected] === status} onClick={() => mark(status)}>{t(`ramadan.${status}`)}</Button>)}
              </div>
              <div>
                <label htmlFor="fast-note" className="mb-1 block text-sm font-semibold">{t('fast.note')}</label>
                <textarea id="fast-note" rows={2} maxLength={500} className="field" value={log.fastNotes[selected] ?? ''} onChange={(e) => {
                  const { [selected]: _before, ...rest } = log.fastNotes;
                  const note = e.target.value;
                  setLog((l) => ({ ...l, fastNotes: note ? { ...rest, [selected]: note } : rest }));
                }} />
              </div>
            </>}
          </div>
          <p className="mt-3 text-sm text-muted">{t('ramadan.excusedNote')} {t('common.onDevice')}</p>
        </Section>

        <div className="space-y-4">
          <Section title={t('ramadan.times')} icon={Clock} tone="rose">
            <PlaceBar />
            {times ? (
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-raised/60 p-3"><dt className="text-sm text-muted">{t('ramadan.suhoorEnds')}</dt><dd className="tabular text-2xl font-bold">{formatTime(times.fajr, language, hour12)}</dd></div>
                <div className="rounded-xl bg-raised/60 p-3"><dt className="text-sm text-muted">{t('ramadan.iftar')}</dt><dd className="tabular text-2xl font-bold">{formatTime(times.maghrib, language, hour12)}</dd></div>
              </dl>
            ) : schedule.status === 'error' && <Notice kind="error" onRetry={schedule.retry}>{t('prayer.unavailable')}</Notice>}
          </Section>

          <Section title={t('ramadan.goals')} icon={Target} tone="success">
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
            {(['morning', 'evening'] as const).map((name) => {
              const progress = categoryProgress(azkar, name);
              return <Link key={name} to="azkar" params={{ category: name }} className="mt-2 flex min-h-11 items-center justify-between font-semibold">{t(`action.${name}`)}<span className="tabular text-aurora">{progress.done}/{progress.total}</span></Link>;
            })}
          </Section>
        </div>
      </div>

      <Section title={`${t('ramadan.summary')} · ${title}`} icon={ChartNoAxesColumn} tone="violet" className="mt-4">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {summary.map(([label, value]) => <div key={label} className="tile last:odd:col-span-2 sm:last:odd:col-span-1"><dt className="text-sm text-muted">{t(label)}</dt><dd className="mt-1 text-2xl font-bold">{value}</dd></div>)}
        </dl>
        <p className="mt-4 text-gold">{t('ramadan.encourage')}</p>
      </Section>
    </>
  );
}
