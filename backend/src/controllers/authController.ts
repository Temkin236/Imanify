import { Response } from 'express';
import { CustomRequest, ApiResponse } from '../types.js';
import { getUser, createUser, userExists, reloadDatabase } from '../services/database.js';
import { getSupabaseClient } from '../services/supabaseClient.js';

// In-memory token fallback for mock/test environments
const tokenToEmailMap = new Map<string, string>();
const revokedTokens = new Set<string>();

export function isTokenRevoked(token: string): boolean {
  return revokedTokens.has(token);
}

export function revokeToken(token: string): void {
  revokedTokens.add(token);
}

function generateLocalToken(email: string): string {
  const token = `token_${Buffer.from(email).toString('base64').substring(0, 8)}_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
  tokenToEmailMap.set(token, email);
  return token;
}

export async function login(req: CustomRequest, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Email and password are required'
      } as ApiResponse<never>);
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const supabase = getSupabaseClient();

    // 1. Try Supabase Auth if configured
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password: String(password)
        });

        if (!error && data?.session && data?.user) {
          console.log('[Auth] Supabase login successful for:', normalizedEmail);

          // Ensure local / database profile exists
          let user = getUser(normalizedEmail);
          if (!user) {
            user = createUser(normalizedEmail, '[managed_by_supabase]');
          }

          res.json({
            success: true,
            data: {
              token: data.session.access_token,
              user: {
                id: data.user.id,
                email: normalizedEmail,
                streak: user.streak,
                achievements: user.achievements,
                lastActiveDate: user.lastActiveDate
              }
            },
            timestamp: new Date().toISOString()
          } as ApiResponse<any>);
          return;
        }

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            res.status(401).json({
              success: false,
              error: 'Invalid email or password'
            } as ApiResponse<never>);
            return;
          }
          if (process.env.NODE_ENV === 'production') {
            res.status(401).json({
              success: false,
              error: error.message || 'Invalid email or password'
            } as ApiResponse<never>);
            return;
          }
        }
      } catch (sbErr) {
        if (process.env.NODE_ENV === 'production') {
          res.status(503).json({
            success: false,
            error: 'Authentication service temporarily unavailable'
          } as ApiResponse<never>);
          return;
        }
        console.warn('[Auth] Supabase signIn exception, falling back to local verification:', sbErr);
      }
    }

    // In production, NEVER silently fall back to local JSON or plaintext authentication
    if (process.env.NODE_ENV === 'production') {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      } as ApiResponse<never>);
      return;
    }

    // 2. Fallback verification for test / offline development
    reloadDatabase();
    const user = getUser(normalizedEmail);

    if (!user || user.password !== password) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      } as ApiResponse<never>);
      return;
    }

    const token = generateLocalToken(normalizedEmail);

    res.json({
      success: true,
      data: {
        token,
        user: {
          email: user.email,
          streak: user.streak,
          achievements: user.achievements,
          lastActiveDate: user.lastActiveDate
        }
      },
      timestamp: new Date().toISOString()
    } as ApiResponse<any>);
  } catch (error) {
    console.error('[Auth] Login error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Login failed'
    } as ApiResponse<never>);
  }
}

export async function register(req: CustomRequest, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Email and password are required'
      } as ApiResponse<never>);
      return;
    }

    if (String(password).length < 6) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters'
      } as ApiResponse<never>);
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const supabase = getSupabaseClient();

    // 1. Try Supabase Auth if configured
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password: String(password)
        });

        if (error) {
          if (error.message.toLowerCase().includes('already registered')) {
            res.status(409).json({
              success: false,
              error: 'Email already registered'
            } as ApiResponse<never>);
            return;
          }
          if (process.env.NODE_ENV === 'production') {
            res.status(400).json({
              success: false,
              error: error.message || 'Registration failed'
            } as ApiResponse<never>);
            return;
          }
          console.warn('[Auth] Supabase signUp returned error, falling back:', error.message);
        } else if (data?.user) {
          console.log('[Auth] Supabase registration successful for:', normalizedEmail);
          const newUser = createUser(normalizedEmail, '[managed_by_supabase]');
          const token = data.session?.access_token || generateLocalToken(normalizedEmail);

          res.status(201).json({
            success: true,
            data: {
              token,
              user: {
                id: data.user.id,
                email: newUser.email,
                streak: newUser.streak,
                achievements: newUser.achievements,
                lastActiveDate: newUser.lastActiveDate
              }
            },
            timestamp: new Date().toISOString()
          } as ApiResponse<any>);
          return;
        }
      } catch (sbErr) {
        if (process.env.NODE_ENV === 'production') {
          res.status(503).json({
            success: false,
            error: 'Authentication service temporarily unavailable'
          } as ApiResponse<never>);
          return;
        }
        console.warn('[Auth] Supabase signUp exception, using local store:', sbErr);
      }
    }

    // In production, NEVER silently fall back to local JSON persistence
    if (process.env.NODE_ENV === 'production') {
      res.status(500).json({
        success: false,
        error: 'Authentication service must be configured with PostgreSQL in production'
      } as ApiResponse<never>);
      return;
    }

    // 2. Fallback for test / offline development
    reloadDatabase();

    if (userExists(normalizedEmail)) {
      res.status(409).json({
        success: false,
        error: 'Email already registered'
      } as ApiResponse<never>);
      return;
    }

    const newUser = createUser(normalizedEmail, password);
    const token = generateLocalToken(normalizedEmail);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          email: newUser.email,
          streak: newUser.streak,
          achievements: newUser.achievements,
          lastActiveDate: newUser.lastActiveDate
        }
      },
      timestamp: new Date().toISOString()
    } as ApiResponse<any>);
  } catch (error) {
    console.error('[Auth] Register error:', error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Registration failed'
    } as ApiResponse<never>);
  }
}

export function verifyToken(token: string): string | null {
  return tokenToEmailMap.get(token) || null;
}

export async function logoutUser(req: CustomRequest, res: Response): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      revokeToken(token);
      tokenToEmailMap.delete(token);

      const supabase = getSupabaseClient();
      if (supabase) {
        try {
          await supabase.auth.signOut();
        } catch {
          // Ignore remote signOut errors
        }
      }
    }

    res.json({
      success: true,
      data: { message: 'Logged out successfully' },
      timestamp: new Date().toISOString()
    } as ApiResponse<{ message: string }>);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Logout failed'
    } as ApiResponse<never>);
  }
}
