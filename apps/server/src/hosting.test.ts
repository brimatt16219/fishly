import { readFileSync } from 'node:fs';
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
import { type GameServer, startGameServer } from './gameServer.ts';
import { FULLNESS_PATH, HEALTH_PATH } from './many/health.ts';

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

interface PageRoute {
  src: string;
  headers?: Record<string, string>;
  dest?: string;
  env?: string[];
}

/** The routes Vercel is given, read from the file it is given. */
const PAGE_ROUTES = (
  JSON.parse(readFileSync(new URL('../../client/vercel.json', import.meta.url), 'utf8')) as {
    routes: PageRoute[];
  }
).routes;

/**
 * Where Vercel sends a request, by the routes in `apps/client/vercel.json`:
 * the first whose pattern matches the path, with its captures and the named
 * settings put into its destination, and the query kept. Undefined for one
 * that no route passes on.
 */
function pageTarget(url: string, settings: Record<string, string>): string | undefined {
  const [path = '/', query] = url.split('?');
  for (const route of PAGE_ROUTES) {
    if (!route.dest) continue;
    const found = new RegExp(route.src).exec(path);
    if (!found) continue;
    let target = route.dest.replace(/\$(\d)/g, (_all, n: string) => found[Number(n)] ?? '');
    for (const name of route.env ?? []) {
      target = target.replaceAll(`\${${name}}`, settings[name] ?? '');
    }
    return query === undefined ? target : `${target}?${query}`;
  }
  return undefined;
}

/**
 * Stands in for Vercel in front of the page: requests go where
 * `apps/client/vercel.json` sends them. Live connections are refused.
 */
function startPageHost(gameServer: string, port: number): Promise<Server> {
  const host = createServer(async (request, response) => {
    const target = pageTarget(request.url ?? '/', { FISHLY_GAME_SERVER: gameServer });
    if (!target) {
      response.writeHead(404).end();
      return;
    }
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
  database = await openPostgres(`postgres://postgres@${socket.getServerConn()}/postgres`, 1);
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
    const full = await fetch(`http://${socketlessAddress()}${FULLNESS_PATH}`);
    expect(await full.json()).toMatchObject({ servers: [{ server: 'only', leaving: false }] });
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

describe("the page host's routes", () => {
  const settings = { FISHLY_GAME_SERVER: 'https://game.example.test' };

  it('passes sign-in, the account and error reports on with their whole path and query', () => {
    expect(pageTarget('/game/auth/callback/google?code=abc&state=x', settings)).toBe(
      'https://game.example.test/game/auth/callback/google?code=abc&state=x',
    );
    expect(pageTarget('/game/account/name', settings)).toBe(
      'https://game.example.test/game/account/name',
    );
    expect(pageTarget('/game/errors', settings)).toBe('https://game.example.test/game/errors');
  });

  it("sends the rest of /game to the game server's root", () => {
    expect(pageTarget('/game/matchmake/joinOrCreate/island', settings)).toBe(
      'https://game.example.test/matchmake/joinOrCreate/island',
    );
  });

  it('lets the page run only its own code, and be shown inside no other', () => {
    const headersOf = (path: string) =>
      PAGE_ROUTES.filter(({ src, headers }) => headers && new RegExp(src).test(path)).map(
        ({ headers }) => headers?.['Content-Security-Policy'],
      );
    for (const path of ['/', '/index.html']) {
      const [policy = ''] = headersOf(path);
      expect(policy).toContain("default-src 'none'; script-src 'self';");
      expect(policy).toContain("frame-ancestors 'none'");
    }
    // What the game server answers has its own, such as the owner's page.
    expect(headersOf('/game/owner/')).toEqual([]);
  });

  it('leaves the page itself to Vercel', () => {
    expect(pageTarget('/', settings)).toBeUndefined();
    expect(pageTarget('/assets/index-abc.js', settings)).toBeUndefined();
    expect(pageTarget('/gamer', settings)).toBeUndefined();
  });
});
