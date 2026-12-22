import { Compass, Navigation } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useCompass } from '../hooks/useCompass';
import { useI18n } from '../i18n';
import { qiblaFrom, turnTo } from '../services/qibla';
import { Button, Notice } from './ui';

const ALIGNED_DEGREES = 5;

export function QiblaCompass() {
  const { t } = useI18n();
  const { prefs: { place } } = usePreferences();
  const { state, heading, accuracy, start } = useCompass();
  const qibla = qiblaFrom(place.latitude, place.longitude);
  const live = state === 'live' && heading !== null;
  const turn = live ? turnTo(heading, qibla.bearing) : null;
  const aligned = turn !== null && Math.abs(turn) <= ALIGNED_DEGREES;
  const dial = live ? -heading : 0;

  return (
    <div className="space-y-4">
      <div className="mx-auto aspect-square w-full max-w-80" dir="ltr">
        <svg viewBox="0 0 320 320" role="img" aria-label={t('qibla.dialLabel', { degrees: Math.round(qibla.bearing), point: qibla.compassPoint })}>
          <circle cx="160" cy="160" r="148" fill="var(--bg)" stroke={aligned ? 'var(--success)' : 'var(--line)'} strokeWidth="4" />
          <g transform={`rotate(${dial} 160 160)`}>
            {Array.from({ length: 72 }, (_, i) => (
              <line key={i} x1="160" x2="160" y1="18" y2={i % 18 === 0 ? 36 : i % 6 === 0 ? 30 : 24} stroke="var(--muted)" strokeWidth={i % 18 === 0 ? 3 : 1.5} transform={`rotate(${i * 5} 160 160)`} />
            ))}
            {(['N', 'E', 'S', 'W'] as const).map((point, i) => (
              <text key={point} x="160" y="58" textAnchor="middle" fontSize="18" fontWeight="700" fill={point === 'N' ? 'var(--danger)' : 'var(--muted)'} transform={`rotate(${i * 90} 160 160)`}>{point}</text>
            ))}
            <g transform={`rotate(${qibla.bearing} 160 160)`}>
              <path d="M160 74 180 160H140Z" fill="var(--aurora)" />
              <path d="M140 160H180L160 214Z" fill="var(--line)" />
              <rect x="146" y="62" width="28" height="28" rx="4" fill="var(--gold)" />
              <path d="M146 71H174" stroke="var(--bg)" strokeWidth="3" />
            </g>
          </g>
          <circle cx="160" cy="160" r="8" fill="var(--ink)" />
        </svg>
      </div>

      <p className="text-center text-lg font-bold" aria-live="polite">
        {aligned ? t('qibla.aligned') : turn !== null
          ? t(turn > 0 ? 'qibla.turnRight' : 'qibla.turnLeft', { degrees: Math.round(Math.abs(turn) / 5) * 5 })
          : t('qibla.fromNorth', { degrees: Math.round(qibla.bearing), point: qibla.compassPoint })}
      </p>
      <p className="text-center text-sm text-muted">{t('qibla.distance', { km: Math.round(qibla.distanceKm).toLocaleString('en') })}</p>

      {(state === 'off' || state === 'denied') && <Button onClick={() => void start()} className="w-full"><Compass size={18} aria-hidden />{t('qibla.start')}</Button>}
      {state === 'waiting' && <Notice>{t('qibla.waiting')}</Notice>}
      {state === 'denied' && <Notice kind="warning">{t('qibla.denied')}</Notice>}
      {state === 'unsupported' && <Notice kind="warning">{t('qibla.unsupported')}</Notice>}
      {live && accuracy !== null && accuracy >= 0 && <Notice kind={accuracy > 20 ? 'warning' : 'info'}>{t('qibla.accuracy', { degrees: Math.round(accuracy) })}</Notice>}
      <details className="rounded-xl border border-line px-3">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><Navigation size={16} aria-hidden />{t('qibla.tips')}</summary>
        <ul className="list-disc space-y-1 ps-5 pb-3 text-sm text-muted">
          <li>{t('qibla.tip1')}</li><li>{t('qibla.tip2')}</li><li>{t('qibla.tip3')}</li>
        </ul>
      </details>
    </div>
  );
}
