/** HTTP tests on the in-memory development store. They do not prove Supabase persistence. */
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import app from '../app.js';

describe('User data API ownership', () => {
  let server: Server;
  let base = '';
  let a = '';
  let b = '';

  async function call(token: string, method: string, path: string, body?: unknown) {
    const res = await fetch(`${base}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    return { status: res.status, headers: res.headers, json: (await res.json()) as any };
  }

  async function register(name: string): Promise<any> {
    const email = `${name}_${Date.now()}@example.com`;
    return (await call('', 'POST', '/api/auth/register', { email, password: 'long-enough-1' })).json.data;
  }

  beforeAll(async () => {
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    a = (await register('owner')).token;
    b = (await register('other')).token;
  });
  afterAll(() => new Promise<void>((resolve) => { server.close(() => resolve()); }));

  it('keeps bookmarks private to their owner', async () => {
    expect((await call(a, 'PUT', '/api/user/bookmarks/2/255', { note: 'Ayat al-Kursi' })).status).toBe(200);
    expect((await call(a, 'GET', '/api/user/bookmarks')).json.data).toMatchObject([{ surah: 2, ayah: 255, note: 'Ayat al-Kursi' }]);
    expect((await call(b, 'GET', '/api/user/bookmarks')).json.data).toEqual([]);
    await call(b, 'DELETE', '/api/user/bookmarks/2/255');
    expect((await call(a, 'GET', '/api/user/bookmarks')).json.data).toHaveLength(1);
  });

  it('rejects verses that do not exist', async () => {
    expect((await call(a, 'PUT', '/api/user/bookmarks/115/1', {})).status).toBe(400);
    expect((await call(a, 'PUT', '/api/user/bookmarks/1/0', {})).status).toBe(400);
  });

  it('keeps prayer records private and ignores a userId in the body', async () => {
    const day = new Date().toISOString().slice(0, 10);
    const saved = await call(a, 'PUT', `/api/user/prayers/${day}`, {
      fajr: true, dhuhr: false, asr: false, maghrib: false, isha: false, userId: 'someone-else'
    });
    expect(saved.status).toBe(200);
    const range = `/api/user/prayers?from=${day}&to=${day}`;
    expect((await call(a, 'GET', range)).json.data).toMatchObject([{ date: day, fajr: true, dhuhr: false }]);
    expect((await call(b, 'GET', range)).json.data).toEqual([]);
  });

  it('saves chat history that only its owner can read or delete', async () => {
    const conversationId = `conversation-${Date.now()}`;
    const path = `/api/chat/conversation/${conversationId}`;
    expect((await call(a, 'POST', '/api/chat/send', { message: 'I feel anxious', conversationId })).status).toBe(200);
    const mine = await call(a, 'GET', path);
    expect(mine.headers.get('cache-control')).toBe('no-store');
    expect(mine.json.data.messages.map((m: any) => m.role)).toEqual(['user', 'assistant']);

    expect((await call(b, 'GET', path)).json.data.messages).toEqual([]);
    expect((await call(b, 'POST', '/api/chat/send', { message: 'hello', conversationId })).status).toBe(404);
    expect((await call(b, 'DELETE', path)).status).toBe(404);
    expect((await call(a, 'DELETE', path)).status).toBe(200);
    expect((await call(a, 'GET', path)).json.data.messages).toEqual([]);
  });

  it('keeps the reading place and settings apart, and saves each on its own', async () => {
    const quranProgress = { surah: 2, ayah: 30, at: '2026-01-02T03:04:05.000Z' };
    expect((await call(a, 'PUT', '/api/user/state', { quranProgress })).status).toBe(200);
    expect((await call(a, 'PUT', '/api/user/state', { settings: { language: 'ar' } })).status).toBe(200);
    expect((await call(a, 'GET', '/api/user/state')).json.data).toEqual({ quranProgress, settings: { language: 'ar' } });
    expect((await call(b, 'GET', '/api/user/state')).json.data).toEqual({ quranProgress: null, settings: null });
  });

  it('refuses invalid state', async () => {
    const invalid: object[] = [
      {}, { quranProgress: { surah: 115, ayah: 1, at: '2026-01-01' } }, { quranProgress: null }, { settings: [] },
      { settings: { place: { latitude: 9 } } }, { settings: { language: 'xx' } }, { settings: { toString: 'x' } }
    ];
    for (const body of invalid) {
      expect((await call(a, 'PUT', '/api/user/state', body)).status, JSON.stringify(body)).toBe(400);
    }
  });

  it('exports the caller\'s data and nobody else\'s', async () => {
    const mine = await call(a, 'GET', '/api/user/export');
    expect(mine.headers.get('cache-control')).toBe('no-store');
    expect(mine.json.data.bookmarks).toMatchObject([{ surah: 2, ayah: 255 }]);
    expect((await call(b, 'GET', '/api/user/export')).json.data).toMatchObject({ bookmarks: [], prayers: [], conversations: [] });
    expect((await call('', 'GET', '/api/user/export')).status).toBe(401);
  });

  it('changes a password only with the current one, and ends other sessions', async () => {
    const person = await register('change');
    const { email } = person.user;
    const other = (await call('', 'POST', '/api/auth/login', { email, password: 'long-enough-1' })).json.data.token;
    const change = (currentPassword: string, newPassword: string) =>
      call(person.token, 'POST', '/api/auth/change-password', { currentPassword, newPassword });
    expect((await change('wrong-password', 'long-enough-2')).status).toBe(403);
    expect((await change('long-enough-1', 'short')).status).toBe(400);
    const done = await change('long-enough-1', 'long-enough-2');
    expect(done.status).toBe(200);
    expect((await call(other, 'GET', '/api/user/profile')).status).toBe(401);
    expect((await call(done.json.data.token, 'GET', '/api/user/profile')).status).toBe(200);
    expect((await call('', 'POST', '/api/auth/login', { email, password: 'long-enough-1' })).status).toBe(401);
  });

  it('deletes an account only with its password, and leaves nothing behind', async () => {
    const person = await register('leaving');
    await call(person.token, 'PUT', '/api/user/bookmarks/1/1', {});
    expect((await call(person.token, 'DELETE', '/api/auth/account', {})).status).toBe(400);
    expect((await call(person.token, 'DELETE', '/api/auth/account', { password: 'wrong-password' })).status).toBe(403);
    expect((await call(person.token, 'DELETE', '/api/auth/account', { password: 'long-enough-1' })).status).toBe(200);
    expect((await call(person.token, 'GET', '/api/user/bookmarks')).status).toBe(401);
    expect((await call('', 'POST', '/api/auth/login', { email: person.user.email, password: 'long-enough-1' })).status).toBe(401);
    expect((await call(a, 'GET', '/api/user/bookmarks')).json.data).toHaveLength(1);
  });

  it('says that a password reset is unavailable when nothing can send the email', async () => {
    expect((await call('', 'POST', '/api/auth/forgot-password', { email: 'x@example.com' })).status).toBe(503);
  });

  it('has no refresh tokens in local development and rejects invented ones', async () => {
    expect((await register('refresh')).refreshToken).toBeNull();
    expect((await call('', 'POST', '/api/auth/refresh', { refreshToken: 'nope' })).status).toBe(401);
    expect((await call('', 'POST', '/api/auth/refresh', {})).status).toBe(400);
  });

  it('answers malformed JSON with 400', async () => {
    const bad = await fetch(`${base}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
    });
    expect(bad.status).toBe(400);
  });

  it('answers an unknown origin with 403 in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    try {
      expect((await fetch(`${base}/api/health`, { headers: { Origin: 'https://evil.example' } })).status).toBe(403);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('refuses to run without a database in production', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    try {
      const res = await call('', 'POST', '/api/auth/login', { email: 'x@example.com', password: 'long-enough-1' });
      expect(res.status).toBe(503);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
