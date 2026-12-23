import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { reportError, scrub } from '../utils/reportError.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many reports' }
});

/**
 * Problems in the browser, sent by the app itself. Anyone can call this, so only
 * known fields are read, each is cut short, and nothing is stored but a log line.
 */
router.post('/', limiter, (req, res) => {
  if (process.env.CLIENT_ERROR_REPORTS?.trim().toLowerCase() === 'off') return void res.status(204).end();
  const body = (req.body ?? {}) as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof body[key] === 'string' ? (body[key] as string).slice(0, max) : undefined);
  const message = text('message', 1000);
  if (!message) return void res.status(400).json({ success: false, error: 'A message is required' });
  const screen = text('screen', 30);
  const release = text('release', 40);
  const errorId = reportError(
    'app',
    { name: text('name', 60), message, stack: text('stack', 4000) },
    { ...(screen && { screen: scrub(screen, 30) }), ...(release && { release: scrub(release, 40) }) }
  );
  res.status(202).json({ success: true, data: { errorId }, timestamp: new Date().toISOString() });
});

export default router;
