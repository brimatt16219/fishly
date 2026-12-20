import { Client } from '@colyseus/sdk';
import { DEFAULT_LOOK, ROOM, ROOM_NAME, type ServerMessage } from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { authAccount, authSession, authUser } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { ACCOUNT_PATH } from './accountRoutes.ts';
import { AUTH_PATH, makeAuth } from './auth.ts';

/**
 * Sign-in over real requests, on a public server: no development stand-ins.
 * Codes that would be emailed are caught here instead.
 */
const PAGE = 'http://localhost:5173';
let database: OpenDatabase;
let server: GameServer;
let endpoint: string;
const codes = new Map<string, string>();

beforeAll(async () => {
  database = await openDatabase();
  const store = new PlayerStore(database.db);
  const signIn = makeAuth({
    db: database.db,
    baseURL: PAGE,
    secret: 'a-test-secret-that-is-long-enough-0123456789',
    sendCode: async (email, code) => {
      codes.set(email, code);
    },
  });
  server = await startGameServer({ port: 0, devTools: false, store, signIn });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterAll(async () => {
  await server.close();
  await database.close();
});

/** A browser: it keeps its cookies, and says it comes from the page. */
function browser() {
  const cookies = new Map<string, string>();
  const cookie = () => [...cookies].map(([name, value]) => `${name}=${value}`).join('; ');
  const request = async (path: string, body?: unknown) => {
    const response = await fetch(`${endpoint}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        origin: PAGE,
        cookie: cookie(),
        ...(body !== undefined && { 'content-type': 'application/json' }),
      },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(';');
      const at = pair?.indexOf('=') ?? -1;
      if (!pair || at < 0) continue;
      const value = pair.slice(at + 1);
      if (value === '' || /max-age=0/i.test(line)) cookies.delete(pair.slice(0, at));
      else cookies.set(pair.slice(0, at), value);
    }
    const text = await response.text();
    return { status: response.status, data: text ? (JSON.parse(text) as unknown) : undefined };
  };
  return {
    request,
    cookie,
    async signIn(email: string) {
      expect(
        (await request(`${AUTH_PATH}/email-otp/send-verification-otp`, { email, type: 'sign-in' }))
          .status,
      ).toBe(200);
      const code = codes.get(email);
      if (!code) throw new Error('No code was sent');
      expect((await request(`${AUTH_PATH}/sign-in/email-otp`, { email, otp: code })).status).toBe(
        200,
      );
    },
    /** Asks to join the room, as the page's Colyseus client does first. */
    async joinRoom() {
      const response = await fetch(`${endpoint}/matchmake/joinOrCreate/${ROOM_NAME}`, {
        method: 'POST',
        headers: { cookie: cookie(), 'content-type': 'application/json', origin: PAGE },
        body: JSON.stringify({ look: DEFAULT_LOOK }),
      });
      await response.text();
      return response.status;
    },
  };
}

describe('signing in with an emailed code', () => {
  it('signs in, then asks for a birth date and a name before anything else is kept', async () => {
    const page = browser();
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({
      signedIn: false,
      methods: { email: true, google: false, discord: false },
    });
    await page.signIn('first@example.test');
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toEqual({
      signedIn: true,
      setUp: false,
    });
    const set = await page.request(`${ACCOUNT_PATH}/setup`, {
      birthDate: '2001-05-04',
      name: 'Tide_Runner',
    });
    expect(set).toEqual({ status: 200, data: { name: 'Tide_Runner' } });
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toEqual({
      signedIn: true,
      setUp: true,
      name: 'Tide_Runner',
      nextNameChange: null,
    });
  });

  it('refuses a wrong code', async () => {
    const page = browser();
    await page.request(`${AUTH_PATH}/email-otp/send-verification-otp`, {
      email: 'wrong@example.test',
      type: 'sign-in',
    });
    const code = codes.get('wrong@example.test') ?? '000000';
    const wrong = code === '000000' ? '111111' : '000000';
    const tried = await page.request(`${AUTH_PATH}/sign-in/email-otp`, {
      email: 'wrong@example.test',
      otp: wrong,
    });
    expect(tried.status).not.toBe(200);
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ signedIn: false });
  });

  it('turns away anyone under 13 and forgets them, though they may try again', async () => {
    const page = browser();
    await page.signIn('young@example.test');
    const refused = await page.request(`${ACCOUNT_PATH}/setup`, {
      birthDate: '2020-01-01',
      name: 'Young_One',
    });
    expect(refused).toEqual({ status: 403, data: { problem: 'age' } });
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toMatchObject({ signedIn: false });
    const kept = await database.db
      .select()
      .from(authUser)
      .where(eq(authUser.email, 'young@example.test'));
    expect(kept).toEqual([]);
    // Nothing stops a second try.
    await page.signIn('young@example.test');
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toEqual({
      signedIn: true,
      setUp: false,
    });
  });

  it('keeps no IP address, browser details or name from the sign-in', async () => {
    const page = browser();
    await page.signIn('private@example.test');
    const [user] = await database.db
      .select()
      .from(authUser)
      .where(eq(authUser.email, 'private@example.test'));
    expect(user).toMatchObject({ name: 'player', image: null });
    const sessions = await database.db
      .select()
      .from(authSession)
      .where(eq(authSession.userId, user?.id ?? ''));
    expect(sessions.length).toBeGreaterThan(0);
    for (const session of sessions) {
      expect(session.ipAddress).toBeNull();
      expect(session.userAgent).toBeNull();
    }
    const accounts = await database.db
      .select()
      .from(authAccount)
      .where(eq(authAccount.userId, user?.id ?? ''));
    for (const account of accounts) {
      expect(account.accessToken).toBeNull();
      expect(account.refreshToken).toBeNull();
      expect(account.idToken).toBeNull();
    }
  });

  it('refuses another site using this browser’s sign-in', async () => {
    const page = browser();
    await page.signIn('elsewhere@example.test');
    for (const path of [`${ACCOUNT_PATH}/setup`, `${AUTH_PATH}/sign-out`]) {
      const response = await fetch(`${endpoint}${path}`, {
        method: 'POST',
        headers: {
          origin: 'https://elsewhere.example',
          cookie: page.cookie(),
          'content-type': 'application/json',
        },
        body: JSON.stringify({ birthDate: '1990-01-01', name: 'Not_Mine' }),
      });
      expect(response.status, path).toBe(403);
    }
    expect((await page.request(`${ACCOUNT_PATH}/me`)).data).toEqual({
      signedIn: true,
      setUp: false,
    });
  });
});

describe('the room', () => {
  it('turns away a browser that is not signed in, or not yet set up', async () => {
    expect(await browser().joinRoom()).toBe(401);
    const page = browser();
    await page.signIn('halfway@example.test');
    expect(await page.joinRoom()).toBe(403);
  });

  it('lets a signed-in player in under their own name, with their progress', async () => {
    const page = browser();
    await page.signIn('player@example.test');
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1990-12-12', name: 'Lantern_Joe' });
    const room = await new Client(endpoint, { headers: { cookie: page.cookie() } }).joinOrCreate(
      ROOM_NAME,
      { look: DEFAULT_LOOK },
    );
    const fishing: ServerMessage[] = [];
    room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
    const end = Date.now() + 3000;
    while (fishing.length === 0 && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    const state = room.state as { players: Map<string, { name: string }> };
    expect(state.players.get(room.sessionId)?.name).toBe('Lantern_Joe');
    expect(fishing[0]).toMatchObject({ type: 'welcome', standing: { level: 1 } });
    await room.leave();
  });
});

describe('names', () => {
  it('are checked when chosen and when changed', async () => {
    const page = browser();
    await page.signIn('names@example.test');
    for (const [name, problem] of [
      ['ab', 'length'],
      ['has space', 'characters'],
      ['b1tch', 'rude'],
      ['Fishly_Staff', 'reserved'],
      ['tide_RUNNER', 'taken'],
    ] as const) {
      const tried = await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1995-01-01', name });
      expect(tried.data, name).toEqual({ problem });
    }
    expect(
      (await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1995-01-01', name: 'Kelp_Queen' }))
        .status,
    ).toBe(200);
    expect((await page.request(`${ACCOUNT_PATH}/name`, { name: 'Kelp_King' })).data).toEqual({
      name: 'Kelp_King',
    });
    const again = await page.request(`${ACCOUNT_PATH}/name`, { name: 'Kelp_Prince' });
    expect(again.status).toBe(409);
    expect(again.data).toMatchObject({ problem: 'wait' });
  });
});
