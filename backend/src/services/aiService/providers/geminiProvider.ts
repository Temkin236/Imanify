import { AIMessage, BaseAIProvider, ProviderFailure, ProviderRequest, StreamPart } from './baseProvider.js';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.8-flash';

export class GeminiProvider extends BaseAIProvider {
  readonly name = 'Gemini';

  protected request(messages: AIMessage[], systemPrompt: string): ProviderRequest {
    const system = messages.filter((m) => m.role === 'system').map((m) => m.content);
    return {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:streamGenerateContent?alt=sse`,
      headers: { 'x-goog-api-key': this.apiKey },
      body: {
        // Gemini has no system role inside a conversation, so references go here.
        systemInstruction: { parts: [systemPrompt, ...system].map((text) => ({ text })) },
        contents: messages
          .filter((m) => m.role !== 'system')
          .map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: this.maxTokens, temperature: this.temperature }
      }
    };
  }

  protected failureFor(status: number, body: string): ProviderFailure {
    if (status === 400 && /API_KEY_INVALID|API key not valid/i.test(body)) return 'invalid_key';
    return super.failureFor(status, body);
  }

  protected readPart(event: any): StreamPart | null {
    if (event.promptFeedback?.blockReason) return { finish: 'blocked' };
    const candidate = event.candidates?.[0];
    if (!candidate) return null;
    const text = (candidate.content?.parts ?? [])
      .filter((part: { thought?: boolean }) => !part.thought)
      .map((part: { text?: string }) => part.text ?? '')
      .join('');
    const reason = candidate.finishReason as string | undefined;
    return {
      ...(text && { text }),
      ...(reason && { finish: reason === 'STOP' ? 'stop' as const : reason === 'MAX_TOKENS' ? 'length' as const : 'blocked' as const }),
      ...(event.usageMetadata && { tokens: event.usageMetadata.totalTokenCount as number })
    };
  }
}

export default GeminiProvider;
