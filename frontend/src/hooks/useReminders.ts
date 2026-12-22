import { useEffect } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useI18n } from '../i18n';
import { formatTime, wallClock } from '../lib/dates';
import { findNextPrayer } from '../services/prayerTimes';

export const remindersSupported = () => 'Notification' in window;

export async function showNotification(title: string, body: string): Promise<void> {
  const options = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'imanify-prayer' };
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration?.active) await registration.showNotification(title, options);
  else new Notification(title, options);
}

/**
 * Announces each prayer while Imanify is open. There is no push server, so
 * nothing can be announced once the app is closed, and the settings say so.
 */
export function useReminders(): void {
  const { prefs } = usePreferences();
  const { schedule: { today, tomorrow, timeZone } } = useWorship();
  const { t, language } = useI18n();

  useEffect(() => {
    if (!prefs.reminders || !today || !remindersSupported() || Notification.permission !== 'granted') return;
    let timer = 0;
    const plan = () => {
      const next = findNextPrayer(today, tomorrow, wallClock(new Date(), timeZone).seconds);
      if (!next) return;
      timer = window.setTimeout(() => {
        void showNotification(
          t('reminder.title', { prayer: t(`prayer.${next.name}`) }),
          t('reminder.body', { time: formatTime(next.time, language, prefs.hour12), place: prefs.place.name })
        ).catch(() => undefined);
        timer = window.setTimeout(plan, 1500);
      }, next.secondsLeft * 1000);
    };
    plan();
    return () => window.clearTimeout(timer);
  }, [prefs.reminders, prefs.hour12, prefs.place.name, today, tomorrow, timeZone, t, language]);
}
