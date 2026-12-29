import { matchMaker } from '@colyseus/core';
import { Client, type Room, type SeatReservation } from '@colyseus/sdk';
import { type CharacterLook, LOOKS, WORLD_RULES } from '@fishly/content';
import {
  type CaughtFish,
  type LookAnswer,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { authAccount, authSession, authUser, players } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { legsTo, spotNear } from '../room/testWalk.ts';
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
    /** Books a seat in the room, as the page's Colyseus client does first. */
    async bookSeat() {
      const response = await fetch(`${endpoint}/matchmake/joinOrCreate/${ROOM_NAME}`, {
        method: 'POST',
        headers: { cookie: cookie(), 'content-type': 'application/json', origin: PAGE },
        body: JSON.stringify({ look: LOOKS.starting }),
      });
      return { status: response.status, seat: (await response.json()) as SeatReservation };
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
      characters: [
        {
          id: expect.any(String),
          name: 'Tide_Runner',
          look: null,
          level: 1,
          seen: expect.any(String),
          leaves: null,
        },
      ],
      playing: expect.any(String),
      name: 'Tide_Runner',
      nextNameChange: null,
      look: null,
      canRemake: false,
      leaves: null,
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
    expect((await browser().bookSeat()).status).toBe(401);
    const page = browser();
    await page.signIn('halfway@example.test');
    expect((await page.bookSeat()).status).toBe(403);
  });

  it('lets a signed-in player in under their own name, with their progress', async () => {
    const page = browser();
    await page.signIn('player@example.test');
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1990-12-12', name: 'Lantern_Joe' });
    expect((await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting })).status).toBe(200);
    const room = await new Client(endpoint, { headers: { cookie: page.cookie() } }).joinOrCreate(
      ROOM_NAME,
      { look: LOOKS.starting },
    );
    const welcome = await greeting(room);
    const state = room.state as { players: Map<string, { name: string }> };
    expect(state.players.get(room.sessionId)?.name).toBe('Lantern_Joe');
    expect(welcome).toMatchObject({ type: 'welcome', standing: { level: 1 } });
    await room.leave();
  });

  it('starts from the save as it is when the seat is taken, not when it was booked', async () => {
    const page = browser();
    await page.signIn('booked@example.test');
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1990-12-12', name: 'Early_Booker' });
    await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting });
    const client = new Client(endpoint, { headers: { cookie: page.cookie() } });
    // A page that is slow to load books a seat. The player fishes on in another.
    const { seat } = await page.bookSeat();
    const playing = await client.joinOrCreate(ROOM_NAME, { look: LOOKS.starting });
    expect(await greeting(playing)).toMatchObject({ standing: { species: 0 } });
    const inside = matchMaker.getLocalRoomById(playing.roomId) as unknown as {
      save(id: string, change: { type: 'catch'; fish: CaughtFish }): void;
    };
    const fish: CaughtFish = {
      fishId: 'dock-sprat',
      grams: 55,
      size: 'normal',
      value: 2,
      xp: 5,
      clean: true,
      isNew: true,
    };
    inside.save(playing.sessionId, { type: 'catch', fish });
    await playing.leave();
    const late = await client.consumeSeatReservation(seat);
    expect(await greeting(late)).toMatchObject({ standing: { species: 1 } });
    await late.leave();
  });
});

/** The first thing the room says to a page that has joined. */
async function greeting(room: Room): Promise<ServerMessage | undefined> {
  const fishing: ServerMessage[] = [];
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  const end = Date.now() + 3000;
  while (fishing.length === 0 && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
  return fishing[0];
}

/** A look that differs from the starting one in a part of the given kind. */
function changed(kind: 'body' | 'worn'): CharacterLook {
  const part = kind === 'body' ? 'skin' : 'top';
  const other = LOOKS.swatches[part].find((colour) => colour !== LOOKS.starting[part]);
  if (other === undefined) throw new Error('Only one swatch');
  return { ...LOOKS.starting, [part]: other };
}

/** Walks a joined player to a spot round whatever is in the way, no faster than the room allows. */
async function walkTo(
  room: Awaited<ReturnType<Client['joinOrCreate']>>,
  from: { x: number; z: number },
  to: { x: number; z: number },
): Promise<void> {
  for (const leg of legsTo(from, to, WORLD_RULES.walkSpeed * 0.3)) {
    if ('door' in leg) {
      room.send(ROOM.door, { type: 'through', door: leg.door, side: leg.side });
      await new Promise((r) => setTimeout(r, 150));
      continue;
    }
    for (const { x, z } of leg.steps) {
      room.send(ROOM.move, { x, z, facing: 0 });
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  await new Promise((r) => setTimeout(r, 150));
}

describe('the character', () => {
  it('is made once after the name, checked, and kept', async () => {
    const page = browser();
    expect((await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting })).status).toBe(401);
    await page.signIn('maker@example.test');
    expect((await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting })).status).toBe(409);
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1995-03-03', name: 'Gill_Maker' });
    expect(await page.request(`${ACCOUNT_PATH}/me`)).toMatchObject({ data: { look: null } });
    // The room waits for the character.
    expect((await page.bookSeat()).status).toBe(403);
    // The crown has to be earned, which nobody new has done.
    const wrong = [
      { ...LOOKS.starting, hat: 'crown' },
      { ...LOOKS.starting, hat: 'anvil' },
      { ...LOOKS.starting, top: -1 },
      'x',
    ];
    for (const look of wrong) {
      expect(await page.request(`${ACCOUNT_PATH}/look`, { look })).toMatchObject({
        status: 400,
        data: { problem: 'look' },
      });
    }
    const look = changed('body');
    expect((await page.request(`${ACCOUNT_PATH}/look`, { look })).status).toBe(200);
    expect(await page.request(`${ACCOUNT_PATH}/me`)).toMatchObject({ data: { look } });
    // Made once: the body does not change afterwards.
    expect(await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting })).toMatchObject({
      status: 409,
      data: { problem: 'made' },
    });
  });

  // The wardrobe is in the market square, a walk of a few seconds from where players arrive.
  it('changes clothes only at the wardrobe, never the body, and keeps the change', {
    timeout: 20_000,
  }, async () => {
    const page = browser();
    await page.signIn('dresser@example.test');
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1992-05-05', name: 'Net_Dresser' });
    await page.request(`${ACCOUNT_PATH}/look`, { look: LOOKS.starting });
    const room = await new Client(endpoint, { headers: { cookie: page.cookie() } }).joinOrCreate(
      ROOM_NAME,
      // What the page asks for is ignored: the saved look is used.
      { look: changed('worn') },
    );
    const answers: LookAnswer[] = [];
    room.onMessage(ROOM.look, (answer: LookAnswer) => answers.push(answer));
    room.onMessage(ROOM.fishing, () => {});
    type View = { players?: Map<string, { look: string; x: number; z: number }> };
    const me = () => (room.state as View).players?.get(room.sessionId);
    const answered = async (count: number) => {
      const end = Date.now() + 3000;
      while (answers.length < count && Date.now() < end)
        await new Promise((r) => setTimeout(r, 10));
      return answers[count - 1];
    };
    const end = Date.now() + 3000;
    while (!me() && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    expect(JSON.parse(me()?.look ?? 'null')).toEqual(LOOKS.starting);

    // Far from the wardrobe, where everyone arrives.
    room.send(ROOM.look, changed('worn'));
    expect(await answered(1)).toEqual({ ok: false, problem: 'away' });

    const wardrobe = LOOKS.wardrobes[0];
    if (!wardrobe) throw new Error('No wardrobe');
    const arrived = me();
    await walkTo(
      room,
      { x: arrived?.x ?? 0, z: arrived?.z ?? 0 },
      spotNear(wardrobe, LOOKS.wardrobeReach),
    );
    room.send(ROOM.look, changed('body'));
    expect(await answered(2)).toEqual({ ok: false, problem: 'body' });
    room.send(ROOM.look, { ...LOOKS.starting, hat: 'anvil' });
    expect(await answered(3)).toEqual({ ok: false, problem: 'not-a-look' });
    room.send(ROOM.look, { ...LOOKS.starting, hat: 'crown' });
    expect(await answered(4)).toEqual({ ok: false, problem: 'unearned' });
    expect(JSON.parse(me()?.look ?? 'null')).toEqual(LOOKS.starting);

    room.send(ROOM.look, changed('worn'));
    expect(await answered(5)).toEqual({ ok: true });
    const seen = Date.now() + 3000;
    const worn = JSON.stringify(changed('worn'));
    while (JSON.stringify(JSON.parse(me()?.look ?? 'null')) !== worn && Date.now() < seen) {
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(JSON.parse(me()?.look ?? 'null')).toEqual(changed('worn'));
    await room.leave();
    expect(await page.request(`${ACCOUNT_PATH}/me`)).toMatchObject({
      data: { look: changed('worn') },
    });
  });
});

describe('a character from before the full creator', () => {
  it('is filled out, and may have its body chosen once more', { timeout: 20_000 }, async () => {
    const page = browser();
    await page.signIn('oldhand@example.test');
    await page.request(`${ACCOUNT_PATH}/setup`, { birthDate: '1990-01-01', name: 'Old_Hand' });
    // As saved before, with twelve parts, and marked by the migration.
    const old = {
      build: 'slim',
      skin: 0x5e3c28,
      face: 'grin',
      hairStyle: 'braids',
      hair: 0x2a2018,
      hat: 'cap',
      hatColor: 0xb5483a,
      top: 0x4f8f45,
      bottom: 0x2f3a52,
      shoes: 0x5e4230,
      back: 'none',
      backColor: 0x3f6fb5,
    };
    await database.db
      .update(players)
      .set({ look: old, canRemake: true })
      .where(eq(players.name, 'Old_Hand'));
    const full: CharacterLook = { ...LOOKS.starting, ...old };
    expect(await page.request(`${ACCOUNT_PATH}/me`)).toMatchObject({
      data: { look: full, canRemake: true },
    });

    const room = await new Client(endpoint, { headers: { cookie: page.cookie() } }).joinOrCreate(
      ROOM_NAME,
    );
    const answers: LookAnswer[] = [];
    room.onMessage(ROOM.look, (answer: LookAnswer) => answers.push(answer));
    room.onMessage(ROOM.fishing, () => {});
    type View = { players?: Map<string, { look: string; x: number; z: number }> };
    const me = () => (room.state as View).players?.get(room.sessionId);
    const until = async (done: () => boolean) => {
      const end = Date.now() + 3000;
      while (!done() && Date.now() < end) await new Promise((r) => setTimeout(r, 10));
    };
    await until(() => me() !== undefined);
    expect(JSON.parse(me()?.look ?? 'null')).toEqual(full);
    const wardrobe = LOOKS.wardrobes[0];
    if (!wardrobe) throw new Error('No wardrobe');
    await walkTo(
      room,
      { x: me()?.x ?? 0, z: me()?.z ?? 0 },
      spotNear(wardrobe, LOOKS.wardrobeReach),
    );
    const ask = async (look: CharacterLook) => {
      const before = answers.length;
      room.send(ROOM.look, look);
      await until(() => answers.length > before);
      return answers[before];
    };
    // Clothes and hair do not use it up; a new body does.
    expect(await ask({ ...full, hairStyle: 'afro', beard: 'full' })).toEqual({ ok: true });
    const remade: CharacterLook = { ...full, build: 'round', face: 'rosy' };
    expect(await ask(remade)).toEqual({ ok: true });
    expect(await ask({ ...remade, face: 'calm' })).toEqual({ ok: false, problem: 'body' });
    await room.leave();
    expect(await page.request(`${ACCOUNT_PATH}/me`)).toMatchObject({
      data: { look: remade, canRemake: false },
    });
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
