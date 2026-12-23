import { Router } from 'express';
import {
  sendMessage,
  streamMessage,
  getAssistantModes,
  getHealth,
  batchSendMessages,
  listConversations,
  getConversationHistory,
  getConversationSummary,
  deleteConversation
} from '../controllers/chatController.js';
import { readBearerToken, requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * Chat endpoints
 */

// Send single message
router.post('/send', requireAuth, sendMessage);

// Send a message and stream the answer
router.post('/stream', requireAuth, streamMessage);

// Send batch messages
router.post('/batch', requireAuth, batchSendMessages);

// Get available assistant modes
router.get('/modes', getAssistantModes);

// Health check. A token is optional, but a wrong one is refused.
router.get('/health', (req, res, next) => (readBearerToken(req) ? requireAuth(req, res, next) : next()), getHealth);

/**
 * Conversation endpoints
 */

// List conversations
router.get('/conversations', requireAuth, listConversations);

// Get conversation history
router.get('/conversation/:conversationId', requireAuth, getConversationHistory);

// Get conversation summary
router.get('/conversation/:conversationId/summary', requireAuth, getConversationSummary);

// Delete conversation
router.delete('/conversation/:conversationId', requireAuth, deleteConversation);

export default router;
