import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

const SPEECH_LANGUAGE: Record<Language, string> = { en: 'en-US', am: 'am-ET', ar: 'ar-SA' };

const recognizer = () =>
  (window as { SpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition ??
  (window as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;

/** Voice typing through the browser. Where the browser has none, `supported` is false and no button appears. */
export function useDictation(language: Language, onText: (text: string) => void, onFail: () => void) {
  const [listening, setListening] = useState(false);
  const active = useRef<SpeechRecognition | null>(null);

  const toggle = useCallback(() => {
    if (active.current) return active.current.stop();
    const Recognizer = recognizer();
    if (!Recognizer) return;
    const session = new Recognizer();
    session.lang = SPEECH_LANGUAGE[language];
    session.interimResults = false;
    session.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript;
      if (text) onText(text);
    };
    session.onerror = onFail;
    session.onend = () => {
      active.current = null;
      setListening(false);
    };
    active.current = session;
    setListening(true);
    session.start();
  }, [language, onText, onFail]);

  useEffect(() => () => active.current?.stop(), []);
  return { supported: recognizer() !== undefined, listening, toggle };
}
