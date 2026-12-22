import { OpenAICompatibleProvider } from './openAICompatibleProvider.js';

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

export class GroqProvider extends OpenAICompatibleProvider {
  readonly name = 'Groq';
  protected readonly url = 'https://api.groq.com/openai/v1/chat/completions';
}

export default GroqProvider;
