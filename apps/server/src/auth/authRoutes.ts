import type { IncomingHttpHeaders } from 'node:http';
import { toNodeHandler } from 'better-auth/node';
import type { Application, Request, Response } from 'express';
import express from 'express';
import { Allowance } from '../edge/Allowance.ts';
import { AUTH_PATH, type Auth } from './auth.ts';

/**
 * Sign-in as the web reaches it. Better Auth answers many more addresses than
 * the game uses, some of which write things about a person that the game
 * promises not to keep, such as a name and a picture. Only these are let through.
 */
const ASKED: ReadonlySet<string> = new Set([
  'GET /get-session',
  'POST /email-otp/send-verification-otp',
  'POST /sign-in/email-otp',
  'POST /sign-in/social',
  'GET /callback/google',
  'GET /callback/discord',
  'GET /error',
  'POST /sign-out',
]);

const MINUTE = 60_000;

export interface AuthRouteOptions {
  auth: Auth;
  /** Told once in a while when more codes are asked for than anybody can want. */
  report?: ((error: unknown, place: string) => void) | undefined;
}

/**
 * Codes cost money and land in somebody's mailbox, and each is a few more
 * guesses at six digits. So one address gets only so many, one place on the web
 * asks for only so many, and there is an end to them altogether.
 */
function codeLimits() {
  return {
    address: [
      new Allowance(5, 15 * MINUTE).shared('codes to an address'),
      new Allowance(20, 24 * 60 * MINUTE).shared('codes to an address in a day'),
    ],
    client: new Allowance(40, 60 * MINUTE).shared('codes for one place'),
    all: new Allowance(400, 60 * MINUTE).shared('codes altogether'),
    /** Whatever else is asked of sign-in from one place. */
    asks: new Allowance(600, 10 * MINUTE),
    told: new Allowance(1, 60 * MINUTE),
  };
}

/**
 * Where on the web a request comes from, as the hosts before us say. It is
 * only ever a key to count by, in memory: it is neither saved nor printed.
 */
export function clientOf(headers: IncomingHttpHeaders, socket?: { remoteAddress?: string }) {
  for (const name of ['x-vercel-forwarded-for', 'x-real-ip', 'x-forwarded-for']) {
    const value = headers[name];
    const first = (Array.isArray(value) ? value[0] : value)?.split(',')[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return socket?.remoteAddress ?? '';
}

export function addAuthRoutes(app: Application, { auth, report }: AuthRouteOptions): void {
  const limits = codeLimits();
  const handle = toNodeHandler(auth);
  const read = express.json({ limit: '4kb' });
  const many = (response: Response): void => {
    response.status(429).json({ problem: 'many' });
  };

  /** Whether one more code may go to this address, asked for from here. */
  const maySend = (request: Request): boolean => {
    const { email } = (request.body ?? {}) as { email?: unknown };
    // Better Auth says what is wrong with anything that is no address.
    if (typeof email !== 'string') return true;
    if (!limits.client.take(clientOf(request.headers, request.socket))) return false;
    const address = email.trim().toLowerCase();
    if (!limits.address.every((one) => one.take(address))) return false;
    if (limits.all.take()) return true;
    if (limits.told.take()) {
      report?.(new Error('More sign-in codes are asked for than an hour allows'), 'sign-in');
    }
    return false;
  };

  app.all(`${AUTH_PATH}/{*rest}`, (request, response, next) => {
    const path = request.path.slice(AUTH_PATH.length);
    if (!ASKED.has(`${request.method} ${path}`)) {
      response.status(404).end();
      return;
    }
    if (!limits.asks.take(clientOf(request.headers, request.socket))) return many(response);
    if (path !== '/email-otp/send-verification-otp') {
      // Better Auth reads the request itself.
      handle(request, response).catch(next);
      return;
    }
    // Read here to see whose address it is; Better Auth takes the body as it was read.
    read(request, response, (error?: unknown) => {
      if (error) return next(error);
      if (!maySend(request)) return many(response);
      handle(request, response).catch(next);
    });
  });
}
