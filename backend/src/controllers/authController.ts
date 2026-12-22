import type { Session } from '@supabase/supabase-js';
import { NextFunction, Response } from 'express';
import { readBearerToken } from '../middleware/auth.js';
import { createUser, getUser, userExists, verifyPassword } from '../services/database.js';
import { createLocalSession, revokeToken } from '../services/sessionTokens.js';
import { createAuthClient } from '../services/supabaseClient.js';
import { CustomRequest } from '../types.js';
import { AppError } from '../utils/errors.js';

const MIN_PASSWORD_LENGTH = 8;

function readCredentials(req: CustomRequest): { email: string; password: string } {
  const { email, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new AppError('Email and password are required', 400);
  }
  return { email: email.trim().toLowerCase(), password };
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
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`, 400);
    }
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

export async function logoutUser(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = readBearerToken(req);
    if (token) {
      revokeToken(token);
      // Ends this session at Supabase too, which also invalidates its refresh token.
      const { error } = (await createAuthClient()?.auth.admin.signOut(token, 'local')) ?? {};
      if (error) console.warn('[Auth] Remote sign-out failed:', error.message);
    }
    send(res, 200, { message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
}
