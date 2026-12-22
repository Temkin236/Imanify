import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, readSession, saveSession, type Session } from '../services/api/client';

const now = () => Math.floor(Date.now() / 1000);
const session = (token: string, extra: Partial<Session> = {}): Session =>
  ({ token, refreshToken: 'refresh-1', expiresAt: now() + 3600, user: { id: 'u1', email: 'a@example.com' }, ...extra });
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const refused = () => json(401, { success: false, error: 'Unauthorized' });

describe('session handling', () => {
  let server: ReturnType<typeof vi.fn>;
  const calls = (path: string) => server.mock.calls.filter(([url]) => String(url).endsWith(path));
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', server = vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it('sends the token in a header and asks browsers not to cache', async () => {
    saveSession(session('t1'));
    server.mockResolvedValue(json(200, { success: true, data: [1] }));
    await expect(apiRequest('/x')).resolves.toEqual([1]);
    expect(server.mock.calls[0][1]).toMatchObject({ cache: 'no-store', headers: { Authorization: 'Bearer t1' } });
  });

  it('refreshes once for several requests that fail together, then repeats them', async () => {
    saveSession(session('old'));
    server.mockImplementation(async (url: string, init: { headers: Record<string, string> }) =>
      url.endsWith('/auth/refresh') ? json(200, { success: true, data: session('new') })
        : init.headers.Authorization === 'Bearer new' ? json(200, { success: true, data: 'ok' }) : refused());
    await expect(Promise.all([apiRequest('/a'), apiRequest('/b')])).resolves.toEqual(['ok', 'ok']);
    expect(calls('/auth/refresh')).toHaveLength(1);
    expect(readSession()?.token).toBe('new');
  });

  it('refreshes before a token runs out', async () => {
    saveSession(session('old', { expiresAt: now() + 5 }));
    server.mockImplementation(async (url: string) =>
      json(200, { success: true, data: url.endsWith('/auth/refresh') ? session('new') : 'ok' }));
    await apiRequest('/a');
    expect(String(server.mock.calls[0][0])).toMatch(/\/auth\/refresh$/);
  });

  it('signs out when the server refuses the refresh token', async () => {
    saveSession(session('old'));
    server.mockImplementation(async () => refused());
    await expect(apiRequest('/a')).rejects.toMatchObject({ status: 401 });
    expect(readSession()).toBeNull();
  });

  it('stays signed in while the server cannot be reached', async () => {
    saveSession(session('old', { expiresAt: now() - 10 }));
    server.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(apiRequest('/a')).rejects.toMatchObject({ status: 0 });
    expect(readSession()?.token).toBe('old');
  });
});
