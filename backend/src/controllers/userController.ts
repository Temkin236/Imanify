import { Response } from 'express';
import { CustomRequest, ApiResponse } from '../types.js';
import { getUser, updateUser } from '../services/database.js';
import { getSupabaseClient } from '../services/supabaseClient.js';

interface UserProfile {
  email: string;
  streak: number;
  achievements: string[];
  lastActiveDate: string;
}

export async function getProfile(req: CustomRequest, res: Response): Promise<void> {
  try {
    const userAuth = req.user;
    if (!userAuth || !userAuth.email) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: User authentication required'
      } as ApiResponse<never>);
      return;
    }

    const email = userAuth.email;
    const userId = userAuth.id;

    // 1. Try Supabase profiles if configured
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('email, streak, achievements, last_active_date')
          .eq('id', userId)
          .maybeSingle();

        if (error) {
          if (process.env.NODE_ENV === 'production') {
            console.error('[UserController] PostgreSQL profile fetch error:', error);
            res.status(500).json({
              success: false,
              error: 'Failed to retrieve profile from PostgreSQL'
            } as ApiResponse<never>);
            return;
          }
        }

        if (data) {
          const profile: UserProfile = {
            email: data.email || email,
            streak: Number(data.streak) || 0,
            achievements: Array.isArray(data.achievements) ? data.achievements : [],
            lastActiveDate: data.last_active_date || new Date().toISOString()
          };

          res.json({
            success: true,
            data: profile,
            timestamp: new Date().toISOString()
          } as ApiResponse<UserProfile>);
          return;
        }
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          res.status(500).json({
            success: false,
            error: 'Database connection failed'
          } as ApiResponse<never>);
          return;
        }
        console.warn('[UserController] Supabase profile fetch fallback:', err);
      }
    }

    // 2. Fallback to local database
    const localUser = getUser(email);
    const profile: UserProfile = {
      email,
      streak: localUser ? localUser.streak : 0,
      achievements: localUser ? localUser.achievements : [],
      lastActiveDate: localUser ? localUser.lastActiveDate : new Date().toISOString()
    };

    res.json({
      success: true,
      data: profile,
      timestamp: new Date().toISOString()
    } as ApiResponse<UserProfile>);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch profile'
    } as ApiResponse<never>);
  }
}

export async function postActivity(req: CustomRequest, res: Response): Promise<void> {
  try {
    const userAuth = req.user;
    if (!userAuth || !userAuth.email) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: User authentication required'
      } as ApiResponse<never>);
      return;
    }

    const email = userAuth.email;
    const userId = userAuth.id;

    const localUser = getUser(email);
    const today = new Date().toDateString();
    const lastActive = localUser ? new Date(localUser.lastActiveDate).toDateString() : '';
    const newStreak = (localUser && lastActive === today) ? localUser.streak : ((localUser ? localUser.streak : 0) + 1);
    const nowIso = new Date().toISOString();

    // 1. Update Supabase profile if configured
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({
            streak: newStreak,
            last_active_date: nowIso,
            updated_at: nowIso
          })
          .eq('id', userId);

        if (error) {
          if (process.env.NODE_ENV === 'production') {
            console.error('[UserController] Supabase profile update error:', error);
            res.status(500).json({
              success: false,
              error: 'Failed to update user profile in PostgreSQL'
            } as ApiResponse<never>);
            return;
          }
          console.warn('[UserController] Supabase profile update error:', error.message);
        }
      } catch (err) {
        if (process.env.NODE_ENV === 'production') {
          res.status(500).json({
            success: false,
            error: 'Database connection failed'
          } as ApiResponse<never>);
          return;
        }
        console.warn('[UserController] Supabase profile update exception:', err);
      }
    }

    // 2. Update local database cache
    updateUser(email, {
      streak: newStreak,
      lastActiveDate: nowIso
    });

    res.json({
      success: true,
      data: { updated: true, streak: newStreak },
      timestamp: new Date().toISOString()
    } as ApiResponse<{ updated: boolean; streak: number }>);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to post activity'
    } as ApiResponse<never>);
  }
}
