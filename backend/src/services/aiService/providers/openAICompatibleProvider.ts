import { AIMessage, BaseAIProvider, ProviderRequest, StreamPart } from './baseProvider.js';

const FINISH: Record<string, StreamPart['finish']> = { stop: 'stop', length: 'length', content_filter: 'blocked' };

/** The chat completions format that Groq and OpenRouter share. */
export abstract class OpenAICompatibleProvider extends BaseAIProvider {
  protected abstract readonly url: string;

  protected extraHeaders(): Record<string, string> {
    return {};
  }

  protected request(messages: AIMessage[], systemPrompt: string): ProviderRequest {
    return {
      url: this.url,
      headers: { Authorization: `Bearer ${this.apiKey}`, ...this.extraHeaders() },
      body: {
        model: this.model,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        temperature: this.temperature,
        max_tokens: this.maxTokens,
        stream: true,
        stream_options: { include_usage: true }
      }
    };
  }

  protected readPart(event: any): StreamPart | null {
    // OpenRouter reports a failure in the middle of a stream as an ordinary event.
    if (event.error) throw this.fail(this.failureFor(Number(event.error.code), ''), Number(event.error.code) || undefined);
    const choice = event.choices?.[0];
    const tokens = event.usage?.total_tokens as number | undefined;
    if (!choice && tokens === undefined) return null;
    return {
      ...(choice?.delta?.content && { text: choice.delta.content as string }),
      ...(choice?.finish_reason && { finish: FINISH[choice.finish_reason] ?? 'stop' }),
      ...(tokens !== undefined && { tokens })
    };
  }
}
