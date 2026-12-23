import { API_BASE_URL } from '../../config';
import { readJSON, removeKey, writeJSON } from '../../lib/storage';

export interface Session {
  token: string;
  refreshToken: string | null;
  /** Unix seconds, or null when the server gives no expiry. */
  expiresAt: number | null;
  user: { id: string; email: string };
}

/** `status` is 0 when the server could not be reached at all. */
export class ApiError extends Error {
  readonly name = 'ApiError';

  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

export const SESSION_KEY = 'session';
const REFRESH_EARLY_SECONDS = 60;

export const readSession = () => readJSON<Session | null>(SESSION_KEY, null);
export const saveSession = (session: Session) => writeJSON(SESSION_KEY, session);
export const clearSession = () => removeKey(SESSION_KEY);

async function call(path: string, init: RequestInit, token?: string): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ApiError('offline', 0);
  }
  if (response.ok) return response;
  const payload = (await response.json().catch(() => null)) as { error?: string; code?: string } | null;
  throw new ApiError(payload?.error ?? `Request failed (${response.status})`, response.status, payload?.code);
}

async function send<T>(path: string, init: RequestInit, token?: string): Promise<T> {
  const response = await call(path, init, token);
  const payload = (await response.json().catch(() => null)) as { success?: boolean; data?: T; error?: string } | null;
  if (!payload?.success) throw new ApiError(payload?.error ?? 'Unreadable answer', response.status);
  return payload.data as T;
}

export const publicRequest = <T>(path: string, body: unknown) =>
  send<T>(path, { method: 'POST', body: JSON.stringify(body) });

let refreshing: Promise<Session> | null = null;

/** Only an answer of 401 from the server ends the session. Being offline does not. */
function refresh(session: Session): Promise<Session> {
  refreshing ??= publicRequest<Session>('/auth/refresh', { refreshToken: session.refreshToken })
    .then((next) => {
      saveSession(next);
      return next;
    })
    .catch((error) => {
      // Another tab may have refreshed first, which uses up this refresh token.
      const latest = readSession();
      if (latest && latest.token !== session.token) return latest;
      if (error instanceof ApiError && error.status === 401) clearSession();
      throw error;
    })
    .finally(() => { refreshing = null; });
  return refreshing;
}

const isExpiring = (session: Session) =>
  session.expiresAt !== null && session.expiresAt - REFRESH_EARLY_SECONDS < Date.now() / 1000;

/** Runs a request as the signed-in person. Refreshes the session when it is needed. */
async function asPerson<T>(request: (token: string) => Promise<T>): Promise<T> {
  let session = readSession();
  if (!session) throw new ApiError('Please sign in again.', 401);
  if (isExpiring(session) && session.refreshToken) session = await refresh(session);

  try {
    return await request(session.token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    if (!session.refreshToken) {
      clearSession();
      throw error;
    }
    session = await refresh(session);
    return request(session.token);
  }
}

export function apiRequest<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const init = { method, body: body === undefined ? undefined : JSON.stringify(body) };
  return asPerson((token) => send<T>(path, init, token));
}

/** Splits a server-sent event stream into its events. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<{ event: string; data: any }> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split('\n\n');
      buffer = blocks.pop()!;
      for (const block of blocks) {
        const field = (name: string) => block.split('\n').find((line) => line.startsWith(`${name}: `))?.slice(name.length + 2);
        const data = field('data');
        if (data) yield { event: field('event') ?? 'message', data: JSON.parse(data) };
      }
    }
  } finally {
    reader.cancel().catch(() => undefined);
  }
}

/**
 * Sends a question and reports the answer as it is written. Resolves with the
 * details in the last event. An answer that breaks off is an error, never a result.
 */
export async function apiStream<T>(path: string, body: unknown, onText: (text: string) => void, signal: AbortSignal): Promise<T> {
  const response = await asPerson((token) => call(path, { method: 'POST', body: JSON.stringify(body), signal }, token));
  if (!response.body) throw new ApiError('Unreadable answer', response.status);
  try {
    for await (const { event, data } of readEvents(response.body)) {
      if (event === 'text') onText(data.text);
      else if (event === 'done') return data as T;
      else if (event === 'error') throw new ApiError(data.message, 502);
    }
  } catch (error) {
    if (signal.aborted || error instanceof ApiError) throw error;
  }
  throw new ApiError('The answer was interrupted.', 502);
}
