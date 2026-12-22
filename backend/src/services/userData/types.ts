export const PRAYER_NAMES = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerName = (typeof PRAYER_NAMES)[number];

export interface Profile {
  email: string;
  streak: number;
  achievements: string[];
  lastActiveDate: string | null;
}

export type PrayerFlags = Record<PrayerName, boolean>;
export interface PrayerDay extends PrayerFlags {
  /** Calendar day in the user's own time zone, YYYY-MM-DD. */
  date: string;
}

export interface Bookmark {
  surah: number;
  ayah: number;
  note: string | null;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  mode: string;
  updatedAt: string;
}

export interface StoredMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  provider?: string | null;
  createdAt: string;
}

/** Every method is already scoped to one authenticated user. */
export interface UserDataStore {
  getProfile(): Promise<Profile>;
  saveActivity(update: { streak: number; achievements: string[]; lastActiveDate: string }): Promise<void>;
  listPrayers(from: string, to: string): Promise<PrayerDay[]>;
  savePrayers(day: PrayerDay): Promise<PrayerDay>;
  listBookmarks(): Promise<Bookmark[]>;
  saveBookmark(surah: number, ayah: number, note: string | null): Promise<Bookmark>;
  deleteBookmark(surah: number, ayah: number): Promise<void>;
  listConversations(): Promise<Conversation[]>;
  /** Creates the conversation, or throws when the id belongs to someone else. */
  ensureConversation(id: string, mode: string, title: string): Promise<void>;
  listMessages(conversationId: string): Promise<StoredMessage[]>;
  appendMessages(conversationId: string, messages: Array<Omit<StoredMessage, 'createdAt'>>): Promise<void>;
  deleteConversation(id: string): Promise<boolean>;
}
