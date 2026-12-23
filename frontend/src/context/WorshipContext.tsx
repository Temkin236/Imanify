import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { addDays, type DateKey } from '../lib/dates';
import { useStored, userKey } from '../lib/storage';
import { emptyProgress, type AzkarProgress } from '../services/azkar';
import { api, type Bookmark, type PrayerRecord } from '../services/api';
import { PRAYERS, type Prayer } from '../services/prayerTimes';
import { usePrayerTimes, type PrayerSchedule } from '../hooks/usePrayerTimes';
import { useAccountSync } from '../hooks/useAccountSync';
import { useAuth } from './AuthContext';

export interface LastRead {
  surah: number;
  ayah: number;
  at: string;
}

interface WorshipValue {
  schedule: PrayerSchedule;
  /** Prayers the person marked themselves, by day. Saved to their account. */
  prayers: Record<DateKey, PrayerRecord>;
  prayersFailed: boolean;
  togglePrayer: (date: DateKey, prayer: Prayer) => Promise<void>;
  bookmarks: Bookmark[];
  bookmarksState: 'loading' | 'ready' | 'error';
  saveBookmark: (surah: number, ayah: number, note: string | null) => Promise<void>;
  removeBookmark: (surah: number, ayah: number) => Promise<void>;
  reload: () => void;
  /** The rest stays on this device. */
  azkar: AzkarProgress;
  setAzkar: (change: (current: AzkarProgress) => AzkarProgress) => void;
  lastRead: LastRead | null;
  setLastRead: (surah: number, ayah: number) => void;
}

const HISTORY_DAYS = 60;
const WorshipContext = createContext<WorshipValue | null>(null);

export function WorshipProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const schedule = usePrayerTimes();
  const [prayers, setPrayers] = useStored<Record<DateKey, PrayerRecord>>(userKey(user.id, 'prayers'), {});
  const [bookmarks, setBookmarks] = useStored<Bookmark[]>(userKey(user.id, 'bookmarks'), []);
  const [azkar, saveAzkar] = useStored<AzkarProgress>(userKey(user.id, 'azkar'), emptyProgress());
  const [lastRead, saveLastRead] = useStored<LastRead | null>(userKey(user.id, 'lastRead'), null);
  const [prayersFailed, setPrayersFailed] = useState(false);
  const [bookmarksState, setBookmarksState] = useState<WorshipValue['bookmarksState']>('loading');
  const [attempt, setAttempt] = useState(0);
  const today = schedule.todayKey;

  useEffect(() => {
    let active = true;
    setPrayersFailed(false);
    setBookmarksState('loading');
    api.prayers(addDays(today, -HISTORY_DAYS), today)
      .then((days) => { if (active) setPrayers(Object.fromEntries(days.map((d) => [d.date, d]))); })
      .catch(() => { if (active) setPrayersFailed(true); });
    api.bookmarks()
      .then((list) => { if (active) { setBookmarks(list); setBookmarksState('ready'); } })
      .catch(() => { if (active) setBookmarksState('error'); });
    return () => { active = false; };
  }, [user.id, today, attempt, setPrayers, setBookmarks]);

  // One save at a time, so quick taps cannot reach the server in the wrong order.
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const togglePrayer = useCallback(async (date: DateKey, prayer: Prayer) => {
    const flip = (all: Record<DateKey, PrayerRecord>) => {
      const base = all[date] ?? ({ date, ...Object.fromEntries(PRAYERS.map((p) => [p, false])) } as PrayerRecord);
      return { ...all, [date]: { ...base, [prayer]: !base[prayer] } };
    };
    let next!: PrayerRecord;
    setPrayers((all) => {
      const changed = flip(all);
      next = changed[date];
      return changed;
    });
    const save = saving.current.then(() => api.savePrayers(next));
    saving.current = save.catch(() => undefined);
    try {
      await save;
    } catch (error) {
      setPrayers(flip);
      throw error;
    }
  }, [setPrayers]);

  const saveBookmark = useCallback(async (surah: number, ayah: number, note: string | null) => {
    const saved = await api.saveBookmark(surah, ayah, note);
    setBookmarks((list) => [saved, ...list.filter((b) => b.surah !== surah || b.ayah !== ayah)]);
  }, [setBookmarks]);

  const removeBookmark = useCallback(async (surah: number, ayah: number) => {
    await api.deleteBookmark(surah, ayah);
    setBookmarks((list) => list.filter((b) => b.surah !== surah || b.ayah !== ayah));
  }, [setBookmarks]);

  const setAzkar = useCallback((change: (c: AzkarProgress) => AzkarProgress) => { saveAzkar(change); }, [saveAzkar]);
  const setLastRead = useCallback((surah: number, ayah: number) => {
    saveLastRead({ surah, ayah, at: new Date().toISOString() });
  }, [saveLastRead]);
  useAccountSync(user.id, lastRead, saveLastRead);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const value = useMemo(() => ({
    schedule, prayers, prayersFailed, togglePrayer, bookmarks, bookmarksState, saveBookmark, removeBookmark, reload,
    azkar, setAzkar, lastRead, setLastRead
  }), [schedule, prayers, prayersFailed, togglePrayer, bookmarks, bookmarksState, saveBookmark, removeBookmark, reload,
    azkar, setAzkar, lastRead, setLastRead]);
  return <WorshipContext.Provider value={value}>{children}</WorshipContext.Provider>;
}

export function useWorship(): WorshipValue {
  const value = useContext(WorshipContext);
  if (!value) throw new Error('useWorship must be used within WorshipProvider');
  return value;
}
