import { createHash, randomBytes } from 'node:crypto';

/** Opaque sessions for local development, where Supabase is not configured. */
const localSessions = new Map<string, { id: string; email: string }>();

/** Hashes of signed-out tokens. Kept until the token would have expired anyway. */
const revoked = new Map<string, number>();
const REVOKED_TTL_MS = 24 * 60 * 60 * 1000;

const digest = (token: string) => createHash('sha256').update(token).digest('hex');

export function createLocalSession(user: { id: string; email: string }): string {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Local sessions are disabled in production');
  }
  const token = `dev_${randomBytes(32).toString('base64url')}`;
  localSessions.set(token, user);
  return token;
}

export function getLocalSession(token: string): { id: string; email: string } | null {
  if (process.env.NODE_ENV === 'production') return null;
  return localSessions.get(token) ?? null;
}

export function revokeToken(token: string): void {
  const now = Date.now();
  for (const [key, expires] of revoked) if (expires < now) revoked.delete(key);
  revoked.set(digest(token), now + REVOKED_TTL_MS);
  localSessions.delete(token);
}

/** Ends every local session of the person who holds this token. */
export function revokeAllLocalSessions(token: string): void {
  const owner = localSessions.get(token)?.id;
  for (const [key, user] of [...localSessions]) if (user.id === owner) revokeToken(key);
}

export function isTokenRevoked(token: string): boolean {
  return (revoked.get(digest(token)) ?? 0) > Date.now();
}
