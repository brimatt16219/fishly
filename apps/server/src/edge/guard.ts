import type { IncomingMessage, RequestListener, Server, ServerResponse } from 'node:http';
import type { Duplex } from 'node:stream';
import { matchMaker } from '@colyseus/core';

/**
 * What stands before every answer of the game server (task 5.38), whoever
 * gives it: Colyseus, Better Auth or our own routes. None of the first two
 * looks at how much it is sent.
 */

/** The most anybody has reason to send in one request: the owner's page sends up to 16 kB. */
export const MOST_BYTES = 32 * 1024;

/** On every answer. The owner's page sets its own, stricter where they differ. */
const HEADERS: Readonly<Record<string, string>> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
};

/**
 * Lets no other site read what the server answers. Colyseus tells every site
 * that it may, sign-in and all; our page asks on its own address and needs no
 * such leave.
 */
export function closeToOtherSites(): void {
  matchMaker.controller.DEFAULT_CORS_HEADERS = {} as never;
  matchMaker.controller.getCorsHeaders = () => ({});
}

/** Puts the guard before whatever listens for requests now. Call it once all of that is in place. */
export function guard(server: Server): void {
  const behind = server.listeners('request') as RequestListener[];
  server.removeAllListeners('request');
  server.on('request', (request, response) => {
    for (const [name, value] of Object.entries(HEADERS)) response.setHeader(name, value);
    if (!makesSense(request)) {
      response.writeHead(400, { Connection: 'close' }).end();
      return;
    }
    if (tooLarge(request, response)) return;
    for (const listener of behind) listener.call(server, request, response);
  });
  // The live game connections, which come in another way.
  const upgrades = server.listeners('upgrade') as Parameters<typeof server.on>[1][];
  server.removeAllListeners('upgrade');
  server.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    if (makesSense(request)) for (const run of upgrades) run.call(server, request, socket, head);
    else socket.destroy();
  });
}

/**
 * Whether a request names an address at all. Colyseus takes that for granted,
 * and what it throws otherwise is caught by nobody: the request would hang,
 * and a server that watches for no such thing would stop.
 */
function makesSense({ headers, url = '' }: IncomingMessage): boolean {
  if (!url.startsWith('/')) return false;
  try {
    new URL(`http://${headers.host}${url}`);
    decodeURIComponent(url.split('?')[0] ?? '');
    return true;
  } catch {
    return false;
  }
}

/** Turns away what says it is too large, and cuts off what turns out to be. */
function tooLarge(request: IncomingMessage, response: ServerResponse): boolean {
  if (Number(request.headers['content-length'] ?? 0) > MOST_BYTES) {
    response.writeHead(413, { Connection: 'close' }).end();
    return true;
  }
  // Node hands each piece of a body over with `push`: whoever reads it later is not disturbed.
  const { push } = request;
  let bytes = 0;
  request.push = (piece: unknown, encoding?: BufferEncoding): boolean => {
    bytes += (piece as Buffer | null)?.length ?? 0;
    if (bytes <= MOST_BYTES) return push.call(request, piece, encoding);
    request.destroy();
    return false;
  };
  return false;
}
