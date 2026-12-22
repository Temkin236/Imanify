/**
 * Base AI Provider
 * Every provider streams. A complete answer is the same stream, collected.
 */

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIResponse {
  text: string;
  provider: string;
  tokensUsed: number;
  responseTime: number;
  model: string;
}

export interface StreamPart {
  text?: string;
  tokens?: number;
  /** Set on the last part. "length" means the answer hit the size limit. */
  finish?: 'stop' | 'length' | 'blocked';
}

export type ProviderFailure =
  | 'invalid_key' | 'rate_limited' | 'quota' | 'unavailable' | 'timeout' | 'empty' | 'blocked' | 'interrupted';

/** Carries a reason and a status, never the provider's reply, which could quote the question. */
export class ProviderError extends Error {
  constructor(readonly provider: string, readonly reason: ProviderFailure, readonly status?: number) {
    super(`${provider}: ${reason}${status ? ` (HTTP ${status})` : ''}`);
  }
}

export interface ProviderOptions {
  apiKey: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
  /** Longest wait for the first or the next piece of the answer. */
  idleTimeoutMs?: number;
}

export interface ProviderRequest {
  url: string;
  headers: Record<string, string>;
  body: unknown;
}

const FAILURES: Record<number, ProviderFailure> = {
  401: 'invalid_key', 402: 'quota', 403: 'invalid_key', 408: 'timeout', 429: 'rate_limited', 504: 'timeout'
};

/** The `data:` lines of a server-sent event stream. */
async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split(/\r?\n/);
      buffer = done ? '' : lines.pop()!;
      for (const line of lines) if (line.startsWith('data:')) yield line.slice(5).trim();
      if (done) return;
    }
  } finally {
    // Tells the provider to stop when nobody reads the rest.
    reader.cancel().catch(() => undefined);
  }
}

export abstract class BaseAIProvider {
  abstract readonly name: string;
  readonly model: string;
  protected readonly apiKey: string;
  protected readonly maxTokens: number;
  protected readonly temperature: number;
  private readonly idleTimeoutMs: number;

  constructor(options: ProviderOptions) {
    this.apiKey = options.apiKey;
    this.model = options.model;
    // Reasoning models spend part of this before the first visible word.
    this.maxTokens = options.maxTokens ?? 8192;
    this.temperature = options.temperature ?? 0.4;
    this.idleTimeoutMs = options.idleTimeoutMs ?? 30_000;
  }

  protected abstract request(messages: AIMessage[], systemPrompt: string): ProviderRequest;
  /** Reads one event. Returns null when it holds nothing of interest. */
  protected abstract readPart(event: any): StreamPart | null;

  protected fail(reason: ProviderFailure, status?: number): ProviderError {
    return new ProviderError(this.name, reason, status);
  }

  /** 400 is how some providers report a bad key, so subclasses may look closer. */
  protected failureFor(status: number, _body: string): ProviderFailure {
    return FAILURES[status] ?? 'unavailable';
  }

  /** Yields the answer as it is written. Throws ProviderError when it is not complete. */
  async *stream(messages: AIMessage[], systemPrompt: string, signal?: AbortSignal): AsyncGenerator<StreamPart> {
    const { url, headers, body } = this.request(messages, systemPrompt);
    const idle = new AbortController();
    let timer = setTimeout(() => idle.abort(), this.idleTimeoutMs);
    const stillAlive = () => {
      clearTimeout(timer);
      timer = setTimeout(() => idle.abort(), this.idleTimeoutMs);
    };
    let wrote = false;
    let finish: StreamPart['finish'];

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
        signal: signal ? AbortSignal.any([signal, idle.signal]) : idle.signal
      });
      if (!response.ok || !response.body) {
        const reason = this.failureFor(response.status, await response.text().catch(() => ''));
        throw this.fail(reason, response.status);
      }
      for await (const data of readEvents(response.body)) {
        stillAlive();
        if (!data || data === '[DONE]') continue;
        const part = this.readPart(JSON.parse(data));
        if (!part) continue;
        if (part.text) wrote = true;
        if (part.finish) finish = part.finish;
        yield part;
      }
    } catch (error) {
      if (signal?.aborted || error instanceof ProviderError) throw error;
      if (idle.signal.aborted) throw this.fail('timeout');
      throw this.fail(wrote ? 'interrupted' : 'unavailable');
    } finally {
      clearTimeout(timer);
    }

    if (finish === 'blocked') throw this.fail('blocked');
    if (!wrote) throw this.fail('empty');
    // Without a finish reason the connection closed in the middle of the answer.
    if (!finish) throw this.fail('interrupted');
  }

  async generateResponse(messages: AIMessage[], systemPrompt: string): Promise<AIResponse> {
    const started = Date.now();
    let text = '';
    let tokensUsed = 0;
    for await (const part of this.stream(messages, systemPrompt)) {
      text += part.text ?? '';
      tokensUsed = part.tokens ?? tokensUsed;
    }
    return { text, provider: this.name, tokensUsed, responseTime: Date.now() - started, model: this.model };
  }
}

export default BaseAIProvider;
