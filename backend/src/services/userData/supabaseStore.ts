import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js';
import { AppError } from '../../utils/errors.js';
import type {
  Bookmark, Conversation, PrayerDay, Profile, StoredMessage, UserDataStore
} from './types.js';

const UNIQUE_VIOLATION = '23505';
const RLS_VIOLATION = '42501';

function check(error: PostgrestError | null, action: string): void {
  if (!error) return;
  console.error(`[UserData] ${action} failed:`, error.code, error.message);
  throw new AppError('Your data could not be saved or loaded right now. Please try again.', 503);
}

/** PostgreSQL store. Filters by user id as well as relying on RLS. */
export class SupabaseUserDataStore implements UserDataStore {
  constructor(
    private readonly db: SupabaseClient,
    private readonly userId: string,
    private readonly email: string
  ) {}

  async getProfile(): Promise<Profile> {
    const { data, error } = await this.db
      .from('profiles')
      .select('email, streak, achievements, last_active_date, created_at, updated_at')
      .eq('id', this.userId)
      .maybeSingle();
    check(error, 'load profile');
    return {
      email: data?.email ?? this.email,
      streak: data?.streak ?? 0,
      achievements: data?.achievements ?? [],
      lastActiveDate: data?.last_active_date ?? null
    };
  }

  async saveActivity(update: { streak: number; achievements: string[]; lastActiveDate: string }): Promise<void> {
    const { error } = await this.db.from('profiles').upsert({
      id: this.userId,
      email: this.email,
      streak: update.streak,
      achievements: update.achievements,
      last_active_date: update.lastActiveDate,
      updated_at: new Date().toISOString()
    });
    check(error, 'save activity');
  }

  async listPrayers(from: string, to: string): Promise<PrayerDay[]> {
    const { data, error } = await this.db
      .from('prayer_tracking')
      .select('date, fajr, dhuhr, asr, maghrib, isha')
      .eq('user_id', this.userId)
      .gte('date', from)
      .lte('date', to)
      .order('date');
    check(error, 'load prayers');
    return (data ?? []) as PrayerDay[];
  }

  async savePrayers(day: PrayerDay): Promise<PrayerDay> {
    const { error } = await this.db
      .from('prayer_tracking')
      .upsert(
        { ...day, user_id: this.userId, updated_at: new Date().toISOString() },
        { onConflict: 'user_id,date' }
      );
    check(error, 'save prayers');
    return day;
  }

  async listBookmarks(): Promise<Bookmark[]> {
    const { data, error } = await this.db
      .from('quran_bookmarks')
      .select('surah, ayah, note, created_at')
      .eq('user_id', this.userId)
      .order('created_at', { ascending: false });
    check(error, 'load bookmarks');
    return (data ?? []).map((row) => ({
      surah: row.surah, ayah: row.ayah, note: row.note, createdAt: row.created_at
    }));
  }

  async saveBookmark(surah: number, ayah: number, note: string | null): Promise<Bookmark> {
    const { data, error } = await this.db
      .from('quran_bookmarks')
      .upsert({ user_id: this.userId, surah, ayah, note }, { onConflict: 'user_id,surah,ayah' })
      .select('created_at')
      .single();
    check(error, 'save bookmark');
    return { surah, ayah, note, createdAt: data!.created_at };
  }

  async deleteBookmark(surah: number, ayah: number): Promise<void> {
    const { error } = await this.db
      .from('quran_bookmarks')
      .delete()
      .match({ user_id: this.userId, surah, ayah });
    check(error, 'delete bookmark');
  }

  async listConversations(): Promise<Conversation[]> {
    const { data, error } = await this.db
      .from('conversations')
      .select('id, title, mode, updated_at')
      .eq('user_id', this.userId)
      .order('updated_at', { ascending: false })
      .limit(50);
    check(error, 'load conversations');
    return (data ?? []).map((row) => ({
      id: row.id, title: row.title, mode: row.mode, updatedAt: row.updated_at
    }));
  }

  private async owns(id: string): Promise<boolean> {
    const { data, error } = await this.db
      .from('conversations')
      .select('id')
      .match({ id, user_id: this.userId })
      .maybeSingle();
    check(error, 'check conversation');
    return data !== null;
  }

  async ensureConversation(id: string, mode: string, title: string): Promise<void> {
    if (await this.owns(id)) return;
    const { error } = await this.db
      .from('conversations')
      .insert({ id, mode, title, user_id: this.userId });
    if (error?.code === UNIQUE_VIOLATION || error?.code === RLS_VIOLATION) {
      throw new AppError('Conversation not found', 404);
    }
    check(error, 'create conversation');
  }

  async listMessages(conversationId: string): Promise<StoredMessage[]> {
    if (!(await this.owns(conversationId))) return [];
    const { data, error } = await this.db
      .from('chat_messages')
      .select('role, content, provider, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at');
    check(error, 'load messages');
    return (data ?? []).map((row) => ({
      role: row.role, content: row.content, provider: row.provider, createdAt: row.created_at
    }));
  }

  async appendMessages(conversationId: string, messages: Array<Omit<StoredMessage, 'createdAt'>>): Promise<void> {
    if (!(await this.owns(conversationId))) throw new AppError('Conversation not found', 404);
    const now = Date.now();
    const { error } = await this.db.from('chat_messages').insert(
      messages.map((message, index) => ({
        conversation_id: conversationId,
        role: message.role,
        content: message.content,
        provider: message.provider ?? null,
        // One millisecond apart, so a question always sorts before its answer.
        created_at: new Date(now + index).toISOString()
      }))
    );
    check(error, 'save messages');
    const touched = await this.db
      .from('conversations')
      .update({ updated_at: new Date(now).toISOString() })
      .match({ id: conversationId, user_id: this.userId });
    check(touched.error, 'update conversation');
  }

  async deleteConversation(id: string): Promise<boolean> {
    const { data, error } = await this.db
      .from('conversations')
      .delete()
      .match({ id, user_id: this.userId })
      .select('id');
    check(error, 'delete conversation');
    return (data ?? []).length > 0;
  }
}
