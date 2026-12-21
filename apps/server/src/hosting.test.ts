import { createServer, type Server } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { Client } from '@colyseus/sdk';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { LOOKS } from '@fishly/content';
import { ROOM, ROOM_NAME, type ServerMessage } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ACCOUNT_PATH } from './auth/accountRoutes.ts';
import { AUTH_PATH, makeAuth } from './auth/auth.ts';
import { type OpenDatabase, openPostgres } from './db/database.ts';
import { ErrorLog } from './db/ErrorLog.ts';
import { PlayerStore } from './db/PlayerStore.ts';
import { ERRORS_PATH } from './errorRoutes.ts';
import { type GameServer, HEALTH_PATH, startGameServer } from './gameServer.ts';

/**
 * The game as it is hosted: the page's host (Vercel) passes ordinary
 * requests under /game to the game server and cannot carry a live game
 * connection; the game server names its own address, and the browser makes
 * that connection straight to it. Saved to a PostgreSQL server, as Supabase
 * is. If anything still went through the page's host, joining would fail.
 */

let served: PGlite;
let socket: PGLiteSocketServer;
let database: OpenDatabase;
let server: GameServer;
let pageHost: Server;
let page: string;
const codes = new Map<string, string>();

/** A port nothing is using, so the game server can know its own address before it listens. */
async function freePort(): Promise<number> {
  const probe = createNetServer();
  await new Promise<void>((done) => probe.listen(0, '127.0.0.1', done));
  const address = probe.address();
  await new Promise<void>((done) => probe.close(() => done()));
  if (!address || typeof address === 'string') throw new Error('No port');
  return address.port;
}

/**
 * Stands in for Vercel's rewrites in `apps/client/vercel.mjs`: sign-in, the
 * account and error reports keep their path, and the rest of /game goes to
 * the game server's root. Live connections are refused.
 */
function startPageHost(gameServer: string, port: number): Promise<Server> {
  const host = createServer(async (request, response) => {
    const path = request.url ?? '/';
    const keep = ['/game/auth/', '/game/account/', '/game/errors'].some((start) =>
      path.startsWith(start),
    );
    if (!path.startsWith('/game/')) {
      response.writeHead(404).end();
      return;
    }
    const target = `${gameServer}${keep ? path : path.slice('/game'.length)}`;
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const headers = new Headers();
    for (const [name, value] of Object.entries(request.headers)) {
      if (typeof value === 'string' && name !== 'host' && name !== 'connection') {
        headers.set(name, value);
      }
    }
    const answer = await fetch(target, {
      method: request.method ?? 'GET',
      headers,
      ...(chunks.length > 0 && { body: Buffer.concat(chunks) }),
    });
    const out: Record<string, string | string[]> = {};
    answer.headers.forEach((value, name) => {
      if (name !== 'set-cookie' && name !== 'content-encoding' && name !== 'content-length') {
        out[name] = value;
      }
    });
    const cookies = answer.headers.getSetCookie();
    if (cookies.length > 0) out['set-cookie'] = cookies;
    response.writeHead(answer.status, out);
    response.end(Buffer.from(await answer.arrayBuffer()));
  });
  // A live connection asked of the page's host is refused, as on Vercel.
  host.on('upgrade', (_request, upgrade) => upgrade.destroy());
  return new Promise((done) => host.listen(port, '127.0.0.1', () => done(host)));
}

beforeAll(async () => {
  served = new PGlite();
  await served.waitReady;
  socket = new PGLiteSocketServer({ db: served, port: 0, host: '127.0.0.1' });
  await socket.start();
  database = await openPostgres(`postgres://postgres@${socket.getServerConn()}/postgres`);
  const pagePort = await freePort();
  page = `http://127.0.0.1:${pagePort}`;
  const gamePort = await freePort();
  server = await startGameServer({
    port: gamePort,
    store: new PlayerStore(database.db),
    signIn: makeAuth({
      db: database.db,
      baseURL: page,
      secret: 'a-test-secret-that-is-long-enough-0123456789',
      sendCode: async (email, code) => {
        codes.set(email, code);
      },
    }),
    errors: new ErrorLog(database.db),
    publicAddress: `127.0.0.1:${gamePort}`,
  });
  pageHost = await startPageHost(`http://127.0.0.1:${gamePort}`, pagePort);
}, 60_000);

afterAll(async () => {
  pageHost?.close();
  await server?.close();
  await database?.close();
  await socket?.stop();
  await served?.close();
});

/** A browser on the page: it keeps its cookies, and everything goes through the page's host. */
function browser() {
  const cookies = new Map<string, string>();
  const cookie = () => [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  const request = async (path: string, body?: unknown) => {
    const response = await fetch(`${page}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        origin: page,
        cookie: cookie(),
        ...(body !== undefined && { 'content-type': 'application/json' }),
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(';');
      const at = pair?.indexOf('=') ?? -1;
      if (!pair || at < 0) continue;
      cookies.set(pair.slice(0, at), pair.slice(at + 1));
    }
    return response.status;
  };
  return { request, cookie };
}

describe('the hosted game', () => {
  it('answers its health check', async () => {
    const health = await fetch(`http://${socketlessAddress()}${HEALTH_PATH}`);
    expect(health.status).toBe(200);
    expect(await health.text()).toBe('ok');
  });

  it('signs in through the page host and joins with the live connection straight to the game server', async () => {
    const me = browser();
    const send = await me.request(`/game/auth/email-otp/send-verification-otp`, {
      email: 'hosted@example.test',
      type: 'sign-in',
    });
    expect(send).toBe(200);
    const code = codes.get('hosted@example.test');
    expect(code).toBeDefined();
    expect(
      await me.request(`${AUTH_PATH}/sign-in/email-otp`, {
        email: 'hosted@example.test',
        otp: code,
      }),
    ).toBe(200);
    expect(
      await me.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1995-03-03', name: 'Harbour_Kit' }),
    ).toBe(200);
    expect(await me.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting })).toBe(200);

    // The page's Colyseus client asks the page's own address, as in the browser.
    const room = await new Client(`${page}/game`, {
      headers: { cookie: me.cookie() },
    }).joinOrCreate(ROOM_NAME, { look: LOOKS.starting });
    const fishing: ServerMessage[] = [];
    room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
    const end = Date.now() + 5000;
    while (fishing.length === 0 && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    const state = room.state as { players: Map<string, { name: string }> };
    expect(state.players.get(room.sessionId)?.name).toBe('Harbour_Kit');
    expect(fishing[0]).toMatchObject({ type: 'welcome' });
    await room.leave();
  });

  it("keeps the page's error reports, cleaned, and only from the game's own page", async () => {
    const post = (origin: string, message: string) =>
      fetch(`${page}${ERRORS_PATH}`, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ message, place: 'at main.js?player=key', version: 'abc' }),
      });
    expect((await post(page, 'Hosted failure for kit@example.test')).status).toBe(204);
    expect((await post('https://elsewhere.example', 'Not ours')).status).toBe(204);
    const log = new ErrorLog(database.db);
    let rows = await log.recent();
    const end = Date.now() + 3000;
    while (rows.length === 0 && Date.now() < end) {
      await new Promise((r) => setTimeout(r, 20));
      rows = await log.recent();
    }
    expect(rows.map((row) => [row.source, row.message, row.place])).toEqual([
      ['page', 'Hosted failure for [email]', 'at main.js'],
    ]);
  });
});

/** The game server's own address, as it tells browsers. */
function socketlessAddress(): string {
  return `127.0.0.1:${server.port}`;
}
