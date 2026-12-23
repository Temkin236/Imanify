import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { NextFunction, Response } from 'express';
import { readBearerToken } from '../middleware/auth.js';
import { createUser, deleteUser, getUser, setPassword, userExists, verifyPassword } from '../services/database.js';
import { createLocalSession, revokeAllLocalSessions, revokeToken } from '../services/sessionTokens.js';
import { createAuthClient, hasAnonKey } from '../services/supabaseClient.js';
import { forgetUser } from '../services/userData/memoryStore.js';
import { CustomRequest } from '../types.js';
import { AppError } from '../utils/errors.js';
import { reportError } from '../utils/reportError.js';

const MIN_PASSWORD_LENGTH = 8;

function readCredentials(req: CustomRequest): { email: string; password: string } {
  const { email, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError('Email and password are required', 400);
  }
  return { email: email.trim().toLowerCase(), password };
}

function assertLongEnough(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`, 400);
  }
}

function readField(req: CustomRequest, name: string): string {
  const value = (req.body ?? {})[name] as unknown;
  if (typeof value !== 'string' || !value) throw new AppError(`${name} is required`, 400);
  return value;
}

function assertLocalAuthAllowed(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new AppError('Authentication service is not configured on this server', 503);
  }
}

function sessionPayload(session: Session) {
  return {
    token: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at ?? null,
    user: { id: session.user.id, email: session.user.email ?? '' }
  };
}

function localPayload(user: { id: string; email: string }) {
  return {
    token: createLocalSession({ id: user.id, email: user.email }),
    refreshToken: null,
    expiresAt: null,
    user: { id: user.id, email: user.email }
  };
}

function send(res: Response, status: number, data: object): void {
  res.set('Cache-Control', 'no-store');
  res.status(status).json({ success: true, data, timestamp: new Date().toISOString() });
}

/** Turns a Supabase error into a safe response. Outages become 503, not 401. */
function authFailure(error: { status?: number; code?: string }, message: string, status: number): AppError {
  if (!error.status || error.status >= 500) {
    return new AppError('Authentication service temporarily unavailable', 503);
  }
  if (error.status === 429) return new AppError('Too many attempts. Please wait and try again.', 429);
  if (error.code === 'email_not_confirmed') {
    return new AppError('Please confirm your email first. Check your inbox for the link.', 403);
  }
  if (error.code === 'same_password') return new AppError('The new password must differ from the old one.', 422);
  if (error.code === 'weak_password') return new AppError('Please choose a stronger password.', 400);
  return new AppError(message, status);
}

export async function login(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = readCredentials(req);
    const supabase = createAuthClient();

    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.session) throw authFailure(error ?? { status: 401 }, 'Invalid email or password', 401);
      return send(res, 200, sessionPayload(data.session));
    }

    assertLocalAuthAllowed();
    const user = getUser(email);
    if (!user || !verifyPassword(password, user.password)) {
      throw new AppError('Invalid email or password', 401);
    }
    send(res, 200, localPayload(user));
  } catch (error) {
    next(error);
  }
}

export async function register(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = readCredentials(req);
    assertLongEnough(password);
    const supabase = createAuthClient();

    if (supabase) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error?.code === 'user_already_exists') throw new AppError('Email already registered', 409);
      if (error) throw authFailure(error, 'Registration failed. Check your email and password.', 400);
      // With email confirmation on, Supabase creates the user but no session yet.
      if (!data.session) return send(res, 201, { requiresEmailConfirmation: true });
      return send(res, 201, sessionPayload(data.session));
    }

    assertLocalAuthAllowed();
    if (userExists(email)) throw new AppError('Email already registered', 409);
    send(res, 201, localPayload(createUser(email, password)));
  } catch (error) {
    next(error);
  }
}

/** Exchanges a refresh token for a new session, so people stay signed in past one hour. */
export async function refreshSession(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken } = (req.body ?? {}) as { refreshToken?: unknown };
    if (typeof refreshToken !== 'string' || !refreshToken) throw new AppError('Refresh token is required', 400);
    const supabase = createAuthClient();
    if (!supabase) throw new AppError('Session has expired. Please sign in again.', 401);

    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data.session) {
      throw authFailure(error ?? { status: 401 }, 'Session has expired. Please sign in again.', 401);
    }
    send(res, 200, sessionPayload(data.session));
  } catch (error) {
    next(error);
  }
}

/** `{ "everywhere": true }` ends the session on every device, not only this one. */
export async function logoutUser(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const everywhere = req.body?.everywhere === true;
    const token = readBearerToken(req);
    if (token) {
      const supabase = createAuthClient();
      if (supabase) {
        // Also invalidates the refresh tokens at Supabase.
        const { error } = await supabase.auth.admin.signOut(token, everywhere ? 'global' : 'local');
        if (error) {
          console.warn('[Auth] Remote sign-out failed:', error.message);
          if (everywhere && error.status !== 401 && error.status !== 403) {
            throw new AppError('Other devices could not be signed out. Please try again.', 503);
          }
        }
      } else if (everywhere) {
        revokeAllLocalSessions(token);
      }
      revokeToken(token);
    }
    send(res, 200, { message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}

/** Emails a reset link. The answer is the same whether or not the account exists. */
export async function forgotPassword(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const email = readField(req, 'email').trim().toLowerCase();
    const supabase = createAuthClient();
    if (!supabase) throw new AppError('Password reset needs Supabase, which is not configured on this server', 503);

    // Never taken from the request: a caller must not choose where the link leads.
    const redirectTo = process.env.APP_URL || undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) {
      console.warn('[Auth] Password reset email failed:', error.code, error.status);
      if (!error.status || error.status >= 500) {
        throw new AppError('The email could not be sent. Please try again later.', 503);
      }
      // Supabase limits emails per address, so its 429 would reveal that the account exists.
    }
    send(res, 200, { message: 'If that email has an account, a reset link is on its way.' });
  } catch (error) {
    next(error);
  }
}

const RESET_WINDOW_SECONDS = 60 * 60;

/**
 * True when the session was opened by an emailed link within the last hour.
 * A session opened with a password must go through changePassword, which asks
 * for the current one. Only call this after Supabase has verified the token.
 */
export function isFreshEmailSession(token: string, now = Date.now()): boolean {
  try {
    const claims = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()) as {
      amr?: Array<{ method?: string; timestamp?: number }>;
    };
    return (claims.amr ?? []).some(({ method, timestamp }) =>
      (method === 'otp' || method === 'recovery') && now / 1000 - (timestamp ?? 0) < RESET_WINDOW_SECONDS);
  } catch {
    return false;
  }
}

/** Changes the password, ends every other session and answers with a fresh one. */
async function replacePassword(supabase: SupabaseClient, password: string): Promise<Session> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw authFailure(error, 'The password could not be changed. Please try again.', 400);
  const others = await supabase.auth.signOut({ scope: 'others' });
  if (others.error) console.warn('[Auth] Ending other sessions failed:', others.error.message);
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new AppError('Your password was changed. Please sign in again.', 401);
  return data.session;
}

/** Finishes a reset with the tokens from the emailed link. */
export async function resetPassword(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const password = readField(req, 'password');
    const access_token = readField(req, 'accessToken');
    const refresh_token = readField(req, 'refreshToken');
    assertLongEnough(password);
    const supabase = createAuthClient();
    if (!supabase) throw new AppError('Password reset needs Supabase, which is not configured on this server', 503);

    const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
    if (error || !data.session) {
      throw authFailure(error ?? { status: 401 }, 'This reset link has expired. Ask for a new one.', 401);
    }
    if (!isFreshEmailSession(data.session.access_token)) {
      throw new AppError('This reset link has expired. Ask for a new one.', 401);
    }
    send(res, 200, sessionPayload(await replacePassword(supabase, password)));
  } catch (error) {
    next(error);
  }
}

/** A client signed in with the password just typed, which proves it is the owner. */
async function confirmPassword(req: CustomRequest, password: string): Promise<SupabaseClient | null> {
  const wrong = 'Your current password is not correct';
  const { id, email } = req.user!;
  const supabase = createAuthClient();
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    // 403, not 401: the session is fine, so the app must not sign the person out.
    if (error || data.user?.id !== id) throw authFailure(error ?? { status: 403 }, wrong, 403);
    return supabase;
  }
  assertLocalAuthAllowed();
  const user = getUser(email);
  if (!user || !verifyPassword(password, user.password)) throw new AppError(wrong, 403);
  return null;
}

export async function changePassword(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const current = readField(req, 'currentPassword');
    const password = readField(req, 'newPassword');
    assertLongEnough(password);
    if (current === password) throw new AppError('The new password must differ from the old one.', 422);

    const supabase = await confirmPassword(req, current);
    if (supabase) return send(res, 200, sessionPayload(await replacePassword(supabase, password)));

    setPassword(req.user!.email, password);
    revokeAllLocalSessions(req.accessToken!);
    send(res, 200, localPayload(req.user!));
  } catch (error) {
    next(error);
  }
}

/** Permanently deletes the signed-in account and every record that belongs to it. */
export async function deleteAccount(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const supabase = await confirmPassword(req, readField(req, 'password'));
    if (supabase) {
      const { error } = hasAnonKey()
        ? await supabase.rpc('delete_own_account')
        : await createAuthClient()!.auth.admin.deleteUser(req.user!.id);
      if (error) {
        reportError('account deletion', error);
        throw new AppError('Your account could not be deleted right now. Nothing was removed.', 503);
      }
    } else {
      deleteUser(req.user!.email);
      forgetUser(req.user!.id);
      revokeAllLocalSessions(req.accessToken!);
    }
    revokeToken(req.accessToken!);
    send(res, 200, { deleted: true });
  } catch (error) {
    next(error);
  }
}
