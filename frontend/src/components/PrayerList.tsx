import { Check, Moon, Sun, Sunrise, Sunset, CloudSun, type LucideIcon } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useI18n } from '../i18n';
import { formatTime, toSeconds } from '../lib/dates';
import { findNextPrayer, type Prayer, type TimeName } from '../services/prayerTimes';
import { Loading, Notice, useFeedback } from './ui';

const ROWS: Array<{ name: TimeName; icon: LucideIcon }> = [
  { name: 'fajr', icon: Moon }, { name: 'sunrise', icon: Sunrise }, { name: 'dhuhr', icon: Sun },
  { name: 'asr', icon: CloudSun }, { name: 'maghrib', icon: Sunset }, { name: 'isha', icon: Moon }
];

/** Times are looked up or calculated. A tick means the person marked the prayer themselves. */
export function PrayerList({ secondsNow }: { secondsNow: number }) {
  const { t, language } = useI18n();
  const { prefs } = usePreferences();
  const { schedule, prayers, togglePrayer } = useWorship();
  const { toast } = useFeedback();
  if (schedule.status === 'loading') return <Loading lines={5} />;
  if (!schedule.today) return <Notice kind="error" onRetry={schedule.retry}>{t('prayer.unavailable')}</Notice>;

  const next = findNextPrayer(schedule.today, schedule.tomorrow, secondsNow);
  const record = prayers[schedule.todayKey];
  return (
    <ul className="divide-y divide-line">
      {ROWS.map(({ name, icon: Icon }) => {
        const time = schedule.today![name];
        const due = secondsNow >= toSeconds(time);
        const isNext = !next?.tomorrow && next?.name === name;
        const done = name !== 'sunrise' && Boolean(record?.[name]);
        return (
          <li key={name} className={`flex min-h-14 items-center gap-3 ${isNext ? '-mx-2 rounded-xl bg-raised/70 px-2' : ''}`}>
            <Icon size={20} className={`shrink-0 ${isNext ? 'text-aurora' : 'text-muted'}`} aria-hidden />
            <span className={`flex-1 font-semibold ${name === 'sunrise' ? 'text-muted' : ''}`}>
              {t(`prayer.${name}`)}
              {isNext && <span className="ms-2 rounded-full bg-raised px-2 py-0.5 text-xs text-aurora">{t('prayer.next')}</span>}
            </span>
            <time className="tabular font-semibold" dateTime={time}>{formatTime(time, language, prefs.hour12)}</time>
            {name === 'sunrise' ? <span className="w-11" /> : (
              <button
                type="button" role="checkbox" aria-checked={done} disabled={!due && !done}
                aria-label={t('prayer.mark', { prayer: t(`prayer.${name}`) })}
                title={due || done ? t('prayer.mark', { prayer: t(`prayer.${name}`) }) : t('prayer.notYet')}
                onClick={() => togglePrayer(schedule.todayKey, name as Prayer).catch(() => toast(t('common.notSaved'), 'error'))}
                className="flex size-11 items-center justify-center rounded-xl disabled:opacity-40"
              >
                <span className={`flex size-7 items-center justify-center rounded-full border-2 ${done ? 'border-primary bg-primary text-on-primary' : 'border-muted'}`}>
                  {done && <Check size={16} strokeWidth={3} aria-hidden />}
                </span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
