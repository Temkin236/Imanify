import { createClient, SupabaseClient } from '@supabase/supabase-js';
import config from '../utils/config.js';

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (client) {
    return client;
  }

  const url = config.get('supabaseUrl') || process.env.SUPABASE_URL;
  const key =
    config.get('supabaseServiceRoleKey') ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    config.get('supabaseAnonKey') ||
    process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return null;
  }

  try {
    client = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
    return client;
  } catch (err) {
    console.warn('[SupabaseClient] Initialization warning:', err);
    return null;
  }
}

export const supabase = getSupabaseClient();
