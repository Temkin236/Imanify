import 'dotenv/config';
import type { Server } from 'node:http';
import app from './app.js';
import { reportError } from './utils/reportError.js';

const DEFAULT_PORT = Number(process.env.PORT ?? 3000);
// A host sends visitors to one port, so a server on another one would be lost.
const MAX_PORT_ATTEMPTS = process.env.NODE_ENV === 'production' ? 0 : 20;
const NOTICE_MS = 1500;
const SHUTDOWN_MS = 10_000;

let running: Server | undefined;

function listenWithFallback(startPort: number, attempt: number = 0): Promise<void> {
  const port = startPort + attempt;

  return new Promise((resolve, reject) => {
    const server: Server = app.listen(port);

    server.once('listening', () => {
      running = server;
      if (port !== DEFAULT_PORT) {
        console.warn(
          `Port ${DEFAULT_PORT} is in use. Imanify Backend started on port ${port} instead.`
        );
      }

      console.log(`Imanify Backend running on port ${port}`);
      console.log(`Local API:    http://localhost:${port}`);
      console.log(`Health check: http://localhost:${port}/api/health`);
      resolve();
    });

    server.once('error', (error) => {
      if ((error as NodeJS.ErrnoException).code === 'EADDRINUSE' && attempt < MAX_PORT_ATTEMPTS) {
        console.warn(`Port ${port} is in use. Trying port ${port + 1}...`);
        resolve(listenWithFallback(startPort, attempt + 1));
        return;
      }

      reject(error);
    });
  });
}

/** After an error nobody handled, the state is unknown. The host starts a fresh server. */
function crash(area: string, error: unknown): void {
  reportError(area, error);
  setTimeout(() => process.exit(1), NOTICE_MS);
}
process.once('uncaughtException', (error) => crash('server crash', error));
process.once('unhandledRejection', (error) => crash('server crash', error));

/** Lets answers finish before a new version takes over. */
process.once('SIGTERM', () => {
  if (!running) return process.exit(0);
  running.close(() => process.exit(0));
  setTimeout(() => process.exit(0), SHUTDOWN_MS).unref();
});

listenWithFallback(DEFAULT_PORT).catch((error) => crash('server start', error));
