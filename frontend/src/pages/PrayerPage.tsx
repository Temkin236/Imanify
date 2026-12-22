import { Bell, BellOff } from 'lucide-react';
import { PlaceBar } from '../components/PlaceBar';
import { PrayerList } from '../components/PrayerList';
import { PrayerMethod } from '../components/PrayerMethod';
import { QiblaCompass } from '../components/QiblaCompass';
import { Button, Choice, PageHeader, Section } from '../components/ui';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useNow } from '../hooks/useNow';
import { useReminderToggle } from '../hooks/useReminderToggle';
import { useI18n } from '../i18n';
import { addDays, formatCountdown, formatDate, formatTime, wallClock } from '../lib/dates';
import { useRouter } from '../lib/router';
import { findNextPrayer, PRAYERS } from '../services/prayerTimes';

type View = 'times' | 'qibla';

export default function PrayerPage() {
  const { t, language } = useI18n();
  const { params, navigate } = useRouter();
  const { prefs } = usePreferences();
  const { schedule, prayers } = useWorship();
  const reminders = useReminderToggle();
  const clock = wallClock(useNow(), schedule.timeZone);
  const next = schedule.today && findNextPrayer(schedule.today, schedule.tomorrow, clock.seconds);
  const view: View = params.get('view') === 'qibla' ? 'qibla' : 'times';
  const week = Array.from({ length: 7 }, (_, i) => addDays(schedule.todayKey, i - 6));

  const times = (
    <div className="space-y-4">
      {next && (
        <div className="hero flex flex-wrap items-end justify-between gap-3 p-5">
          <p><span className="block text-sm">{t(next.tomorrow ? 'prayer.nextTomorrow' : 'prayer.nextIs')}</span><span className="text-2xl font-bold">{t(`prayer.${next.name}`)}</span><span className="block font-semibold">{formatTime(next.time, language, prefs.hour12)}</span></p>
          <p className="tabular text-4xl font-bold text-aurora" role="timer" aria-label={t('prayer.countdown')} dir="ltr">{formatCountdown(next.secondsLeft)}</p>
        </div>
      )}
      <Section title={formatDate(schedule.todayKey, language, { weekday: 'long', day: 'numeric', month: 'long' })}><PlaceBar /><PrayerList secondsNow={clock.seconds} /></Section>
      <Section title={t('prayer.week')}>
        <ul className="grid grid-cols-7 gap-1">
          {week.map((day) => {
            const count = PRAYERS.filter((p) => prayers[day]?.[p]).length;
            return (
              <li key={day} className="rounded-xl bg-raised/60 py-2 text-center text-sm">
                <span className="block text-muted">{formatDate(day, language, { weekday: 'narrow' })}</span>
                <span className="tabular font-bold">{count}/5</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">{t('prayer.weekNote')}</p>
      </Section>
    </div>
  );

  return (
    <>
      <PageHeader title={t('nav.prayer')} />
      <div className="mb-3 lg:hidden">
        <Choice<View> label={t('prayer.view')} value={view} options={[{ value: 'times', label: t('home.prayerTimes') }, { value: 'qibla', label: t('qibla.title') }]}
          onChange={(v) => navigate('prayer', v === 'qibla' ? { view: v } : {}, { replace: true })} />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className={view === 'times' ? '' : 'hidden lg:block'}>{times}</div>
        <div className="space-y-4">
          <div className={view === 'qibla' ? '' : 'hidden lg:block'}><Section title={t('qibla.title')}><QiblaCompass /></Section></div>
          <Section title={t('prayer.settings')}>
            <PrayerMethod />
            {reminders.supported && (
              <div className="mt-4 border-t border-line pt-4">
                <Button variant="secondary" onClick={() => void reminders.toggle()}>
                  {reminders.on ? <BellOff size={18} aria-hidden /> : <Bell size={18} aria-hidden />}{t(reminders.on ? 'reminder.turnOff' : 'reminder.turnOn')}
                </Button>
                <p className="mt-2 text-sm text-muted">{t('reminder.limit')}</p>
              </div>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
