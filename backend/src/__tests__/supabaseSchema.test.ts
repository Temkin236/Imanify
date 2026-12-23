/**
 * Runs the real migrations in an in-process PostgreSQL (PGlite) and checks row
 * level security as different users. This proves the SQL, not a live Supabase
 * project: `auth.users`, `auth.uid()` and the roles are small stand-ins here.
 */
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const first = read('../../prisma/migrations/01_initial_supabase_schema.sql');
const second = read('../../prisma/migrations/02_harden_supabase_schema.sql');
const third = read('../../prisma/migrations/03_user_state_and_account_deletion.sql');

const EARLY = '00000000-0000-4000-8000-000000000001';
const A = '00000000-0000-4000-8000-00000000000a';
const B = '00000000-0000-4000-8000-00000000000b';

describe('Supabase schema and row level security', () => {
  const db = new PGlite();

  /** Runs one query as a signed-in user, the way PostgREST does. */
  async function as(userId: string | null, sql: string): Promise<{ rows: any[]; affectedRows?: number }> {
    return db.transaction(async (tx) => {
      await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? '']);
      return tx.query(sql);
    });
  }

  beforeAll(async () => {
    await db.exec(`
      create schema auth;
      create table auth.users (id uuid primary key, email text);
      create function auth.uid() returns uuid language sql stable as
        $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create role anon; create role authenticated;
      grant usage on schema public, auth to anon, authenticated;
      alter default privileges in schema public grant all on tables to anon, authenticated;
      insert into auth.users values ('${EARLY}', 'early@example.com');
    `);
    await db.exec(first);
    await db.exec(second);
    await db.exec(third);
    await db.exec(second); // both must be repeatable
    await db.exec(third);
    await db.exec(`insert into auth.users values ('${A}', 'a@example.com'), ('${B}', 'b@example.com')`);
    await as(A, `insert into quran_bookmarks (user_id, surah, ayah, note) values ('${A}', 2, 255, 'mine')`);
    await as(A, `insert into prayer_tracking (user_id, date, fajr) values ('${A}', '2026-01-01', true)`);
    await as(A, `insert into conversations (id, user_id) values ('conversation-a', '${A}')`);
    await as(A, `insert into chat_messages (conversation_id, role, content) values ('conversation-a', 'user', 'salam')`);
    await as(A, `insert into user_state (user_id, settings) values ('${A}', '{"language":"am"}')`);
  }, 60_000);

  afterAll(() => db.close());

  it('keeps docs/supabase_schema.sql identical to the migrations', () => {
    expect(read('../../../docs/supabase_schema.sql')).toBe([first, second, third].join('\n'));
  });

  it('creates a profile on sign-up and for earlier accounts', async () => {
    const { rows } = await db.query<{ id: string }>('select id from profiles order by id');
    expect(rows.map((r) => r.id)).toEqual([EARLY, A, B]);
  });

  it('lets people read their own rows', async () => {
    expect((await as(A, 'select id from profiles')).rows).toEqual([{ id: A }]);
    for (const table of ['quran_bookmarks', 'prayer_tracking', 'conversations', 'chat_messages', 'user_state']) {
      expect((await as(A, `select * from ${table}`)).rows, table).toHaveLength(1);
    }
  });

  it('hides every table from other users', async () => {
    for (const table of ['quran_bookmarks', 'prayer_tracking', 'conversations', 'chat_messages', 'user_state']) {
      expect((await as(B, `select * from ${table}`)).rows, table).toHaveLength(0);
    }
  });

  it('blocks updates and deletes of other people\'s rows', async () => {
    expect((await as(B, `update quran_bookmarks set note = 'changed'`)).affectedRows).toBe(0);
    expect((await as(B, `update profiles set streak = 99 where id = '${A}'`)).affectedRows).toBe(0);
    expect((await as(B, `update user_state set settings = '{}'`)).affectedRows).toBe(0);
    for (const table of ['quran_bookmarks', 'prayer_tracking', 'conversations', 'chat_messages']) {
      expect((await as(B, `delete from ${table}`)).affectedRows, table).toBe(0);
    }
  });

  it('blocks writing rows in someone else\'s name', async () => {
    const attempts = [
      `insert into quran_bookmarks (user_id, surah, ayah) values ('${A}', 1, 1)`,
      `insert into prayer_tracking (user_id, date) values ('${A}', '2026-01-02')`,
      `insert into conversations (id, user_id) values ('forged', '${A}')`,
      `insert into chat_messages (conversation_id, role, content) values ('conversation-a', 'assistant', 'forged')`,
      `insert into user_state (user_id) values ('${EARLY}')`
    ];
    for (const sql of attempts) {
      await expect(as(B, sql), sql).rejects.toThrow(/row-level security/);
    }
  });

  it('blocks handing a row over to another user', async () => {
    await expect(as(A, `update quran_bookmarks set user_id = '${B}'`)).rejects.toThrow(/row-level security/);
  });

  it('refuses anonymous access', async () => {
    await expect(as(null, 'select * from profiles')).rejects.toThrow(/permission denied/);
  });

  it('lets a signed-in person delete only their own account', async () => {
    await expect(as(null, 'select delete_own_account()')).rejects.toThrow(/permission denied/);
    await expect(db.query('select delete_own_account()')).rejects.toThrow(/not signed in/);
    await as(A, 'select delete_own_account()');
    const left = await db.query<{ id: string }>('select id from auth.users order by id');
    expect(left.rows.map((r) => r.id)).toEqual([EARLY, B]);
    for (const table of ['quran_bookmarks', 'prayer_tracking', 'conversations', 'chat_messages', 'user_state']) {
      expect((await db.query(`select 1 from ${table}`)).rows, table).toHaveLength(0);
    }
  });

  it('removes a deleted account\'s data', async () => {
    await db.query(`delete from auth.users where id = '${EARLY}'`);
    expect((await db.query(`select 1 from profiles where id = '${EARLY}'`)).rows).toHaveLength(0);
  });
});
