import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { DEFAULT_PLACE } from '../data/cities';
import { useStored } from '../lib/storage';
import type { MethodId, School } from '../services/prayerTimes';
import type { Language, Place } from '../types';

export type Translation = 'en' | 'am' | 'both' | 'none';

export interface Preferences {
  language: Language;
  translation: Translation;
  place: Place;
  method: MethodId;
  school: School;
  hour12: boolean;
  hijriAdjust: number;
  reminders: boolean;
  ramadanTools: boolean;
  textScale: number;
  quranScale: number;
  reduceMotion: boolean;
}

const DEFAULTS: Preferences = {
  language: 'en', translation: 'en', place: DEFAULT_PLACE, method: 3, school: 'standard', hour12: false,
  hijriAdjust: 0, reminders: false, ramadanTools: true, textScale: 1, quranScale: 1, reduceMotion: false
};

export type Theme = 'dark' | 'light';
const THEME_KEY = 'theme';
const THEME_COLOR: Record<Theme, string> = { dark: '#071B24', light: '#EEF5F6' };

interface PreferencesValue {
  prefs: Preferences;
  update: (change: Partial<Preferences>) => void;
  theme: Theme;
  toggleTheme: () => void;
  /** Takes over the settings that came with the account. */
  applyShared: (settings: Record<string, unknown>) => void;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [saved, save] = useStored<Partial<Preferences>>('prefs', {});
  const [theme, setTheme] = useStored<Theme>(THEME_KEY, 'dark');
  const prefs = useMemo(() => ({ ...DEFAULTS, ...saved }), [saved]);

  const update = useCallback((change: Partial<Preferences>) => { save((current) => ({ ...current, ...change })); }, [save]);
  const toggleTheme = useCallback(() => { setTheme((t) => (t === 'dark' ? 'light' : 'dark')); }, [setTheme]);

  const applyShared = useCallback(({ theme: nextTheme, ...rest }: Record<string, unknown>) => {
    if (nextTheme) setTheme(nextTheme as Theme);
    update(rest as Partial<Preferences>);
  }, [setTheme, update]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = prefs.language;
    root.dir = prefs.language === 'ar' ? 'rtl' : 'ltr';
    root.style.fontSize = `${prefs.textScale * 100}%`;
    root.toggleAttribute('data-reduce-motion', prefs.reduceMotion);
  }, [prefs.language, prefs.textScale, prefs.reduceMotion]);

  const value = useMemo(() => ({ prefs, update, theme, toggleTheme, applyShared }), [prefs, update, theme, toggleTheme, applyShared]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error('usePreferences must be used within PreferencesProvider');
  return value;
}
