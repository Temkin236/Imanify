/**
 * Chat Service
 * Handles conversation management, context, and message processing
 */

import aiService from '../aiService/aiService.js';
import type { AIMessage } from '../aiService/providers/baseProvider.js';
import type { AssistantMode } from '../aiService/promptManager.js';
import promptManager from '../aiService/promptManager.js';
import ragService from '../ragService.js';
import { generateIslamicFallback } from './islamicFallback.js';
import islamicRefService, { type ReferenceLookupResult } from '../islamicReferenceService.js';
import { findUnverifiedCitations } from '../citationCheck.js';
import type { RagContextResult } from '../../types.js';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  tokenCount?: number;
}

export interface ChatSession {
  userId: string;
  conversationId: string;
  mode: AssistantMode;
  messages: ChatMessage[];
  summary?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ChatAnswer {
  response: string;
  provider: string;
  tokensUsed: number;
  responseTime: number;
  /** True when no AI could answer and this text comes from the reference library. */
  fallback: boolean;
  /** True when the AI reached its length limit before it was finished. */
  cutShort: boolean;
  /** Curated references that were matched to the question. */
  sources: ReferenceLookupResult;
  /** Citations in the answer that did not come from those references. */
  unverifiedCitations: string[];
}

export type ChatEvent = { type: 'text'; text: string } | { type: 'done'; answer: ChatAnswer };

export interface ChatServiceResponse {
  success: boolean;
  data?: ChatAnswer;
  error?: string;
}

class ChatService {
  private maxContextMessages = 10;
  private maxTokensPerRequest = 4000;

  /**
   * Streams an answer, then its sources and any citations that need checking.
   * When no provider can answer, the reference library does, and says so.
   * Throws when an answer breaks off in the middle or the reader has left.
   */
  async *streamMessage(
    userMessage: string,
    session: ChatSession,
    contextMessages: ChatMessage[] = [],
    signal?: AbortSignal
  ): AsyncGenerator<ChatEvent> {
    const started = Date.now();
    const grounded = session.mode === 'islamic' || session.mode === 'general';
    const ragContext = grounded ? await ragService.getContext(userMessage) : null;
    const sources: ReferenceLookupResult = grounded
      ? islamicRefService.lookupReferences(userMessage)
      : { quran: [], hadith: [] };
    const messages = this.buildContextMessages(contextMessages, userMessage, session.mode, ragContext);
    const answer: ChatAnswer = {
      response: '', provider: '', tokensUsed: 0, responseTime: 0, fallback: false, cutShort: false,
      sources, unverifiedCitations: []
    };

    try {
      for await (const event of aiService.streamAnswer(messages, session.mode, signal)) {
        if (event.type === 'text') {
          answer.response += event.text;
          yield event;
        } else {
          Object.assign(answer, { provider: event.provider, tokensUsed: event.tokensUsed, cutShort: event.cutShort });
        }
      }
      answer.unverifiedCitations = findUnverifiedCitations(answer.response, sources);
    } catch (error) {
      if (signal?.aborted || answer.response) throw error;
      answer.response = await generateIslamicFallback(userMessage);
      answer.provider = 'Islamic Knowledge Base';
      answer.fallback = true;
      yield { type: 'text', text: answer.response };
    }
    answer.responseTime = Date.now() - started;
    yield { type: 'done', answer };
  }

  /**
   * Process a message and return the whole answer at once
   */
  async processMessage(
    userMessage: string,
    session: ChatSession,
    contextMessages: ChatMessage[] = []
  ): Promise<ChatServiceResponse> {
    if (!userMessage?.trim()) return { success: false, error: 'Message cannot be empty' };
    if (userMessage.length > 5000) return { success: false, error: 'Message is too long (max 5000 characters)' };
    try {
      for await (const event of this.streamMessage(userMessage, session, contextMessages)) {
        if (event.type === 'done') return { success: true, data: event.answer };
      }
    } catch (error) {
      console.error('[ChatService] Answer failed:', error instanceof Error ? error.message : 'Unknown error');
    }
    return { success: false, error: 'The assistant could not finish its answer. Please try again.' };
  }

  /**
   * Build optimized context messages for AI
   */
  private buildContextMessages(
    contextMessages: ChatMessage[],
    userMessage: string,
    _mode: AssistantMode,
    ragContext?: RagContextResult | null
  ): AIMessage[] {
    const result: AIMessage[] = [];

    // Inject verified Quran + Hadith references for Islamic responses
    if (ragContext && (ragContext.quran.length > 0 || ragContext.hadith?.length || ragContext.azkar.length > 0)) {
      const verified = islamicRefService.lookupReferences(userMessage);
      const verifiedBlock = islamicRefService.formatReferencesForAI(verified);

      const contextParts: string[] = [verifiedBlock];

      if (ragContext.azkar.length > 0) {
        contextParts.push('\n--- RELATED AZKAR (source not checked, so say that if you mention one) ---');
        for (const a of ragContext.azkar) {
          contextParts.push(`Dhikr: ${a.arabic} — ${a.translation_en}`);
        }
      }

      result.push({ role: 'system', content: contextParts.join('\n') });
    }

    // Add context messages (limited to max context)
    const messagesToInclude = contextMessages.slice(
      -this.maxContextMessages
    );

    for (const msg of messagesToInclude) {
      result.push({
        role: msg.role,
        content: msg.content
      });
    }

    // Add current user message
    result.push({
      role: 'user',
      content: userMessage
    });

    return result;
  }

  /**
   * Summarize conversation for context when it gets too long
   */
  summarizeConversation(messages: ChatMessage[]): string {
    const recentMessages = messages.slice(-5);
    const summary = recentMessages
      .filter((m) => m.role === 'user')
      .map((m) => m.content)
      .join(' → ');

    return summary.substring(0, 200);
  }

  /**
   * Validate conversation session
   */
  validateSession(session: ChatSession): boolean {
    if (!session.userId || !session.conversationId) {
      return false;
    }

    const validModes: AssistantMode[] = promptManager.getAvailableModes();
    if (!validModes.includes(session.mode)) {
      return false;
    }

    return true;
  }

  /**
   * Get token estimate for message
   */
  estimateTokens(text: string): number {
    // Rough estimation: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }

  /**
   * Check if context needs summarization
   */
  shouldSummarize(messages: ChatMessage[]): boolean {
    const totalTokens = messages.reduce(
      (sum, msg) => sum + (msg.tokenCount || this.estimateTokens(msg.content)),
      0
    );

    return totalTokens > this.maxTokensPerRequest * 0.8;
  }

  /**
   * Get available assistant modes
   */
  getAvailableModes(): AssistantMode[] {
    return promptManager.getAvailableModes();
  }

  /**
   * Get mode description
   */
  getModeDescription(mode: AssistantMode): string {
    const descriptions: Record<AssistantMode, string> = {
      islamic:
        'Islamic Knowledge Assistant - Answers based on Quran and Hadith',
      student:
        'Student Productivity Assistant - Learning support and time management',
      coder: 'Senior Software Engineer - Code review and technical guidance',
      general: 'General Knowledge Assistant - Friendly and informative',
      productivity: 'Productivity Coach - Goal setting and workflow optimization'
    };

    return descriptions[mode] || descriptions.general;
  }
}

export default new ChatService();
