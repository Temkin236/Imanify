import { randomUUID } from 'node:crypto';

/**
 * Error reports. Each one is a single JSON line in the server log, with a short id
 * that the person also gets, so "error 3f9a12bc" can be looked up.
 *
 * A report holds what broke and where. It never holds request bodies, headers,
 * questions, answers, notes, email addresses or tokens. Set ERROR_WEBHOOK_URL to
 * also receive a short notice, for example in a Slack or Discord channel.
 */
export interface ErrorDetails {
  method?: string;
  route?: string;
  status?: number;
  /** Which app screen, for reports sent by the browser. */
  screen?: string;
  release?: string;
}

const SECRETS: Array<[RegExp, string]> = [
  [/[^\s@"'<>()=]+@[^\s@"'<>()]+\.[^\s@"'<>()]+/g, '[email]'],
  [/eyJ[\w-]+\.[\w-]+(\.[\w-]*)?/g, '[token]'],
  [/\b(bearer|basic)\s+[\w.~+/=-]+/gi, '$1 [token]'],
  [/\b([\w-]*(?:password|passwd|token|secret|api[_-]?key|authorization|cookie))(["']?\s*[:=]\s*)["']?[^\s,;&"'}]+["']?/gi, '$1$2[removed]'],
  [/\?[^\s"')#:]+/g, '?[query]'],
  [/#[^\s"')]*=[^\s"')]*/g, '#[fragment]'],
  [/\b[\w-]{32,}\b/g, '[id]']
];

/** Longer quoted text is likely to be something a person wrote. */
const hideQuotes = (text: string) =>
  text.replace(/"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`/g, (quote) => (quote.length > 26 ? '"[text]"' : quote));

export function scrub(text: string, max = 300): string {
  return SECRETS.reduce((clean, [pattern, replacement]) => clean.replace(pattern, replacement), hideQuotes(text.slice(0, 4000))).slice(0, max);
}

/** Only the lines that name code, because the first lines repeat the message. */
const frames = (stack: string) =>
  stack.split('\n').filter((line) => /^\s*at |@.*:\d+/.test(line)).slice(0, 8).map((line) => scrub(line.trim(), 200));

const NOTICES_PER_HOUR = 20;
const REPEAT_AFTER_MS = 10 * 60_000;
const lastNotice = new Map<string, number>();
let notices: number[] = [];

async function notify(report: { id: string; area: string; name: string; message: string } & ErrorDetails): Promise<void> {
  const url = process.env.ERROR_WEBHOOK_URL?.trim();
  if (!url) return;
  const now = Date.now();
  const kind = `${report.area} ${report.name} ${report.message}`;
  notices = notices.filter((at) => now - at < 3_600_000);
  if (notices.length >= NOTICES_PER_HOUR || now - (lastNotice.get(kind) ?? -Infinity) < REPEAT_AFTER_MS) return;
  notices.push(now);
  if (lastNotice.size > 200) lastNotice.clear();
  lastNotice.set(kind, now);
  const where = report.route ?? report.screen;
  const text = `Imanify error ${report.id}: ${report.area}${where ? ` (${where})` : ''}: ${report.name}: ${report.message}`;
  try {
    // Slack reads "text" and Discord reads "content".
    await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, content: text }), signal: AbortSignal.timeout(5000)
    });
  } catch {
    // The address itself is a secret, so nothing about it is logged.
    console.warn('[Errors] The error notice could not be delivered.');
  }
}

/** Writes the report and returns its id. Never throws. */
export function reportError(area: string, error: unknown, details: ErrorDetails = {}): string {
  const id = randomUUID().slice(0, 8);
  const { name, message, stack, code } = (error && typeof error === 'object' ? error : { message: String(error) }) as
    { name?: unknown; message?: unknown; stack?: unknown; code?: unknown };
  const report = {
    level: 'error',
    id,
    at: new Date().toISOString(),
    area,
    name: scrub(String(name ?? 'Error'), 60),
    // A failed JSON parse quotes the text that it could not read.
    message: name === 'SyntaxError' ? 'Unreadable data' : scrub(String(message ?? 'Unknown')),
    ...(typeof code === 'string' && { code: scrub(code, 40) }),
    ...details,
    stack: typeof stack === 'string' ? frames(stack) : []
  };
  console.error(JSON.stringify(report));
  void notify(report);
  return id;
}
