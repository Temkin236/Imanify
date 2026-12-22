import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import type { Language } from '../types';
import { en } from './en';

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;

const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<Messages>> = {
  am: () => import('./am').then((m) => m.am),
  ar: () => import('./ar').then((m) => m.ar)
};
const loaded: Partial<Record<Language, Messages>> = { en };

interface I18nValue {
  language: Language;
  t: (key: MessageKey, values?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const { prefs: { language } } = usePreferences();
  const [, setReady] = useState(0);
  const messages = loaded[language];

  useEffect(() => {
    if (language === 'en' || loaded[language]) return;
    LOADERS[language]()
      .then((next) => { loaded[language] = next; })
      // Offline before this language was ever used: English is better than nothing.
      .catch(() => { loaded[language] = en; })
      .finally(() => setReady((n) => n + 1));
  }, [language]);

  const value = useMemo<I18nValue | null>(() => messages ? {
    language,
    t: (key, values) => {
      // "1 days" reads wrongly in English, so a count of one has its own text.
      const single = values?.count === 1 ? (`${key}.one` as MessageKey) : key;
      const text = messages[single] ?? messages[key] ?? en[key];
      return values ? text.replace(/\{(\w+)\}/g, (all, name) => String(values[name] ?? all)) : text;
    }
  } : null, [language, messages]);

  if (!value) return null;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used within I18nProvider');
  return value;
}
