import type { Application } from 'express';
import express from 'express';
import type { ErrorLog } from './db/ErrorLog.ts';
import { sayFault } from './edge/faults.ts';

/** Where the page sends its errors, on its own address. */
export const ERRORS_PATH = '/game/errors';
/** Reports kept a minute from every page together, so a broken page cannot flood the table. */
const PER_MINUTE = 60;

/**
 * Takes error reports from the game's own page. Each is cleaned before it
 * is kept (see `ErrorLog`); nothing about who sent it is kept, not even the
 * address it came from.
 */
export function addErrorRoutes(
  app: Application,
  options: { log: ErrorLog; trusts: (origin: string | undefined) => boolean },
): void {
  let windowStart = 0;
  let inWindow = 0;
  app.post(ERRORS_PATH, express.json({ limit: '4kb' }), (request, response) => {
    response.status(204).end();
    if (!options.trusts(request.headers.origin)) return;
    const now = Date.now();
    if (now - windowStart > 60_000) {
      windowStart = now;
      inWindow = 0;
    }
    if (++inWindow > PER_MINUTE) return;
    const body: unknown = request.body;
    if (!body || typeof body !== 'object') return;
    const { message, place, version } = body as Record<string, unknown>;
    if (typeof message !== 'string') return;
    options.log
      .record({
        source: 'page',
        message,
        place: typeof place === 'string' ? place : '',
        version: typeof version === 'string' ? version : 'unknown',
      })
      .catch((error: unknown) => sayFault('Keeping an error report failed:', error));
  });
}
