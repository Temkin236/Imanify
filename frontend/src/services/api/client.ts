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
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export const SESSION_KEY = 'session';
const REFRESH_EARLY_SECONDS = 60;

export const readSession = () => readJSON<Session | null>(SESSION_KEY, null);
export const saveSession = (session: Session) => writeJSON(SESSION_KEY, session);
export const clearSession = () => removeKey(SESSION_KEY);

async function send<T>(path: string, init: RequestInit, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
    });
  } catch {
    throw new ApiError('offline', 0);
  }
  const payload = (await response.json().catch(() => null)) as { success?: boolean; data?: T; error?: string } | null;
  if (!response.ok || !payload?.success) {
    throw new ApiError(payload?.error ?? `Request failed (${response.status})`, response.status);
  }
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

/** A request as the signed-in person. Refreshes the session when it is needed. */
export async function apiRequest<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  let session = readSession();
  if (!session) throw new ApiError('Please sign in again.', 401);
  if (isExpiring(session) && session.refreshToken) session = await refresh(session);

  const init = { method, body: body === undefined ? undefined : JSON.stringify(body) };
  try {
    return await send<T>(path, init, session.token);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
    if (!session.refreshToken) {
      clearSession();
      throw error;
    }
    session = await refresh(session);
    return send<T>(path, init, session.token);
  }
}
