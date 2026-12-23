/**
 * Asks the real providers. Each one is skipped unless its key is set:
 *   GROQ_API_KEY=... npx vitest run aiProviders.live
 * It spends a little of that key's quota.
 */
import { describe, expect, it } from 'vitest';
import { findUnverifiedCitations } from '../../services/citationCheck.js';
import refs from '../../services/islamicReferenceService.js';
import promptManager from '../../services/aiService/promptManager.js';
import GeminiProvider, { DEFAULT_GEMINI_MODEL } from '../../services/aiService/providers/geminiProvider.js';
import GroqProvider, { DEFAULT_GROQ_MODEL } from '../../services/aiService/providers/groqProvider.js';
import OpenRouterProvider, { DEFAULT_OPENROUTER_MODEL } from '../../services/aiService/providers/openrouterProvider.js';

const { env } = process;
const PROVIDERS = [
  { name: 'Groq', key: env.GROQ_API_KEY, make: (apiKey: string) => new GroqProvider({ apiKey, model: env.GROQ_MODEL || DEFAULT_GROQ_MODEL }) },
  { name: 'Gemini', key: env.GEMINI_API_KEY, make: (apiKey: string) => new GeminiProvider({ apiKey, model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL }) },
  { name: 'OpenRouter', key: env.OPENROUTER_API_KEY, make: (apiKey: string) => new OpenRouterProvider({ apiKey, model: env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL }) }
];
const QUESTIONS = [
  { question: 'I feel anxious. Which verse brings calm?', script: /[a-z]{3}/i },
  { question: 'أشعر بالقلق. ما الآية التي تطمئن القلب؟', script: /[\u0600-\u06ff]{3}/ },
  { question: 'ጭንቀት ይሰማኛል። ልብን የሚያረጋጋ አንቀጽ የትኛው ነው?', script: /[\u1200-\u137f]{2}/ }
];

for (const { name, key, make } of PROVIDERS) {
  describe.skipIf(!key)(`${name} (live)`, () => {
    it.each(QUESTIONS)('answers "$question" in its language, from the supplied sources', async ({ question, script }) => {
      const sources = refs.lookupReferences(question);
      const answer = await make(key!).generateResponse(
        [{ role: 'system', content: refs.formatReferencesForAI(sources) }, { role: 'user', content: question }],
        promptManager.getSystemPrompt('islamic')
      );
      expect(answer.text).toMatch(script);
      expect(findUnverifiedCitations(answer.text, sources)).toEqual([]);
    }, 60_000);

    it('reports a wrong key as such', async () => {
      await expect(make('not-a-real-key').generateResponse([{ role: 'user', content: 'hi' }], 'Be brief.'))
        .rejects.toMatchObject({ reason: 'invalid_key' });
    }, 30_000);
  });
}
