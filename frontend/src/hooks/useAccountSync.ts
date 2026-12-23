import { useEffect, useState } from 'react';
import { usePreferences, type Preferences, type Theme } from '../context/PreferencesContext';
import type { LastRead } from '../context/WorshipContext';
import { readJSON, userKey, writeJSON } from '../lib/storage';
import { api } from '../services/api';

/** The place and the reminders are left out: they belong to one device. */
const SHARED = ['language', 'translation', 'method', 'school', 'hour12', 'ramadanTools', 'reduceMotion', 'hijriAdjust', 'textScale', 'quranScale'] as const;
const SAVE_AFTER_MS = 1500;

export function sharedSettings(prefs: Preferences, theme: Theme): Record<string, unknown> {
  return { ...Object.fromEntries(SHARED.map((name) => [name, prefs[name]])), theme };
}

const same = (a: Record<string, unknown>, b: Record<string, unknown>) =>
  Object.keys({ ...a, ...b }).every((key) => a[key] === b[key]);

/** Which side wins when the app opens: changes made here that the account has not received, or the account. */
export function settingsToApply(account: Record<string, unknown> | null, here: Record<string, unknown>, lastSaved: Record<string, unknown> | null) {
  if (!account || Object.keys(account).length === 0) return null;
  if (lastSaved && !same(lastSaved, here)) return null;
  return same(account, here) ? null : account;
}

/**
 * Keeps the reading place and the settings the same on every device of an
 * account. Works from the device alone while the server cannot be reached.
 */
export function useAccountSync(userId: string, lastRead: LastRead | null, setLastRead: (place: LastRead) => void) {
  const { prefs, theme, applyShared } = usePreferences();
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(0);
  const savedKey = userKey(userId, 'synced');
  const settings = JSON.stringify(sharedSettings(prefs, theme));

  useEffect(() => {
    const again = () => setOnline((n) => n + 1);
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, []);

  useEffect(() => {
    let active = true;
    api.state().then((state) => {
      if (!active) return;
      const place = state.quranProgress;
      const here = readJSON<LastRead | null>(userKey(userId, 'lastRead'), null);
      if (place && (!here || place.at > here.at)) setLastRead(place);
      const change = settingsToApply(state.settings, JSON.parse(settings), readJSON(savedKey, null));
      if (change) {
        writeJSON(savedKey, change);
        applyShared(change);
      } else if (state.settings) writeJSON(savedKey, state.settings);
      setReady(true);
    }).catch(() => undefined);
    return () => { active = false; };
    // The settings are only compared when the app opens or comes back online.
  }, [userId, online]);

  useEffect(() => {
    if (!ready) return;
    const next = JSON.parse(settings);
    if (same(next, readJSON(savedKey, {}))) return;
    const timer = setTimeout(() => {
      api.saveState({ settings: next }).then(() => writeJSON(savedKey, next)).catch(() => undefined);
    }, SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [ready, settings, savedKey]);

  const { surah, ayah, at } = lastRead ?? {};
  useEffect(() => {
    if (!ready || !surah || !ayah || !at) return;
    const timer = setTimeout(() => {
      api.saveState({ quranProgress: { surah, ayah, at } }).catch(() => undefined);
    }, SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [ready, surah, ayah, at]);
}
