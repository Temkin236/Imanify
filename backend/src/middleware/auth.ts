import { NextFunction, Response } from 'express';
import { createAuthClient } from '../services/supabaseClient.js';
import { getLocalSession, isTokenRevoked } from '../services/sessionTokens.js';
import { CustomRequest } from '../types.js';
import { AppError } from '../utils/errors.js';

export function readBearerToken(req: CustomRequest): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

/** Sets req.user from a verified token. Identity is never read from the request body. */
export async function requireAuth(req: CustomRequest, _res: Response, next: NextFunction): Promise<void> {
  const token = readBearerToken(req);
  if (!token) return next(new AppError('Unauthorized: Missing or invalid authorization header', 401));
  if (isTokenRevoked(token)) return next(new AppError('Unauthorized: Session has been logged out', 401));

  const supabase = createAuthClient();
  let user: { id: string; email: string } | null = null;

  if (supabase) {
    try {
      const { data, error } = await supabase.auth.getUser(token);
      if (data?.user) {
        user = { id: data.user.id, email: data.user.email ?? '' };
      } else if (error && (error.status === undefined || error.status === 0 || error.status >= 500)) {
        // An outage is not a bad token. A 401 here would sign the user out.
        return next(new AppError('Authentication service temporarily unavailable', 503));
      }
    } catch {
      return next(new AppError('Authentication service temporarily unavailable', 503));
    }
  } else {
    user = getLocalSession(token);
  }

  if (!user) return next(new AppError('Unauthorized: Invalid or expired authentication token', 401));
  req.user = user;
  req.accessToken = token;
  next();
}
