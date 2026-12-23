import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import app from '../app.js';
import { AiBudget } from '../services/aiService/aiBudget.js';
import aiBudget from '../services/aiService/aiBudget.js';
import { UnifiedAIService } from '../services/aiService/aiService.js';
import type { BaseAIProvider } from '../services/aiService/providers/baseProvider.js';
import chatService from '../services/chat/chatService.js';
import { errorHandler } from '../utils/errorHandler.js';
import { reportError, scrub } from '../utils/reportError.js';

let log: MockInstance;
const lastReport = () => JSON.parse(log.mock.lastCall![0]);
beforeEach(() => { log = vi.spyOn(console, 'error').mockImplementation(() => undefined); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('Error reports', () => {
  it('takes personal data and secrets out of messages', () => {
    const clean = scrub([
      'Key (email)=(amina.yusuf@example.com) exists', 'Bearer abc.def-123', 'eyJhbGciOi.eyJzdWIiOiIx.c2lnbmF0dXJl',
      'password: hunter22', '"apiKey":"sk-short"', 'https://x.test/reset?token=abc&email=a', '/#access_token=zzz',
      'could not read "I feel very anxious about my family"'
    ].join(' | '), 2000);
    expect(clean).not.toMatch(/amina|abc|eyJ|hunter22|sk-short|zzz|anxious/);
    expect(clean).toContain('exists');
  });

  it('writes one line with an id, the place and no message text in the stack', () => {
    const id = reportError('server', new TypeError('boom for someone@example.com'), { route: '/api/user/state' });
    expect(log.mock.lastCall![0]).not.toContain('\n');
    expect(lastReport()).toMatchObject({ level: 'error', id, area: 'server', name: 'TypeError', message: 'boom for [email]', route: '/api/user/state' });
    expect(lastReport().stack[0]).toMatch(/^at /);
    expect(JSON.stringify(lastReport())).not.toContain('someone@');
  });

  it('does not repeat text that could not be read as JSON', () => {
    try { JSON.parse('I have a private question'); } catch (error) { reportError('assistant', error); }
    expect(log.mock.lastCall![0]).not.toContain('private');
  });

  it('gives the person the id that is in the log, and nothing about the cause', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const json = vi.fn();
    const res = { status: vi.fn(() => ({ json })) };
    errorHandler(new Error('relation "profiles" does not exist'), { method: 'GET', baseUrl: '/api/user', route: { path: '/profile' } } as any, res as any, vi.fn());
    expect(json.mock.calls[0][0]).toMatchObject({ success: false, error: 'Internal server error', errorId: lastReport().id });
    expect(lastReport()).toMatchObject({ route: '/api/user/profile', status: 500 });
  });

  it('sends a short notice only when an address is set, and not again for the same problem', async () => {
    const send = vi.fn(async (_url: string, _init: RequestInit) => new Response());
    vi.stubGlobal('fetch', send);
    reportError('server', new Error('no address yet'));
    vi.stubEnv('ERROR_WEBHOOK_URL', 'https://hooks.example.com/secret-path');
    reportError('server', new Error('same problem'));
    reportError('server', new Error('same problem'));
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(send.mock.calls[0][1].body as string).text).toContain('same problem');
    send.mockRejectedValue(new Error('down'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    reportError('server', new Error('another problem'));
    await vi.waitFor(() => expect(warn).toHaveBeenCalled());
    expect(String(warn.mock.calls[0])).not.toContain('secret-path');
  });
});

describe('AI budget', () => {
  it('limits a person and the whole app, and starts again the next day', () => {
    let day = '2026-01-01';
    const budget = new AiBudget({ AI_DAILY_LIMIT_PER_PERSON: '3', AI_DAILY_LIMIT_TOTAL: '2' }, () => new Date(`${day}T12:00:00Z`));
    expect([budget.takeQuestions('a', 2), budget.takeQuestions('a', 2), budget.takeQuestions('a'), budget.takeQuestions('b')]).toEqual([true, false, true, true]);
    expect([budget.takeRequest(), budget.takeRequest(), budget.takeRequest()]).toEqual([true, true, false]);
    day = '2026-01-02';
    expect([budget.takeQuestions('a', 3), budget.takeRequest()]).toEqual([true, true]);
  });

  it('keeps the normal limit when the setting is not a number', () => {
    const budget = new AiBudget({ AI_DAILY_LIMIT_PER_PERSON: 'lots', AI_DAILY_LIMIT_TOTAL: '' });
    expect([budget.takeQuestions('a', 60), budget.takeQuestions('a'), budget.takeRequest()]).toEqual([true, false, true]);
  });

  it('asks no provider once the whole app has used its day', async () => {
    const provider = { name: 'Test', model: 'm', stream: vi.fn() };
    vi.spyOn(aiBudget, 'takeRequest').mockReturnValue(false);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await expect(new UnifiedAIService([provider as unknown as BaseAIProvider]).generateResponse([])).rejects.toMatchObject({ statusCode: 503 });
    expect(provider.stream).not.toHaveBeenCalled();
  });

  it('ends an answer that never finishes', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const endless = {
      name: 'Endless', model: 'm',
      async *stream(_messages: unknown, _prompt: string, signal: AbortSignal) {
        for (;;) {
          await new Promise((resolve) => setTimeout(resolve, 5));
          signal.throwIfAborted();
          yield { text: '.' };
        }
      }
    };
    await expect(new UnifiedAIService([endless as unknown as BaseAIProvider], 60).generateResponse([])).rejects.toMatchObject({ reason: 'timeout' });
  });
});

describe('Protected endpoints', () => {
  let server: Server;
  let base = '';
  let token = '';
  const call = (path: string, body?: unknown, auth = '') => fetch(`${base}${path}`, {
    method: body === undefined ? 'GET' : 'POST', body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) }
  });
  beforeAll(async () => {
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
    const res = await call('/auth/register', { email: `guard_${Date.now()}@example.com`, password: 'long-enough-1' });
    token = ((await res.json()) as any).data.token;
  });
  afterAll(() => new Promise<void>((resolve) => { server.close(() => resolve()); }));

  it('accepts a report from the app and keeps only the known fields', async () => {
    const res = await call('/client-errors', { name: 'TypeError', message: 'x is undefined for a@example.com', screen: 'quran', notes: 'private', stack: 'TypeError: private words\n    at f (app.js:1:2)' });
    expect(res.status).toBe(202);
    expect(((await res.json()) as any).data.errorId).toBe(lastReport().id);
    expect(lastReport()).toMatchObject({ area: 'app', screen: 'quran', message: 'x is undefined for [email]', stack: ['at f (app.js:1:2)'] });
    expect(log.mock.lastCall![0]).not.toContain('private');
    expect((await call('/client-errors', { message: { nested: true } })).status).toBe(400);
  });

  it('ignores reports when they are turned off, and limits how many one address sends', async () => {
    vi.stubEnv('CLIENT_ERROR_REPORTS', 'off');
    expect((await call('/client-errors', { message: 'x' })).status).toBe(204);
    const all = await Promise.all(Array.from({ length: 25 }, () => call('/client-errors', { message: 'x' })));
    expect(all.some((r) => r.status === 429)).toBe(true);
  });

  it('checks batch messages and counts each one', async () => {
    const answer = vi.spyOn(chatService, 'processMessage').mockResolvedValue({ success: false, error: 'x' });
    const spend = vi.spyOn(aiBudget, 'takeQuestions');
    const good = { messages: ['a', 'b'], conversationId: 'batch-test-1' };
    for (const bad of [{}, { ...good, messages: ['a', 5] }, { ...good, messages: ['x'.repeat(5001)] }, { ...good, conversationId: '../x' }, { ...good, mode: 'toString' }]) {
      expect((await call('/chat/batch', bad, token)).status).toBe(400);
    }
    expect(spend).not.toHaveBeenCalled();
    expect((await call('/chat/batch', good, token)).status).toBe(200);
    expect(spend).toHaveBeenCalledWith(expect.any(String), 2);
    answer.mockClear();
    spend.mockReturnValue(false);
    const refused = await call('/chat/batch', good, token);
    expect(refused.status).toBe(429);
    expect(await refused.json()).toMatchObject({ code: 'daily_limit' });
    expect(answer).not.toHaveBeenCalled();
  });

  it('shows the provider details only to signed-in people', async () => {
    expect(((await (await call('/chat/health')).json()) as any).data).toEqual({ status: 'library-only' });
    expect(((await (await call('/chat/health', undefined, token)).json()) as any).data).toHaveProperty('providers');
    expect((await call('/chat/health', undefined, 'wrong')).status).toBe(401);
  });

  it('shows visitors the address that rate limits see, and trusts no invented one', async () => {
    const seen = async (forwarded: string) =>
      ((await (await fetch(`${base}/health`, { headers: { 'X-Forwarded-For': forwarded } })).json()) as any).data.yourAddress;
    expect(await seen('203.0.113.7')).toBe('203.0.113.7');
    expect(await seen('1.1.1.1, 203.0.113.7')).toBe('203.0.113.7');
  });

  it('keeps routine session requests out of the sign-in limit', async () => {
    const limitOf = async (path: string) => (await call(path, {})).headers.get('ratelimit-limit');
    expect(await limitOf('/auth/refresh')).not.toBe(await limitOf('/auth/login'));
  });

  it('limits public endpoints', async () => {
    for (const path of ['/azkar', '/qibla?lat=9&lon=38']) expect((await call(path)).headers.get('ratelimit-limit')).toBeTruthy();
  });
});
