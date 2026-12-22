/**
 * Provider and streaming behaviour against scripted provider replies. These
 * prove the handling of each case, not that a real provider answers well. The
 * real check is integration/aiProviders.live.test.ts, which needs a key.
 */
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import app from '../app.js';
import aiService, { UnifiedAIService } from '../services/aiService/aiService.js';
import GeminiProvider from '../services/aiService/providers/geminiProvider.js';
import GroqProvider from '../services/aiService/providers/groqProvider.js';
import OpenRouterProvider from '../services/aiService/providers/openrouterProvider.js';
import type { BaseAIProvider } from '../services/aiService/providers/baseProvider.js';

const realFetch = globalThis.fetch;
const OPTIONS = { apiKey: 'test-key', model: 'test-model', idleTimeoutMs: 200 };
const QUESTION = [{ role: 'user' as const, content: 'السلام عليكم' }];

type Reply = (init: RequestInit) => Response | Promise<Response>;

/** Answers provider hosts from a script and lets local requests through. */
function script(replies: Record<string, Reply>) {
  const seen: Array<{ host: string; body: any; headers: any }> = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const { host } = new URL(url);
    if (host.startsWith('127.0.0.1')) return realFetch(url, init);
    seen.push({ host, body: JSON.parse(init.body as string), headers: init.headers });
    return replies[host](init);
  });
  return seen;
}

/** A stream that sends the pieces as given, then ends, breaks or hangs. */
function sse(pieces: string[], after: 'end' | 'break' | 'hang' = 'end'): Reply {
  return (init) => {
    const encoder = new TextEncoder();
    let i = 0;
    return new Response(new ReadableStream({
      start(controller) {
        init.signal?.addEventListener('abort', () => controller.error(init.signal!.reason));
      },
      async pull(controller) {
        if (i < pieces.length) controller.enqueue(encoder.encode(pieces[i++]));
        else if (after === 'end') controller.close();
        else if (after === 'break') controller.error(new Error('connection reset'));
        else await new Promise(() => undefined);
      }
    }), { status: 200 });
  };
}
const openAI = (text: string, finish: string | null = null) =>
  `data: ${JSON.stringify({ choices: [{ delta: { content: text }, finish_reason: finish }] })}\n\n`;
const status = (code: number, body = '{}'): Reply => () => new Response(body, { status: code });

async function collect(provider: BaseAIProvider) {
  let text = '';
  for await (const part of provider.stream(QUESTION, 'system')) text += part.text ?? '';
  return text;
}

const GROQ = 'api.groq.com';
const GEMINI = 'generativelanguage.googleapis.com';
const OPENROUTER = 'openrouter.ai';

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('AI providers', () => {
  it('reads Arabic and Amharic text split in the middle of a letter', async () => {
    const whole = Buffer.from(openAI('الحمد لله ምስጋና', 'stop'));
    const reply: Reply = () => new Response(new ReadableStream({
      start(controller) {
        for (const byte of whole) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      }
    }));
    const seen = script({ [GROQ]: reply });
    expect(await collect(new GroqProvider(OPTIONS))).toBe('الحمد لله ምስጋና');
    expect(seen[0].body).toMatchObject({ stream: true, model: 'test-model', messages: [{ role: 'system' }, QUESTION[0]] });
  });

  it('reads Gemini streams and leaves out its private reasoning', async () => {
    const seen = script({
      [GEMINI]: sse([
        `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'plan', thought: true }, { text: 'Wa ' }] } }] })}\r\n\r\n`,
        `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: 'alaikum' }] }, finishReason: 'STOP' }], usageMetadata: { totalTokenCount: 9 } })}\r\n\r\n`
      ])
    });
    expect(await new GeminiProvider(OPTIONS).generateResponse([{ role: 'system', content: 'refs' }, ...QUESTION], 'rules'))
      .toMatchObject({ text: 'Wa alaikum', provider: 'Gemini', tokensUsed: 9 });
    expect(seen[0].body.systemInstruction.parts).toEqual([{ text: 'rules' }, { text: 'refs' }]);
    expect(seen[0].body.contents).toHaveLength(1);
  });

  it.each([
    ['an invalid key', status(401), 'invalid_key'],
    ['a rate limit', status(429), 'rate_limited'],
    ['no credit left', status(402), 'quota'],
    ['an outage', status(503), 'unavailable'],
    ['a network failure', () => { throw new TypeError('fetch failed'); }, 'unavailable'],
    ['an empty answer', sse([openAI('', 'stop')]), 'empty'],
    ['a blocked answer', sse([openAI('', 'content_filter')]), 'blocked'],
    ['a stream that ends early', sse([openAI('half')]), 'interrupted'],
    ['a stream that breaks', sse([openAI('half')], 'break'), 'interrupted'],
    ['a stream that hangs', sse([openAI('half')], 'hang'), 'timeout'],
    ['an error inside the stream', sse([openAI('half'), 'data: {"error":{"code":429,"message":"slow down"}}\n\n']), 'rate_limited']
  ] as Array<[string, Reply, string]>)('names the reason for %s', async (_name, reply, reason) => {
    script({ [OPENROUTER]: reply });
    await expect(collect(new OpenRouterProvider(OPTIONS))).rejects.toMatchObject({ reason });
  });

  it('recognises how Gemini reports a bad key', async () => {
    script({ [GEMINI]: status(400, '{"error":{"message":"API key not valid."}}') });
    await expect(collect(new GeminiProvider(OPTIONS))).rejects.toMatchObject({ reason: 'invalid_key' });
  });

  it('never puts the key or the provider\'s reply in the error', async () => {
    script({ [GROQ]: status(500, 'echo of a private question') });
    const error = await collect(new GroqProvider(OPTIONS)).catch((e: Error) => e);
    expect(String(error)).toBe('Error: Groq: unavailable (HTTP 500)');
  });
});

describe('Provider order', () => {
  const service = () => new UnifiedAIService([new GroqProvider(OPTIONS), new GeminiProvider(OPTIONS), new OpenRouterProvider(OPTIONS)]);

  it('moves on when a provider fails before writing anything', async () => {
    const seen = script({ [GROQ]: status(429), [GEMINI]: status(400, 'API_KEY_INVALID'), [OPENROUTER]: sse([openAI('salam', 'stop')]) });
    const ai = service();
    expect(await ai.generateResponse(QUESTION)).toMatchObject({ text: 'salam', provider: 'OpenRouter' });
    expect(seen.map((s) => s.host)).toEqual([GROQ, GEMINI, OPENROUTER]);
    expect(ai.getStatus().map((s) => s.last?.reason ?? 'ok')).toEqual(['rate_limited', 'invalid_key', 'ok']);
  });

  it('never joins two half answers', async () => {
    const seen = script({ [GROQ]: sse([openAI('half a verse')], 'break') });
    await expect(service().generateResponse(QUESTION)).rejects.toMatchObject({ reason: 'interrupted' });
    expect(seen).toHaveLength(1);
  });

  it('asks again each time instead of keeping answers', async () => {
    const seen = script({ [GROQ]: sse([openAI('salam', 'stop')]) });
    const ai = service();
    await ai.generateResponse(QUESTION);
    await ai.generateResponse(QUESTION);
    expect(seen).toHaveLength(2);
  });
});

describe('POST /api/chat/stream', () => {
  let server: Server;
  let base = '';
  let token = '';

  beforeAll(async () => {
    server = createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
    const res = await realFetch(`${base}/auth/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: `stream_${Date.now()}@example.com`, password: 'long-enough-1' })
    });
    token = ((await res.json()) as any).data.token;
  });
  afterAll(() => new Promise<void>((resolve) => { server.close(() => resolve()); }));

  const ask = (body: object, signal?: AbortSignal, auth = token) => realFetch(`${base}/chat/stream`, {
    method: 'POST', signal, body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) }
  });
  const events = (text: string) => text.trim().split('\n\n').map((block) => {
    const [, name, data] = block.match(/^event: (\w+)\ndata: (.*)$/)!;
    return { name, data: JSON.parse(data) };
  });
  const saved = async (id: string) => {
    const res = await realFetch(`${base}/chat/conversation/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    return ((await res.json()) as any).data.messages.map((m: any) => m.content) as string[];
  };
  const useProvider = () =>
    vi.spyOn(aiService, 'streamAnswer').mockImplementation(
      UnifiedAIService.prototype.streamAnswer.bind(new UnifiedAIService([new GroqProvider(OPTIONS)])));

  it('streams the answer, flags citations it was not given, and saves the conversation', async () => {
    useProvider();
    script({ [GROQ]: sse([openAI('Read Quran 13:28 '), openAI('and Sahih Muslim 9999.', 'stop')]) });
    const res = await ask({ message: 'I feel anxious', conversationId: 'stream-full-1' });
    expect(res.headers.get('content-type')).toContain('text/event-stream');
    expect(res.headers.get('cache-control')).toContain('no-store');
    const got = events(await res.text());
    expect(got.map((e) => e.name)).toEqual(['text', 'text', 'done']);
    expect(got[2].data).toMatchObject({ provider: 'Groq', fallback: false, cutShort: false, unverifiedCitations: ['Sahih Muslim 9999'] });
    expect(got[2].data.sources.quran.length).toBeGreaterThan(0);
    expect(await saved('stream-full-1')).toEqual(['I feel anxious', 'Read Quran 13:28 and Sahih Muslim 9999.']);
  });

  it('says so when the answer comes from the reference library', async () => {
    useProvider();
    script({ [GROQ]: status(401) });
    const got = events(await (await ask({ message: 'How do I fix my bicycle chain?', conversationId: 'stream-fallback' })).text());
    expect(got[0].data.text).toContain('No reliable source found');
    expect(got[1].data).toMatchObject({ fallback: true });
  });

  it('reports an interrupted answer and does not save it', async () => {
    useProvider();
    script({ [GROQ]: sse([openAI('half')], 'break') });
    const got = events(await (await ask({ message: 'What is zakat?', conversationId: 'stream-broken' })).text());
    expect(got.map((e) => e.name)).toEqual(['text', 'error']);
    expect(await saved('stream-broken')).toEqual([]);
  });

  it('stops the provider when the reader leaves, and keeps what was shown', async () => {
    useProvider();
    let stopped = false;
    script({ [GROQ]: (init) => {
      init.signal!.addEventListener('abort', () => { stopped = true; });
      return sse([openAI('shown so far')], 'hang')(init);
    } });
    const reader = new AbortController();
    const res = await ask({ message: 'Tell me about sabr', conversationId: 'stream-stopped' }, reader.signal);
    await res.body!.getReader().read();
    reader.abort();
    await vi.waitFor(async () => expect(await saved('stream-stopped')).toEqual(['Tell me about sabr', 'shown so far']));
    expect(stopped).toBe(true);
  });

  it('answers problems before the stream as ordinary JSON errors', async () => {
    expect((await ask({ message: 'hi', conversationId: 'stream-anon-1' }, undefined, '')).status).toBe(401);
    expect((await ask({ message: ' ', conversationId: 'stream-empty-1' })).status).toBe(400);
    expect((await ask({ message: 'hi', conversationId: 'x' })).status).toBe(400);
    expect((await ask({ message: 'hi', conversationId: 'stream-mode-1', mode: 'toString' })).status).toBe(400);
  });
});
