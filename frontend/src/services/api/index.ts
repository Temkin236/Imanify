import type { DateKey } from '../../lib/dates';
import type { Prayer } from '../prayerTimes';
import { apiRequest, apiStream, publicRequest, readSession, type Session } from './client';
import { API_BASE_URL } from '../../config';

export { ApiError, clearSession, readSession, saveSession, SESSION_KEY, type Session } from './client';

export interface Profile {
  email: string;
  streak: number;
  achievements: string[];
  lastActiveDate: string | null;
}

export type PrayerRecord = { date: DateKey } & Record<Prayer, boolean>;

export interface Bookmark {
  surah: number;
  ayah: number;
  note: string | null;
  createdAt: string;
}

export interface Reference {
  source?: string;
  surah?: number;
  surahName?: string;
  ayah?: number;
  arabic?: string;
  english: string;
  narrator?: string;
  grade?: string;
  url?: string;
}

export interface ChatAnswer {
  provider: string;
  /** The first choice of provider failed, so another one answered. */
  fallback: boolean;
  /** The provider stopped at its length limit. */
  cutShort: boolean;
  sources: { quran: Reference[]; hadith: Reference[] };
  unverifiedCitations: string[];
}

/** The part of the device's state that follows the account to other devices. */
export interface AccountState {
  quranProgress: { surah: number; ayah: number; at: string } | null;
  settings: Record<string, unknown> | null;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updatedAt: string;
}

type Credentials = { email: string; password: string };
const clean = (c: Credentials) => ({ email: c.email.trim().toLowerCase(), password: c.password });

export const api = {
  login: (credentials: Credentials) => publicRequest<Session>('/auth/login', clean(credentials)),
  register: (credentials: Credentials) =>
    publicRequest<Session | { requiresEmailConfirmation: true }>('/auth/register', clean(credentials)),
  /** The server gives the same answer whether or not the address has an account. */
  forgotPassword: (email: string) => publicRequest<unknown>('/auth/forgot-password', { email: email.trim().toLowerCase() }),
  resetPassword: (link: { accessToken: string; refreshToken: string }, password: string) =>
    publicRequest<Session>('/auth/reset-password', { ...link, password }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<Session>('/auth/change-password', 'POST', { currentPassword, newPassword }),
  logoutEverywhere: () => apiRequest<unknown>('/auth/logout', 'POST', { everywhere: true }),
  deleteAccount: (password: string) => apiRequest<unknown>('/auth/account', 'DELETE', { password }),
  /** Best effort. The device is signed out whether or not the server can be reached. */
  logout: async () => {
    const token = readSession()?.token;
    if (!token) return;
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, keepalive: true
    }).catch(() => undefined);
  },

  profile: () => apiRequest<Profile>('/user/profile'),
  recordActivity: () => apiRequest<{ streak: number; achievements: string[] }>('/user/activity', 'POST'),

  state: () => apiRequest<AccountState>('/user/state'),
  saveState: (change: Partial<AccountState>) => apiRequest<unknown>('/user/state', 'PUT', change),
  exportData: () => apiRequest<Record<string, unknown>>('/user/export'),

  prayers: (from: DateKey, to: DateKey) => apiRequest<PrayerRecord[]>(`/user/prayers?from=${from}&to=${to}`),
  savePrayers: ({ date, ...flags }: PrayerRecord) => apiRequest<PrayerRecord>(`/user/prayers/${date}`, 'PUT', flags),

  bookmarks: () => apiRequest<Bookmark[]>('/user/bookmarks'),
  saveBookmark: (surah: number, ayah: number, note: string | null) =>
    apiRequest<Bookmark>(`/user/bookmarks/${surah}/${ayah}`, 'PUT', { note }),
  deleteBookmark: (surah: number, ayah: number) =>
    apiRequest<{ deleted: boolean }>(`/user/bookmarks/${surah}/${ayah}`, 'DELETE'),

  ask: (conversationId: string, message: string, onText: (text: string) => void, signal: AbortSignal) =>
    apiStream<ChatAnswer>('/chat/stream', { conversationId, message, mode: 'islamic' }, onText, signal),
  conversations: () => apiRequest<ConversationSummary[]>('/chat/conversations'),
  messages: (id: string) =>
    apiRequest<{ messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string; createdAt: string }> }>(
      `/chat/conversation/${encodeURIComponent(id)}`),
  deleteConversation: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/chat/conversation/${encodeURIComponent(id)}`, 'DELETE')
};
