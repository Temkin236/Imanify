/**
 * Runs the API against a real Supabase Auth server, PostgREST and PostgreSQL.
 * Skipped unless SUPABASE_TEST_URL and SUPABASE_TEST_ANON_KEY are set, for
 * example from `supabase start`. See docs/TESTING.md. It creates and deletes
 * accounts, so never point it at the production project.
 *
 * SUPABASE_TEST_MAIL_URL is the Mailpit address that receives the emails.
 */
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import app from '../../app.js';
import { createAuthClient } from '../../services/supabaseClient.js';

const { SUPABASE_TEST_URL: url, SUPABASE_TEST_ANON_KEY: anonKey, SUPABASE_TEST_MAIL_URL: mailUrl } = process.env;
const PASSWORD = 'first-Passw0rd';
const NEXT_PASSWORD = 'second-Passw0rd';

describe.skipIf(!url || !anonKey)('Supabase integration', () => {
  let server: Server;
  let base = '';

  async function call(token: string, method: string, path: string, body?: unknown) {
    const res = await fetch(`${base}/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    return { status: res.status, json: (await res.json()) as any };
  }

  async function signUp(name: string): Promise<{ email: string; token: string; refreshToken: string; user: { id: string } }> {
    const email = `${name}-${Date.now()}-${Math.floor(performance.now())}@example.com`;
    const { status, json } = await call('', 'POST', '/auth/register', { email, password: PASSWORD });
    expect(status, JSON.stringify(json)).toBe(201);
    return { email, ...json.data };
  }

  beforeAll(async () => {
    vi.stubEnv('SUPABASE_URL', url!);
    vi.stubEnv('SUPABASE_ANON_KEY', anonKey!);
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    vi.unstubAllEnvs();
    await new Promise<void>((resolve) => { server.close(() => resolve()); });
  });

  it('signs up, signs in, restores a session and signs out', async () => {
    const { email, refreshToken } = await signUp('session');
    expect((await call('', 'POST', '/auth/register', { email, password: PASSWORD })).status).toBe(409);
    expect((await call('', 'POST', '/auth/login', { email, password: 'wrong-password' })).status).toBe(401);

    const restored = await call('', 'POST', '/auth/refresh', { refreshToken });
    expect(restored.status).toBe(200);
    const token = restored.json.data.token;
    expect((await call(token, 'GET', '/user/profile')).json.data.email).toBe(email);

    expect((await call(token, 'POST', '/auth/logout')).status).toBe(200);
    expect((await call(token, 'GET', '/user/profile')).status).toBe(401);
    expect((await call('', 'POST', '/auth/refresh', { refreshToken: restored.json.data.refreshToken })).status).toBe(401);
  });

  it('rejects an altered token', async () => {
    const { token } = await signUp('altered');
    const [head, body, signature] = token.split('.');
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    const forged = Buffer.from(JSON.stringify({ ...claims, sub: '00000000-0000-4000-8000-000000000000' })).toString('base64url');
    expect((await call(`${head}.${forged}.${signature}`, 'GET', '/user/profile')).status).toBe(401);
  });

  it('keeps each person\'s data apart, through the API and directly', async () => {
    const a = await signUp('owner');
    const b = await signUp('other');
    const day = new Date().toISOString().slice(0, 10);
    const place = { surah: 18, ayah: 10, at: new Date().toISOString() };
    const flags = { fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false };

    expect((await call(a.token, 'POST', '/user/activity')).status).toBe(200);
    expect((await call(a.token, 'PUT', '/user/bookmarks/2/255', { note: 'mine', userId: b.user.id })).status).toBe(200);
    expect((await call(a.token, 'PUT', `/user/prayers/${day}`, flags)).status).toBe(200);
    expect((await call(a.token, 'PUT', '/user/state', { quranProgress: place })).status).toBe(200);
    expect((await call(a.token, 'PUT', '/user/state', { settings: { language: 'am', method: 3 } })).status).toBe(200);
    const conversationId = `integration-${Date.now()}`;
    expect((await call(a.token, 'POST', '/chat/send', { message: 'I feel anxious', conversationId })).status).toBe(200);

    // Saving the settings must not have cleared the reading place.
    expect((await call(a.token, 'GET', '/user/state')).json.data)
      .toEqual({ quranProgress: place, settings: { language: 'am', method: 3 } });
    const exported = (await call(a.token, 'GET', '/user/export')).json.data;
    expect(exported).toMatchObject({
      profile: { email: a.email, streak: 1 }, prayers: [{ date: day, ...flags }],
      bookmarks: [{ surah: 2, ayah: 255, note: 'mine' }], state: { quranProgress: place }
    });
    expect(exported.conversations[0].messages.map((m: any) => m.role)).toEqual(['user', 'assistant']);

    expect((await call(b.token, 'GET', '/user/bookmarks')).json.data).toEqual([]);
    expect((await call(b.token, 'GET', `/user/prayers?from=${day}&to=${day}`)).json.data).toEqual([]);
    expect((await call(b.token, 'GET', '/user/state')).json.data).toEqual({ quranProgress: null, settings: null });
    expect((await call(b.token, 'GET', `/chat/conversation/${conversationId}`)).json.data.messages).toEqual([]);
    expect((await call(b.token, 'POST', '/chat/send', { message: 'hello', conversationId })).status).toBe(404);

    // The anon key is public, so the database itself must refuse too.
    for (const table of ['profiles', 'quran_bookmarks', 'prayer_tracking', 'user_state', 'conversations', 'chat_messages']) {
      const read = async (token: string) => fetch(`${url}/rest/v1/${table}?select=*`, {
        headers: { apikey: anonKey!, Authorization: `Bearer ${token}` }
      });
      const rows = (await (await read(b.token)).json()) as unknown[];
      expect(rows.length, table).toBe(table === 'profiles' ? 1 : 0);
      expect((await read(anonKey!)).ok, `${table} for visitors`).toBe(false);
    }
  });

  it('changes the password and ends the other sessions', async () => {
    const person = await signUp('change');
    const elsewhere = (await call('', 'POST', '/auth/login', { email: person.email, password: PASSWORD })).json.data;
    const change = (currentPassword: string, newPassword: string) =>
      call(person.token, 'POST', '/auth/change-password', { currentPassword, newPassword });

    expect((await change('not-my-password', NEXT_PASSWORD)).status).toBe(403);
    expect((await change(PASSWORD, 'short')).status).toBe(400);
    expect((await change(PASSWORD, PASSWORD)).status).toBe(422);
    const changed = await change(PASSWORD, NEXT_PASSWORD);
    expect(changed.status, JSON.stringify(changed.json)).toBe(200);

    expect((await call(changed.json.data.token, 'GET', '/user/profile')).status).toBe(200);
    expect((await call('', 'POST', '/auth/refresh', { refreshToken: elsewhere.refreshToken })).status).toBe(401);
    expect((await call('', 'POST', '/auth/login', { email: person.email, password: PASSWORD })).status).toBe(401);
    expect((await call('', 'POST', '/auth/login', { email: person.email, password: NEXT_PASSWORD })).status).toBe(200);
  });

  it('signs out everywhere', async () => {
    const person = await signUp('everywhere');
    const elsewhere = (await call('', 'POST', '/auth/login', { email: person.email, password: PASSWORD })).json.data;
    expect((await call(person.token, 'POST', '/auth/logout', { everywhere: true })).status).toBe(200);
    expect((await call('', 'POST', '/auth/refresh', { refreshToken: elsewhere.refreshToken })).status).toBe(401);
  });

  it('refuses a password reset with an ordinary session', async () => {
    const { token, refreshToken } = await signUp('sneaky');
    expect((await call('', 'POST', '/auth/reset-password', {
      accessToken: token, refreshToken, password: NEXT_PASSWORD
    })).status).toBe(401);
  });

  it.skipIf(!mailUrl)('resets a forgotten password from the emailed link, once', async () => {
    const { email } = await signUp('forgot');
    const known = await call('', 'POST', '/auth/forgot-password', { email });
    const unknown = await call('', 'POST', '/auth/forgot-password', { email: 'nobody@example.com' });
    expect(known.status).toBe(200);
    expect([unknown.status, unknown.json.data]).toEqual([known.status, known.json.data]);

    const link = await vi.waitFor(async () => {
      const list = (await (await fetch(`${mailUrl}/api/v1/search?query=to:${email}`)).json()) as any;
      const mail = (await (await fetch(`${mailUrl}/api/v1/message/${list.messages[0].ID}`)).json()) as any;
      return (mail.HTML.match(/href="([^"]*type=recovery[^"]*)"/)[1] as string).replace(/&amp;/g, '&');
    }, { timeout: 10_000, interval: 250 });

    const landing = new URL((await fetch(link, { redirect: 'manual' })).headers.get('location')!);
    const tokens = new URLSearchParams(landing.hash.slice(1));
    expect(tokens.get('type')).toBe('recovery');
    const reset = await call('', 'POST', '/auth/reset-password', {
      accessToken: tokens.get('access_token'), refreshToken: tokens.get('refresh_token'), password: NEXT_PASSWORD
    });
    expect(reset.status, JSON.stringify(reset.json)).toBe(200);
    expect((await call('', 'POST', '/auth/login', { email, password: NEXT_PASSWORD })).status).toBe(200);
    expect((await call('', 'POST', '/auth/login', { email, password: PASSWORD })).status).toBe(401);

    const again = new URL((await fetch(link, { redirect: 'manual' })).headers.get('location')!);
    expect(again.hash).toContain('error');
  });

  it('deletes only the caller\'s account, with everything in it', async () => {
    const person = await signUp('leaving');
    const neighbour = await signUp('staying');
    await call(person.token, 'PUT', '/user/bookmarks/1/1', {});
    await call(person.token, 'PUT', '/user/state', { settings: { language: 'ar' } });
    await call(neighbour.token, 'PUT', '/user/bookmarks/1/1', {});

    expect((await call(person.token, 'DELETE', '/auth/account', { password: 'not-my-password' })).status).toBe(403);
    expect((await call(person.token, 'GET', '/user/bookmarks')).json.data).toHaveLength(1);
    const deleted = await call(person.token, 'DELETE', '/auth/account', { password: PASSWORD });
    expect(deleted.status, JSON.stringify(deleted.json)).toBe(200);

    expect((await call(person.token, 'GET', '/user/profile')).status).toBe(401);
    expect((await call('', 'POST', '/auth/login', { email: person.email, password: PASSWORD })).status).toBe(401);
    expect((await call(neighbour.token, 'GET', '/user/bookmarks')).json.data).toHaveLength(1);

    // The same email starts from nothing, so no record was left behind.
    const again = await call('', 'POST', '/auth/register', { email: person.email, password: PASSWORD });
    expect(again.status).toBe(201);
    expect((await call(again.json.data.token, 'GET', '/user/bookmarks')).json.data).toEqual([]);
  });

  it('gives visitors no way to call the deletion function', async () => {
    const res = await fetch(`${url}/rest/v1/rpc/delete_own_account`, {
      method: 'POST', headers: { apikey: anonKey!, 'Content-Type': 'application/json' }, body: '{}'
    });
    expect(res.ok).toBe(false);
    expect(createAuthClient()).not.toBeNull();
  });
});
