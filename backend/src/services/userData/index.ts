import type { CustomRequest } from '../../types.js';
import { AppError } from '../../utils/errors.js';
import { createUserClient } from '../supabaseClient.js';
import { MemoryUserDataStore } from './memoryStore.js';
import { SupabaseUserDataStore } from './supabaseStore.js';
import type { UserDataStore } from './types.js';

/** The data store for the person who made this request. Requires requireAuth first. */
export function getUserDataStore(req: CustomRequest): UserDataStore {
  if (!req.user || !req.accessToken) throw new AppError('Unauthorized: sign in first', 401);
  const { id, email } = req.user;

  const client = createUserClient(req.accessToken);
  if (client) return new SupabaseUserDataStore(client, id, email);
  if (process.env.NODE_ENV === 'production') {
    throw new AppError('The database is not configured on this server', 503);
  }
  return new MemoryUserDataStore(id, email);
}

export * from './types.js';
