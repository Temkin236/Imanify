import { useCallback, useMemo, useSyncExternalStore } from 'react';

const PREFIX = 'imanify:';
const CHANGED = 'imanify-storage';

export function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null; // Storage can be blocked, for example in strict private windows.
  }
}

function parse<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  return parse(readRaw(key), fallback);
}

export function writeJSON(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(CHANGED, { detail: PREFIX + key }));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    localStorage.removeItem(PREFIX + key);
    window.dispatchEvent(new CustomEvent(CHANGED, { detail: PREFIX + key }));
  } catch {
    /* nothing to remove */
  }
}

/** Keys (without the app prefix) that start with the given text. */
export function listKeys(startsWith: string): string[] {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX + startsWith))
      .map((key) => key.slice(PREFIX.length));
  } catch {
    return [];
  }
}

/** Personal data kept on this device lives under the account it belongs to. */
export const userKey = (userId: string, name: string) => `u:${userId}:${name}`;

function subscribe(key: string, onChange: () => void): () => void {
  const handler = (event: Event) => {
    const changed = event instanceof StorageEvent ? event.key : (event as CustomEvent<string>).detail;
    if (changed === null || changed === PREFIX + key) onChange();
  };
  window.addEventListener(CHANGED, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CHANGED, handler);
    window.removeEventListener('storage', handler);
  };
}

/** Like useState, but saved on the device and shared between components and tabs. */
export function useStored<T>(key: string, fallback: T): [T, (next: T | ((current: T) => T)) => boolean] {
  const raw = useSyncExternalStore(
    useCallback((onChange) => subscribe(key, onChange), [key]),
    () => readRaw(key)
  );
  // The fallback is left out of both lists: it only matters while nothing is stored.
  const value = useMemo(() => parse(raw, fallback), [raw]);
  const set = useCallback(
    (next: T | ((current: T) => T)) =>
      writeJSON(key, typeof next === 'function' ? (next as (current: T) => T)(readJSON(key, fallback)) : next),
    [key]
  );
  return [value, set];
}
