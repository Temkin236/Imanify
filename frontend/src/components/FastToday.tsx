import { Check, MoonStar } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useNow } from '../hooks/useNow';
import { useWorshipLog } from '../hooks/useWorshipLog';
import { useI18n } from '../i18n';
import { addDays, formatCountdown, wallClock } from '../lib/dates';
import { Link } from '../lib/router';
import { hijriMonthLength, hijriMonthStart, toHijri } from '../services/hijri';
import { fastAdvice, fastClock, setFast, type FastStatus } from '../services/worshipLog';
import { Button, Progress } from './ui';

/**
 * Today's fast on the home screen. The bar follows the clock, and a fast is only
 * recorded when the person says that they completed it.
 */
export function FastToday() {
  const { t } = useI18n();
  const { prefs: { hijriAdjust } } = usePreferences();
  const { schedule } = useWorship();
  const [log, setLog] = useWorshipLog();
  const clock = wallClock(useNow(), schedule.timeZone);
  const today = schedule.todayKey;
  const isRamadan = toHijri(today, hijriAdjust).month === 9;
  const status = log.fasts[today];
  const fasting = log.fastingOn === today;
  const start = hijriMonthStart(today, hijriAdjust);
  const recorded = Array.from({ length: hijriMonthLength(start, hijriAdjust) }, (_, i) => addDays(start, i))
    .filter((day) => log.fasts[day] === 'fasted').length;
  const record = (next: FastStatus | null) => setLog((l) => setFast(l, today, next));

  if (!schedule.today || ['eid', 'tashriq'].includes(fastAdvice(today, hijriAdjust) ?? '')) return null;
  const { phase, percent, left } = fastClock(schedule.today, clock.seconds);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-sm font-semibold">
        <Link to="ramadan" className="inline-flex min-h-11 items-center gap-1.5"><MoonStar size={16} className="text-gold" aria-hidden />{t('fast.today')}</Link>
        {status ? <span className="inline-flex items-center gap-1">{status === 'fasted' && <Check size={16} className="text-success" aria-hidden />}{t(`ramadan.${status}`)}</span>
          : fasting ? phase === 'during' && <span className="tabular" dir="ltr">{percent}%</span>
            : <Button variant="secondary" onClick={() => setLog((l) => ({ ...l, fastingOn: today }))}>{t('fast.start')}</Button>}
      </div>
      {fasting && !status && <>
        <Progress value={percent} max={100} label={t('fast.today')} />
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
          <p>{phase === 'before' ? t('ramadan.untilSuhoor') : phase === 'during' ? t('ramadan.untilIftar') : t('fast.confirm')}{phase !== 'after' && <span className="tabular ms-1 font-semibold text-ink" dir="ltr">{formatCountdown(left)}</span>}</p>
          {phase === 'after' ? (
            <div className="flex gap-2 py-1"><Button onClick={() => record('fasted')}>{t('fast.completed')}</Button><Button variant="ghost" onClick={() => record(null)}>{t('fast.notCompleted')}</Button></div>
          ) : <Button variant="ghost" onClick={() => record(null)}>{t('fast.stop')}</Button>}
        </div>
      </>}
      {isRamadan && <p className="text-sm text-muted">{t('fast.count', { count: recorded })}</p>}
    </div>
  );
}
