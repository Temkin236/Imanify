import { OpenAICompatibleProvider } from './openAICompatibleProvider.js';

export const DEFAULT_OPENROUTER_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';

export class OpenRouterProvider extends OpenAICompatibleProvider {
  readonly name = 'OpenRouter';
  protected readonly url = 'https://openrouter.ai/api/v1/chat/completions';

  protected extraHeaders(): Record<string, string> {
    // Optional. OpenRouter shows these beside the app's usage.
    return { 'X-Title': 'Imanify', ...(process.env.APP_URL && { 'HTTP-Referer': process.env.APP_URL }) };
  }
}

export default OpenRouterProvider;
