import { useCallback } from 'react';
import { useFeedback } from '../components/ui';
import { usePreferences } from '../context/PreferencesContext';
import { useI18n } from '../i18n';
import { remindersSupported, showNotification } from './useReminders';

/** Turns prayer reminders on only once the browser has really given permission. */
export function useReminderToggle() {
  const { prefs, update } = usePreferences();
  const { toast } = useFeedback();
  const { t } = useI18n();
  const supported = remindersSupported();
  const on = supported && prefs.reminders && Notification.permission === 'granted';

  const toggle = useCallback(async () => {
    if (on) {
      update({ reminders: false });
      toast(t('reminder.off'), 'info');
      return;
    }
    if ((await Notification.requestPermission()) !== 'granted') {
      toast(t('reminder.blocked'), 'error');
      return;
    }
    update({ reminders: true });
    toast(t('reminder.on'));
    await showNotification('Imanify', t('reminder.on')).catch(() => undefined);
  }, [on, update, toast, t]);

  return { supported, on, toggle };
}
