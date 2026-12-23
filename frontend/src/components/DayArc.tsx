import { useI18n } from '../i18n';
import { toSeconds } from '../lib/dates';
import type { DayTimes, TimeName } from '../services/prayerTimes';

const WIDTH = 600;
const HEIGHT = 190;
const BASE = 150;
const RISE = 120;
const POINTS: TimeName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/**
 * The day from Fajr to Isha, drawn to scale: each mark sits where its time falls,
 * and the light moves along the arc with the clock.
 */
export function DayArc({ times, secondsNow }: { times: DayTimes; secondsNow: number }) {
  const { t } = useI18n();
  const start = toSeconds(times.fajr);
  const rawEnd = toSeconds(times.isha);
  const end = rawEnd < start ? rawEnd + 86_400 : rawEnd;
  const at = (seconds: number) => {
    const share = Math.min(1, Math.max(0, (seconds - start) / (end - start)));
    return { x: 24 + share * (WIDTH - 48), y: BASE - Math.sin(share * Math.PI) * RISE };
  };
  const path = Array.from({ length: 41 }, (_, i) => at(start + ((end - start) * i) / 40))
    .map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const now = at(secondsNow);
  const night = secondsNow < start || secondsNow > end;
  const share = night ? (secondsNow > end ? 1 : 0) : (secondsNow - start) / (end - start);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" role="img" aria-label={t('home.arcLabel')} direction="ltr">
      <path d={path} fill="none" stroke="var(--ink)" strokeOpacity="0.3" strokeWidth="3" />
      <path d={path} fill="none" stroke="var(--aurora)" strokeWidth="3" pathLength="1" strokeDasharray={`${share} 1`} />
      {POINTS.map((name) => {
        const seconds = toSeconds(times[name]);
        const { x, y } = at(seconds < start ? seconds + 86_400 : seconds);
        const passed = secondsNow >= seconds;
        return (
          <g key={name}>
            <circle cx={x} cy={y} r={name === 'sunrise' ? 4 : 6} fill={passed ? 'var(--aurora)' : 'var(--bg)'} stroke="var(--aurora)" strokeWidth="2" />
            {(name === 'dhuhr' || name === 'asr') && (
              <text x={x} y={y + 28} textAnchor="middle" fill="var(--ink)" fontSize="17" fontWeight="600">{t(`prayer.${name}`)}</text>
            )}
            {name === 'fajr' && <text x={x - 14} y={y + 30} fill="var(--ink)" fontSize="17" fontWeight="600">{t('prayer.fajr')}</text>}
            {name === 'maghrib' && <text x={x - 14} y={y + 12} textAnchor="end" fill="var(--ink)" fontSize="17" fontWeight="600">{t('prayer.maghrib')}</text>}
            {name === 'isha' && <text x={x + 14} y={y + 30} textAnchor="end" fill="var(--ink)" fontSize="17" fontWeight="600">{t('prayer.isha')}</text>}
          </g>
        );
      })}
      {!night && <>
        <circle cx={now.x} cy={now.y} r="20" fill="var(--gold)" opacity="0.25" />
        <circle cx={now.x} cy={now.y} r="10" fill="var(--gold)" />
      </>}
    </svg>
  );
}
