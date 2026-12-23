import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError } from '../services/api/client';

let send: ReturnType<typeof vi.fn>;
let reportError: (error: unknown, on?: boolean) => Promise<string | null>;
beforeEach(async () => {
  vi.resetModules();
  ({ reportError } = await import('../lib/errorReports'));
  vi.stubGlobal('fetch', send = vi.fn(async () => new Response(JSON.stringify({ data: { errorId: 'ab12cd34' } }), { status: 202 })));
  window.history.replaceState(null, '', '/?tab=chat&ask=a+private+question#access_token=secret');
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('sends the error and the screen name, without the rest of the address or the session', async () => {
  localStorage.setItem('imanify:session', JSON.stringify({ token: 'session-token' }));
  await expect(reportError(new TypeError('x is undefined'), true)).resolves.toBe('ab12cd34');
  const [url, init] = send.mock.calls[0];
  expect(url).toMatch(/\/client-errors$/);
  expect(init).toMatchObject({ credentials: 'omit', headers: { 'Content-Type': 'application/json' } });
  expect(JSON.parse(init.body)).toMatchObject({ name: 'TypeError', message: 'x is undefined', screen: 'chat' });
  expect(init.body).not.toMatch(/private|secret|session-token/);
});

it('sends each problem once and stops after five', async () => {
  for (const n of [1, 1, 2, 3, 4, 5, 6, 7]) await reportError(new Error(`problem ${n}`), true);
  expect(send).toHaveBeenCalledTimes(5);
});

it('leaves out expected problems, being offline, and builds where it is off', async () => {
  await reportError(new ApiError('Please sign in again.', 401), true);
  await reportError(new DOMException('stopped', 'AbortError'), true);
  await reportError(new Error('development'), false);
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await reportError(new Error('offline'), true);
  expect(send).not.toHaveBeenCalled();
});

it('never makes things worse when the server cannot be reached', async () => {
  send.mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(reportError(new Error('broken'), true)).resolves.toBeNull();
});
