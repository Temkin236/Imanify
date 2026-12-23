import { API_BASE_URL } from '../config';

/**
 * Tells our own server that something in the app broke, so it can be fixed.
 * A report holds the error, the screen name and the app version. It never holds
 * the account, the full address, or anything a person typed. See docs/MONITORING.md.
 */
const MAX_PER_VISIT = 5;
const sent = new Set<string>();
const enabled = import.meta.env.PROD && import.meta.env.VITE_ERROR_REPORTS?.trim().toLowerCase() !== 'off';

/** Problems that are expected, or that come from a browser extension and not from us. */
function isNoise(name: string, message: string, stack: string): boolean {
  return name === 'AbortError' || name === 'ApiError' || message.startsWith('ResizeObserver loop')
    || message === 'Script error.' || /(chrome|moz|safari-web)-extension:/.test(stack);
}

/** Resolves with the id of the report, or null when none was made. Never throws. */
export async function reportError(error: unknown, on = enabled): Promise<string | null> {
  const { name = 'Error', message, stack = '' } = (typeof error === 'object' && error ? error : { message: String(error) }) as Partial<Error>;
  if (!on || typeof message !== 'string' || !message || !navigator.onLine || isNoise(name, message, stack)) return null;
  const kind = `${name}: ${message}`;
  if (sent.has(kind) || sent.size >= MAX_PER_VISIT) return null;
  sent.add(kind);
  try {
    const response = await fetch(`${API_BASE_URL}/client-errors`, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name, message: message.slice(0, 1000), stack: stack.slice(0, 4000), release: __RELEASE__,
        screen: new URLSearchParams(window.location.search).get('tab') ?? 'home'
      })
    });
    if (!response.ok) return null;
    return ((await response.json()) as { data?: { errorId?: string } }).data?.errorId ?? null;
  } catch {
    return null;
  }
}

export function reportUnhandledErrors(): void {
  window.addEventListener('error', (event) => void reportError(event.error ?? event.message));
  window.addEventListener('unhandledrejection', (event) => void reportError(event.reason));
}
