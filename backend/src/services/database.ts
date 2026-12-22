/**
 * Local account store for development and tests only.
 *
 * Production accounts live in Supabase Auth. Every function here refuses to run
 * when NODE_ENV is "production", so private data can never land in a JSON file
 * on a server by accident.
 */
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface StoredUser {
  id: string;
  email: string;
  /** scrypt$<salt>$<hash>, never the password itself. */
  password: string;
  streak: number;
  achievements: string[];
  lastActiveDate: string;
  createdAt: string;
}

const HASH_PREFIX = 'scrypt$';
let users: Map<string, StoredUser> | null = null;

function storePath(): string {
  return process.env.DEV_USER_STORE_PATH || path.join(process.cwd(), 'data', 'users.json');
}

function assertDevelopment(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The local user store is disabled in production');
  }
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `${HASH_PREFIX}${salt}$${scryptSync(password, salt, 32).toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (!stored.startsWith(HASH_PREFIX)) return false;
  const [, salt, hash] = stored.split('$');
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, 32);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function save(): void {
  const file = storePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify([...load().values()], null, 2), { mode: 0o600 });
}

function load(): Map<string, StoredUser> {
  assertDevelopment();
  if (users) return users;
  users = new Map();
  const file = storePath();
  if (!fs.existsSync(file)) return users;

  let upgraded = false;
  for (const user of JSON.parse(fs.readFileSync(file, 'utf-8')) as StoredUser[]) {
    // Older versions of this file held plain-text passwords. Hash them on sight.
    if (!user.password.startsWith(HASH_PREFIX)) {
      user.password = hashPassword(user.password);
      upgraded = true;
    }
    users.set(user.email.trim().toLowerCase(), user);
  }
  if (upgraded) save();
  return users;
}

export function getUser(email: string): StoredUser | null {
  return load().get(email.trim().toLowerCase()) ?? null;
}

export function userExists(email: string): boolean {
  return getUser(email) !== null;
}

export function createUser(email: string, password: string): StoredUser {
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: randomUUID(),
    email: email.trim().toLowerCase(),
    password: hashPassword(password),
    streak: 0,
    achievements: [],
    lastActiveDate: now,
    createdAt: now
  };
  load().set(user.email, user);
  save();
  return user;
}

export function updateUser(
  email: string,
  updates: Partial<Pick<StoredUser, 'streak' | 'achievements' | 'lastActiveDate'>>
): StoredUser | null {
  const user = getUser(email);
  if (!user) return null;
  Object.assign(user, updates);
  save();
  return user;
}

export function setPassword(email: string, password: string): void {
  const user = getUser(email);
  if (!user) return;
  user.password = hashPassword(password);
  save();
}

export function deleteUser(email: string): void {
  if (load().delete(email.trim().toLowerCase())) save();
}
