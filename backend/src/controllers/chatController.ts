/**
 * Enhanced Chat Controller
 * Manages chat endpoints and integrates all services
 */

import { NextFunction, Response } from 'express';
import { CustomRequest, ApiResponse } from '../types.js';
import chatService, { ChatSession } from '../services/chat/chatService.js';
import aiService from '../services/aiService/aiService.js';
import { getUserDataStore } from '../services/userData/index.js';
import { AppError } from '../utils/errors.js';
import type { ReferenceLookupResult } from '../services/islamicReferenceService.js';
import type { AssistantMode } from '../services/aiService/promptManager.js';

interface ChatRequestBody {
  message: string;
  conversationId: string;
  mode?: AssistantMode;
}

const CONVERSATION_ID = /^[A-Za-z0-9_-]{8,80}$/;
const CONTEXT_MESSAGES = 10;

function readConversationId(value: unknown): string {
  if (typeof value !== 'string' || !CONVERSATION_ID.test(value)) {
    throw new AppError('A valid conversation ID is required', 400);
  }
  return value;
}

interface ChatResponseData {
  response: string;
  provider: string;
  tokensUsed: number;
  responseTime: number;
  sources: ReferenceLookupResult;
  unverifiedCitations: string[];
  mode: AssistantMode;
}

/**
 * Send chat message and get AI response
 * POST /api/chat/send
 */
export async function sendMessage(
  req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { message, mode = 'islamic' } = req.body as ChatRequestBody;

    if (!message || typeof message !== 'string' || !message.trim()) {
      throw new AppError('Message is required', 400);
    }
    if (message.length > 5000) {
      throw new AppError('Message is too long (max 5000 characters)', 400);
    }
    const conversationId = readConversationId(req.body.conversationId);
    const effectiveUserId = req.user!.id;

    // Create session
    const session: ChatSession = {
      userId: effectiveUserId,
      conversationId,
      mode,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    // Validate session
    if (!chatService.validateSession(session)) {
      throw new AppError('Invalid session configuration', 400);
    }

    const store = getUserDataStore(req);
    await store.ensureConversation(conversationId, mode, message.trim().slice(0, 80));
    const history = await store.listMessages(conversationId);

    const result = await chatService.processMessage(
      message.trim(),
      session,
      history.slice(-CONTEXT_MESSAGES).map((m) => ({
        role: m.role, content: m.content, timestamp: Date.parse(m.createdAt)
      }))
    );

    if (!result.success || !result.data) {
      throw new AppError(result.error || 'Failed to generate response', 503);
    }

    await store.appendMessages(conversationId, [
      { role: 'user', content: message.trim() },
      { role: 'assistant', content: result.data.response, provider: result.data.provider }
    ]);

    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        response: result.data.response,
        provider: result.data.provider,
        tokensUsed: result.data.tokensUsed,
        responseTime: result.data.responseTime,
        sources: result.data.sources,
        unverifiedCitations: result.data.unverifiedCitations,
        mode
      } as ChatResponseData,
      timestamp: new Date().toISOString()
    } as ApiResponse<ChatResponseData>);
  } catch (error) {
    next(error);
  }
}

/**
 * Get available assistant modes
 * GET /api/chat/modes
 */
export async function getAssistantModes(
  _req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const modes = chatService.getAvailableModes();
    const modesWithDescriptions = modes.map((mode) => ({
      id: mode,
      name: mode.charAt(0).toUpperCase() + mode.slice(1),
      description: chatService.getModeDescription(mode)
    }));

    res.json({
      success: true,
      data: modesWithDescriptions,
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * Get AI service health status
 * GET /api/chat/health
 */
export async function getHealth(
  _req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = await aiService.getStatus();

    res.json({
      success: true,
      data: {
        status: status.providers.some((p) => p.available)
          ? 'healthy'
          : 'degraded',
        providers: status.providers,
        cacheSize: status.cacheSize,
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * Batch send multiple messages
 * POST /api/chat/batch
 */
export async function batchSendMessages(
  req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { messages, conversationId, mode = 'general' } = req.body as {
      messages: string[];
      conversationId: string;
      mode?: AssistantMode;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      throw new AppError('Messages array is required and must not be empty', 400);
    }

    if (messages.length > 10) {
      throw new AppError('Batch size limited to 10 messages', 400);
    }

    const effectiveUserId = req.user!.id;

    const session: ChatSession = {
      userId: effectiveUserId,
      conversationId,
      mode,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const results = await Promise.all(
      messages.map((msg) => chatService.processMessage(msg, session, []))
    );

    res.json({
      success: true,
      data: results.map((r) => r.data || { error: r.error }),
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * List the signed-in user's conversations, newest first
 * GET /api/chat/conversations
 */
export async function listConversations(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await getUserDataStore(req).listConversations();
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data, timestamp: new Date().toISOString() } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * Get the messages of one conversation
 * GET /api/chat/conversation/:conversationId
 */
export async function getConversationHistory(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversationId = readConversationId(req.params.conversationId);
    const messages = await getUserDataStore(req).listMessages(conversationId);
    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: { conversationId, messages, totalMessages: messages.length },
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * Summarise one conversation from its latest questions
 * GET /api/chat/conversation/:conversationId/summary
 */
export async function getConversationSummary(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversationId = readConversationId(req.params.conversationId);
    const messages = await getUserDataStore(req).listMessages(conversationId);
    const times = messages.map((m) => Date.parse(m.createdAt));
    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: {
        conversationId,
        summary: chatService.summarizeConversation(
          messages.map((m) => ({ role: m.role, content: m.content, timestamp: Date.parse(m.createdAt) }))
        ),
        messageCount: messages.length,
        duration: times.length ? times[times.length - 1] - times[0] : 0
      },
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}

/**
 * Delete a conversation and its messages
 * DELETE /api/chat/conversation/:conversationId
 */
export async function deleteConversation(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const conversationId = readConversationId(req.params.conversationId);
    const deleted = await getUserDataStore(req).deleteConversation(conversationId);
    if (!deleted) throw new AppError('Conversation not found', 404);
    res.json({
      success: true,
      data: { conversationId, deleted },
      timestamp: new Date().toISOString()
    } as ApiResponse<object>);
  } catch (error) {
    next(error);
  }
}
