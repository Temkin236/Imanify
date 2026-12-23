/**
 * Unified AI Service
 * Tries the configured providers in order: Groq, Gemini, OpenRouter.
 *
 * Answers are never cached. Questions here are personal, and a shared cache
 * would keep them in memory and hand one person's answer to another.
 */

import budget from './aiBudget.js';
import config from '../../utils/config.js';
import { AppError } from '../../utils/errors.js';
import type { AIMessage, AIResponse, BaseAIProvider, ProviderFailure, ProviderOptions } from './providers/baseProvider.js';
import { ProviderError } from './providers/baseProvider.js';
import GeminiProvider, { DEFAULT_GEMINI_MODEL } from './providers/geminiProvider.js';
import GroqProvider, { DEFAULT_GROQ_MODEL } from './providers/groqProvider.js';
import OpenRouterProvider, { DEFAULT_OPENROUTER_MODEL } from './providers/openrouterProvider.js';
import promptManager, { type AssistantMode } from './promptManager.js';

export type AnswerEvent =
  | { type: 'text'; text: string }
  | { type: 'end'; provider: string; tokensUsed: number; cutShort: boolean };

export interface ProviderStatus {
  name: string;
  model: string;
  /** What happened the last time this provider was asked. Null before the first question. */
  last: { ok: boolean; reason?: ProviderFailure; at: string } | null;
}

/** A provider that keeps sending a little at a time never looks idle, so the whole answer has a limit too. */
const ANSWER_LIMIT_MS = 120_000;

function configuredProviders(): BaseAIProvider[] {
  const providers: BaseAIProvider[] = [];
  const add = (
    Provider: new (options: ProviderOptions) => BaseAIProvider,
    apiKey: string | undefined, model: string | undefined, fallback: string
  ) => {
    if (apiKey?.trim()) providers.push(new Provider({ apiKey: apiKey.trim(), model: model || fallback }));
  };
  add(GroqProvider, config.get('groqApiKey'), config.get('groqModel'), DEFAULT_GROQ_MODEL);
  add(GeminiProvider, config.get('geminiApiKey'), config.get('geminiModel'), DEFAULT_GEMINI_MODEL);
  add(OpenRouterProvider, config.get('openrouterApiKey'), config.get('openrouterModel'), DEFAULT_OPENROUTER_MODEL);
  return providers;
}

export class UnifiedAIService {
  private readonly last = new Map<string, NonNullable<ProviderStatus['last']>>();

  constructor(
    private readonly providers: BaseAIProvider[] = configuredProviders(),
    private readonly answerLimitMs = ANSWER_LIMIT_MS
  ) {
    console.log(
      providers.length
        ? `[AIService] Providers in order: ${providers.map((p) => `${p.name} (${p.model})`).join(', ')}`
        : '[AIService] No AI key is set. Chat answers from the reference library only.'
    );
  }

  private note(provider: BaseAIProvider, reason?: ProviderFailure): void {
    this.last.set(provider.name, { ok: !reason, ...(reason && { reason }), at: new Date().toISOString() });
  }

  /**
   * Streams one answer. Another provider takes over only while nothing has been
   * sent yet, so two half answers are never joined into one.
   */
  async *streamAnswer(
    messages: AIMessage[],
    mode: AssistantMode = 'general',
    signal?: AbortSignal
  ): AsyncGenerator<AnswerEvent> {
    const systemPrompt = promptManager.getSystemPrompt(mode);
    const tooLong = AbortSignal.timeout(this.answerLimitMs);
    const stop = signal ? AbortSignal.any([signal, tooLong]) : tooLong;
    for (const provider of this.providers) {
      if (tooLong.aborted) break;
      if (!budget.takeRequest()) {
        console.warn('[AIService] The daily limit of AI requests is reached. The reference library answers until tomorrow.');
        break;
      }
      let wrote = false;
      let tokensUsed = 0;
      let cutShort = false;
      try {
        for await (const part of provider.stream(messages, systemPrompt, stop)) {
          tokensUsed = part.tokens ?? tokensUsed;
          cutShort ||= part.finish === 'length';
          if (part.text) {
            wrote = true;
            yield { type: 'text', text: part.text };
          }
        }
        this.note(provider);
        yield { type: 'end', provider: provider.name, tokensUsed, cutShort };
        return;
      } catch (error) {
        if (signal?.aborted) throw error;
        const failure = error instanceof ProviderError ? error : new ProviderError(provider.name, tooLong.aborted ? 'timeout' : 'unavailable');
        this.note(provider, failure.reason);
        console.warn(`[AIService] ${failure.message}`);
        if (wrote) throw failure;
      }
    }
    throw new AppError('No AI provider could answer', 503);
  }

  async generateResponse(messages: AIMessage[], mode: AssistantMode = 'general'): Promise<AIResponse> {
    const started = Date.now();
    let text = '';
    for await (const event of this.streamAnswer(messages, mode)) {
      if (event.type === 'text') text += event.text;
      else {
        const model = this.providers.find((p) => p.name === event.provider)!.model;
        return { text, provider: event.provider, tokensUsed: event.tokensUsed, responseTime: Date.now() - started, model };
      }
    }
    throw new AppError('No AI provider could answer', 503);
  }

  /** Reports past results. It never sends a test question, which would let visitors spend the quota. */
  getStatus(): ProviderStatus[] {
    return this.providers.map((p) => ({ name: p.name, model: p.model, last: this.last.get(p.name) ?? null }));
  }
}

export default new UnifiedAIService();
