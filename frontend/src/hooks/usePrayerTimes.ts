import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { addDays, wallClock, type DateKey } from '../lib/dates';
import { cachedMonth, calculateMonth, fetchMonth, type DayTimes, type MonthTimes } from '../services/prayerTimes';

export interface PrayerSchedule {
  status: 'loading' | 'ready' | 'error';
  source: MonthTimes['source'];
  timeZone: string;
  /** Today where the chosen place is, which may differ from the device's date. */
  todayKey: DateKey;
  today: DayTimes | null;
  tomorrow: DayTimes | null;
  retry: () => void;
}

/**
 * Prayer times for the chosen place. Saved months appear at once. Otherwise the
 * service is asked, and if it cannot be reached the times are calculated here
 * and labelled that way.
 */
export function usePrayerTimes(): PrayerSchedule {
  const { prefs: { place, method, school } } = usePreferences();
  const [todayKey, setTodayKey] = useState(() => wallClock(new Date(), place.timeZone).key);
  const [months, setMonths] = useState<Record<string, MonthTimes>>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const check = () => setTodayKey(wallClock(new Date(), place.timeZone).key);
    check();
    const id = window.setInterval(check, 30_000);
    return () => window.clearInterval(id);
  }, [place.timeZone]);

  const tomorrowKey = addDays(todayKey, 1);
  const thisMonth = todayKey.slice(0, 7);
  const tomorrowMonth = tomorrowKey.slice(0, 7);

  useEffect(() => {
    let active = true;
    setFailed(false);
    setMonths({});
    for (const month of new Set([thisMonth, tomorrowMonth])) {
      const put = (value: MonthTimes) => { if (active) setMonths((all) => ({ ...all, [month]: value })); };
      const saved = cachedMonth(place, month, method, school);
      if (saved) {
        put(saved);
        continue;
      }
      fetchMonth(place, month, method, school)
        .catch(() => calculateMonth(place, month, method, school))
        .then(put)
        .catch(() => { if (active && month === thisMonth) setFailed(true); });
    }
    return () => { active = false; };
  }, [place.latitude, place.longitude, place.timeZone, method, school, thisMonth, tomorrowMonth, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return useMemo(() => {
    const current = months[thisMonth];
    const today = current?.days[todayKey] ?? null;
    return {
      status: today ? 'ready' : failed ? 'error' : 'loading',
      source: current?.source ?? 'service',
      timeZone: current?.timeZone ?? place.timeZone,
      todayKey,
      today,
      tomorrow: months[tomorrowMonth]?.days[tomorrowKey] ?? null,
      retry
    } as PrayerSchedule;
  }, [months, failed, todayKey, tomorrowKey, thisMonth, tomorrowMonth, place.timeZone, retry]);
}
