import { Response, NextFunction } from 'express';
import { CustomRequest, ApiResponse } from '../types.js';
import { getSupabaseClient } from '../services/supabaseClient.js';
import {
  verifyToken as verifyLegacyToken,
  isTokenRevoked
} from '../controllers/authController.js';

export async function requireAuth(
  req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing or invalid authorization header',
      timestamp: new Date().toISOString()
    } as ApiResponse<never>);
    return;
  }

  const token = authHeader.substring(7).trim();

  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Empty token provided',
      timestamp: new Date().toISOString()
    } as ApiResponse<never>);
    return;
  }

  // Reject revoked sessions immediately
  if (isTokenRevoked(token)) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Session has been logged out',
      timestamp: new Date().toISOString()
    } as ApiResponse<never>);
    return;
  }

  try {
    const supabase = getSupabaseClient();

    if (supabase) {
      const { data, error } = await supabase.auth.getUser(token);

      if (!error && data?.user) {
        req.user = {
          id: data.user.id,
          email: data.user.email || ''
        };
        req.userId = data.user.id;
        return next();
      }
    }

    // Check legacy / dev token fallback ONLY in development / test environments
    if (process.env.NODE_ENV !== 'production') {
      const legacyEmail = verifyLegacyToken(token);
      if (legacyEmail) {
        req.user = {
          id: legacyEmail,
          email: legacyEmail
        };
        req.userId = legacyEmail;
        return next();
      }
    }

    res.status(401).json({
      success: false,
      error: 'Unauthorized: Invalid or expired authentication token',
      timestamp: new Date().toISOString()
    } as ApiResponse<never>);
  } catch (error) {
    console.error('[AuthMiddleware] Verification error:', error);
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Token verification failed',
      timestamp: new Date().toISOString()
    } as ApiResponse<never>);
  }
}
