import { useCallback, useEffect, useRef, useState } from 'react';
import type { Ayah } from '../../services/quran';

export type Repeat = 'off' | 'ayah' | 'surah';

/** Plays a surah one verse file at a time. The highlighted verse is the file that is playing. */
export function useAyahAudio(ayahs: Ayah[], onFail: () => void) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [state, setState] = useState<'stopped' | 'loading' | 'playing' | 'paused'>('stopped');
  const [repeat, setRepeat] = useState<Repeat>('off');
  const latest = useRef({ ayahs, repeat, current, onFail });
  latest.current = { ayahs, repeat, current, onFail };

  const play = useCallback((number: number) => {
    const ayah = latest.current.ayahs[number - 1];
    const player = audio.current;
    if (!ayah || !player) return;
    setCurrent(number);
    setState('loading');
    player.src = ayah.audioUrl;
    player.play().catch((error: DOMException) => {
      // AbortError only means that another verse was chosen before this one started.
      if (error.name === 'AbortError') return;
      setState('paused');
      latest.current.onFail();
    });
  }, []);

  useEffect(() => {
    const player = new Audio();
    audio.current = player;
    player.addEventListener('playing', () => setState('playing'));
    player.addEventListener('waiting', () => setState('loading'));
    player.addEventListener('ended', () => {
      const { ayahs: all, repeat: mode, current: now } = latest.current;
      if (now === null) return;
      if (mode === 'ayah') play(now);
      else if (now < all.length) play(now + 1);
      else if (mode === 'surah') play(1);
      else setState('stopped');
    });
    return () => {
      player.pause();
      player.removeAttribute('src');
      audio.current = null;
    };
  }, [play]);

  const toggle = useCallback(() => {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      setState('paused');
    } else if (latest.current.current !== null && player.src && !player.ended) {
      player.play().catch(() => latest.current.onFail());
    } else {
      play(latest.current.current ?? 1);
    }
  }, [play]);

  const stop = useCallback(() => {
    audio.current?.pause();
    setState('stopped');
    setCurrent(null);
  }, []);

  return { current, state, repeat, setRepeat, play, toggle, stop };
}
