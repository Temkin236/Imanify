import { createClient, SupabaseClient } from '@supabase/supabase-js';

const clientOptions = {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
} as const;

function getSettings(): { url: string; anonKey?: string; serviceKey?: string } | null {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || undefined;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || undefined;
  if (!url || !(anonKey || serviceKey)) return null;
  return { url, anonKey, serviceKey };
}

export function isSupabaseConfigured(): boolean {
  return getSettings() !== null;
}

export function hasAnonKey(): boolean {
  return getSettings()?.anonKey !== undefined;
}

/**
 * A fresh client for one auth call.
 *
 * supabase-js remembers the session of whoever signed in last, so a shared
 * client would run later requests as that person. Never cache this client.
 */
export function createAuthClient(): SupabaseClient | null {
  const settings = getSettings();
  if (!settings) return null;
  return createClient(settings.url, (settings.anonKey ?? settings.serviceKey)!, clientOptions);
}

/**
 * A client that acts as the signed-in user, so PostgreSQL row level security
 * applies. When only the service-role key is configured RLS is bypassed, which
 * is why every query in SupabaseUserDataStore also filters by user id.
 */
export function createUserClient(accessToken: string): SupabaseClient | null {
  const settings = getSettings();
  if (!settings) return null;
  if (settings.anonKey) {
    return createClient(settings.url, settings.anonKey, {
      ...clientOptions,
      global: { headers: { Authorization: `Bearer ${accessToken}` } }
    });
  }
  return createClient(settings.url, settings.serviceKey!, clientOptions);
}
