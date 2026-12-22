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
