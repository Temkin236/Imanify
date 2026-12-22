/**
 * Enhanced Chat Controller
 * Manages chat endpoints and integrates all services
 */

import { NextFunction, Response } from 'express';
import { CustomRequest, ApiResponse } from '../types.js';
import chatService, { ChatAnswer, ChatSession } from '../services/chat/chatService.js';
import aiService from '../services/aiService/aiService.js';
import { getUserDataStore } from '../services/userData/index.js';
import { AppError } from '../utils/errors.js';
import type { AssistantMode } from '../services/aiService/promptManager.js';

const CONVERSATION_ID = /^[A-Za-z0-9_-]{8,80}$/;
const CONTEXT_MESSAGES = 10;

function readConversationId(value: unknown): string {
  if (typeof value !== 'string' || !CONVERSATION_ID.test(value)) {
    throw new AppError('A valid conversation ID is required', 400);
  }
  return value;
}

/** Checks the question, opens the conversation and loads what was said before. */
async function openChat(req: CustomRequest) {
  const { message, mode = 'islamic' } = (req.body ?? {}) as { message?: unknown; mode?: AssistantMode };
  if (typeof message !== 'string' || !message.trim()) throw new AppError('Message is required', 400);
  if (message.length > 5000) throw new AppError('Message is too long (max 5000 characters)', 400);
  const conversationId = readConversationId(req.body.conversationId);
  const question = message.trim();

  const session: ChatSession = {
    userId: req.user!.id, conversationId, mode, messages: [], createdAt: Date.now(), updatedAt: Date.now()
  };
  if (!chatService.validateSession(session)) throw new AppError('Invalid session configuration', 400);

  const store = getUserDataStore(req);
  await store.ensureConversation(conversationId, mode, question.slice(0, 80));
  const history = (await store.listMessages(conversationId)).slice(-CONTEXT_MESSAGES).map((m) => ({
    role: m.role, content: m.content, timestamp: Date.parse(m.createdAt)
  }));
  const save = (response: string, provider: string | null) => store.appendMessages(conversationId, [
    { role: 'user', content: question },
    { role: 'assistant', content: response, provider }
  ]);
  return { question, session, history, mode, save };
}

/**
 * Send chat message and get the whole answer
 * POST /api/chat/send
 */
export async function sendMessage(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { question, session, history, mode, save } = await openChat(req);
    const result = await chatService.processMessage(question, session, history);
    if (!result.success || !result.data) throw new AppError(result.error || 'Failed to generate response', 503);
    await save(result.data.response, result.data.provider);

    res.set('Cache-Control', 'no-store');
    res.json({
      success: true,
      data: { ...result.data, mode },
      timestamp: new Date().toISOString()
    } as ApiResponse<ChatAnswer & { mode: AssistantMode }>);
  } catch (error) {
    next(error);
  }
}

/**
 * Send chat message and read the answer as it is written
 * POST /api/chat/stream
 *
 * Server-sent events: any number of `text`, then one `done` or one `error`.
 * Closing the connection stops the AI provider too.
 */
export async function streamMessage(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  const reader = new AbortController();
  res.on('close', () => { if (!res.writableEnded) reader.abort(); });
  let written = '';
  let chat: Awaited<ReturnType<typeof openChat>>;
  try {
    chat = await openChat(req);
  } catch (error) {
    return next(error); // Nothing was sent yet, so this is an ordinary JSON error.
  }

  const send = (event: string, data: object) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no'
  });
  res.flushHeaders();

  try {
    for await (const event of chatService.streamMessage(chat.question, chat.session, chat.history, reader.signal)) {
      if (event.type === 'text') {
        written += event.text;
        send('text', { text: event.text });
      } else {
        const { response, ...details } = event.answer;
        await chat.save(response, details.provider);
        send('done', { ...details, mode: chat.mode });
      }
    }
  } catch (error) {
    if (reader.signal.aborted) {
      // The person pressed stop. What they saw is kept, so the history matches it.
      if (written.trim()) await chat.save(written, null).catch(() => undefined);
    } else {
      console.error('[Chat] Stream failed:', error instanceof Error ? error.message : 'Unknown error');
      send('error', { message: error instanceof AppError ? error.message : 'The answer was interrupted. Please try again.' });
    }
  }
  res.end();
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
 * Which AI providers are set up, and how their last answer went
 * GET /api/chat/health
 */
export async function getHealth(
  _req: CustomRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const providers = aiService.getStatus();
    res.json({
      success: true,
      data: { status: providers.length ? 'configured' : 'library-only', providers },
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
