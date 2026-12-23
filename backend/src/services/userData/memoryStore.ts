import { AppError } from '../../utils/errors.js';
import { getUser, updateUser } from '../database.js';
import type {
  Bookmark, Conversation, PrayerDay, Profile, StoredMessage, UserDataStore, UserExport, UserState
} from './types.js';

interface UserRecord {
  prayers: Map<string, PrayerDay>;
  bookmarks: Map<string, Bookmark>;
  state: UserState;
}

const records = new Map<string, UserRecord>();
const conversations = new Map<string, Conversation & { userId: string; messages: StoredMessage[] }>();

/** Removes everything that belongs to a deleted account. */
export function forgetUser(userId: string): void {
  records.delete(userId);
  for (const [id, conversation] of [...conversations]) if (conversation.userId === userId) conversations.delete(id);
}

/** Development and test store. Worship data lives in memory and is lost on restart. */
export class MemoryUserDataStore implements UserDataStore {
  constructor(private readonly userId: string, private readonly email: string) {}

  private get record(): UserRecord {
    let record = records.get(this.userId);
    if (!record) {
      record = { prayers: new Map(), bookmarks: new Map(), state: { quranProgress: null, settings: null } };
      records.set(this.userId, record);
    }
    return record;
  }

  async getProfile(): Promise<Profile> {
    const user = getUser(this.email);
    return {
      email: this.email,
      streak: user?.streak ?? 0,
      achievements: user?.achievements ?? [],
      lastActiveDate: user?.lastActiveDate ?? null
    };
  }

  async saveActivity(update: { streak: number; achievements: string[]; lastActiveDate: string }): Promise<void> {
    updateUser(this.email, update);
  }

  async listPrayers(from: string, to: string): Promise<PrayerDay[]> {
    return [...this.record.prayers.values()]
      .filter((day) => day.date >= from && day.date <= to)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async savePrayers(day: PrayerDay): Promise<PrayerDay> {
    this.record.prayers.set(day.date, day);
    return day;
  }

  async listBookmarks(): Promise<Bookmark[]> {
    return [...this.record.bookmarks.values()].reverse();
  }

  async saveBookmark(surah: number, ayah: number, note: string | null): Promise<Bookmark> {
    const key = `${surah}:${ayah}`;
    const bookmark = {
      surah, ayah, note,
      createdAt: this.record.bookmarks.get(key)?.createdAt ?? new Date().toISOString()
    };
    this.record.bookmarks.set(key, bookmark);
    return bookmark;
  }

  async deleteBookmark(surah: number, ayah: number): Promise<void> {
    this.record.bookmarks.delete(`${surah}:${ayah}`);
  }

  private owned(id: string) {
    const conversation = conversations.get(id);
    return conversation?.userId === this.userId ? conversation : undefined;
  }

  async listConversations(): Promise<Conversation[]> {
    return [...conversations.values()]
      .filter((c) => c.userId === this.userId)
      .map(({ id, title, mode, updatedAt }) => ({ id, title, mode, updatedAt }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async ensureConversation(id: string, mode: string, title: string): Promise<void> {
    const existing = conversations.get(id);
    if (existing && existing.userId !== this.userId) throw new AppError('Conversation not found', 404);
    if (!existing) {
      conversations.set(id, {
        id, mode, title, userId: this.userId, updatedAt: new Date().toISOString(), messages: []
      });
    }
  }

  async listMessages(conversationId: string): Promise<StoredMessage[]> {
    return [...(this.owned(conversationId)?.messages ?? [])];
  }

  async appendMessages(conversationId: string, messages: Array<Omit<StoredMessage, 'createdAt'>>): Promise<void> {
    const conversation = this.owned(conversationId);
    if (!conversation) throw new AppError('Conversation not found', 404);
    const now = new Date().toISOString();
    conversation.messages.push(...messages.map((m) => ({ ...m, createdAt: now })));
    conversation.updatedAt = now;
  }

  async deleteConversation(id: string): Promise<boolean> {
    return this.owned(id) ? conversations.delete(id) : false;
  }

  async getState(): Promise<UserState> {
    return { ...this.record.state };
  }

  async saveState(change: Partial<UserState>): Promise<void> {
    Object.assign(this.record.state, change);
  }

  async exportAll(): Promise<UserExport> {
    const conversations = await this.listConversations();
    return {
      profile: await this.getProfile(),
      state: await this.getState(),
      prayers: await this.listPrayers('0000-01-01', '9999-12-31'),
      bookmarks: await this.listBookmarks(),
      conversations: await Promise.all(
        conversations.map(async (c) => ({ ...c, messages: await this.listMessages(c.id) }))
      )
    };
  }
}
