import { randomUUID } from 'node:crypto';
import { Client } from '@colyseus/sdk';
import { PGlite } from '@electric-sql/pglite';
import { GUILDS, LOOKS } from '@fishly/content';
import {
  guildNameKey,
  type PeopleMessage,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Connection, type RoomEvents } from '../../../client/src/online/Connection.ts';
import { audit } from '../db/audit.ts';
import { type OpenDatabase, openPostgres } from '../db/database.ts';
import { foundGuild, joinGuild } from '../db/guilds.ts';
import type { SeatKey } from '../db/moving.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { guilds, items, players, serverRooms, servers } from '../db/schema.ts';
import type { Deal } from '../db/trade.ts';
import { ManyServers, type OneServer } from '../load/manyServers.ts';
import { type SharedDatabase, shareDatabase } from '../load/sharedDatabase.ts';
import { Page, SPRAT, until } from '../room/testPages.ts';
import { Social, whereKey } from '../social/Social.ts';
import { SharedPresence } from './SharedPresence.ts';

/**
 * Two game servers in two processes over one database, behind one address
 * that hands each connection to whichever comes next, as the host does.
 * The checks on GitHub give the address of a real PostgreSQL; without it a
 * PGlite is shared (`load/sharedDatabase.ts`).
 */
const REAL = process.env.FISHLY_TEST_DATABASE_URL;

/** What the audit calls a copy of a thing, or a stolen one. */
const WRONG_OWNER = 'a traded thing with the wrong owner';

let shared: SharedDatabase | undefined;
let database: OpenDatabase;
let store: PlayerStore;
let game: ManyServers;
let a: OneServer;
let b: OneServer;
let url = '';
const pages: Page[] = [];
const links: Connection[] = [];

beforeAll(async () => {
  if (!REAL) {
    const pg = new PGlite();
    await pg.waitReady;
    shared = await shareDatabase(pg);
  }
  url = REAL ?? shared?.url ?? '';
  database = await openPostgres(url);
  store = new PlayerStore(database.db);
}, 60_000);

afterAll(async () => {
  await database.close();
  await shared?.close();
}, 30_000);

/** How many strangers a sea of this test lets in. */
let strangersIn = 0;

/** Two servers that let only so many strangers into one sea. */
async function two(strangers: number): Promise<void> {
  strangersIn = strangers;
  game = new ManyServers(url);
  await game.open();
  // Both at once, as the host starts them.
  [a, b] = await Promise.all([game.start('one', strangers), game.start('one', strangers)]);
}

afterEach(async () => {
  for (const link of links.splice(0)) link.close();
  for (const page of pages.splice(0)) await page.leave().catch(() => {});
  await game.close();
  await database.db.delete(serverRooms);
  await database.db.delete(servers);
}, 30_000);

const newKey = (): string => `many-${randomUUID()}`;

async function player(key: string, name?: string): Promise<string> {
  const { id } = await store.devPlayer(key, 'driftwood-rod');
  await database.db
    .update(players)
    .set({ ...(name && { name }), lastSeenAt: new Date() })
    .where(eq(players.id, id));
  return id;
}

/** Opens a page. `at`: the server its request lands on, and `then` where its live connection does. */
async function join(key: string, at?: OneServer, then = at): Promise<Page> {
  const client = new Client(game.endpoint);
  game.only = at;
  const joining = client.http.post(`/matchmake/joinOrCreate/${ROOM_NAME}`, {
    body: { look: LOOKS.starting, devKey: key },
  });
  const seat = (await joining).data;
  game.only = then;
  const room = await client.consumeSeatReservation(seat as never);
  game.only = undefined;
  const page = new Page(key, room);
  pages.push(page);
  await until(() => (page.heard[ROOM.people]?.length ?? 0) > 0, `${key} to sit down`);
  if (strangersIn === 1) await isKept(room.roomId);
  return page;
}

const roomsNow = () => database.db.select().from(serverRooms);
/** A sea says that it is full of strangers a moment after the last sat down: until then the next may get in. */
async function isKept(id: string): Promise<void> {
  const ends = performance.now() + 10_000;
  while (!(await roomsNow()).some((room) => room.roomId === id && room.private)) {
    if (performance.now() > ends) throw new Error(`Room ${id} was never kept for friends`);
    await new Promise((later) => setTimeout(later, 20));
  }
}
const processOf = async (page: Page): Promise<string | undefined> =>
  (await roomsNow()).find(({ roomId }) => roomId === page.room.roomId)?.processId;

/** The page's own connection, with what it hears, as the game has it. */
async function open(key: string) {
  const heard: { event: string; about: unknown[] }[] = [];
  const events = new Proxy({} as RoomEvents, {
    get:
      (_events, event: string) =>
      (...about: unknown[]) => {
        heard.push({ event, about });
      },
  });
  const link = new Connection(LOOKS.starting, events, game.endpoint);
  links.push(link);
  const welcomes: Extract<ServerMessage, { type: 'welcome' }>[] = [];
  link.onMessage = (message: ServerMessage) => {
    if (message.type === 'welcome') welcomes.push(message);
  };
  link.start(key);
  const count = (event: string) => heard.filter((one) => one.event === event).length;
  await until(() => welcomes.length > 0, 'the page to join', 15_000);
  return { link, count, welcomes };
}

describe('two servers', () => {
  it('fill one sea from either door, and pass a page on to the server that has it', async () => {
    await two(20);
    const first = await join(newKey(), a);
    const home = await processOf(first);
    // By both doors, and with the live connection landing on the wrong server and the right one.
    for (const [door, line] of [
      [a, a],
      [a, b],
      [b, a],
      [b, b],
    ] as const) {
      const page = await join(newKey(), door, line);
      expect(page.room.roomId).toBe(first.room.roomId);
    }
    expect(await processOf(first)).toBe(home);
    const [row] = await roomsNow();
    expect(row?.clients).toBe(5);
    // What one does the others see, over whichever way they came.
    first.room.send(ROOM.chat, { type: 'say', text: 'Hello all' });
    await until(() => pages.every((page) => (page.heard[ROOM.chat]?.length ?? 0) > 0), 'the chat');
  }, 60_000);

  it('open each new sea where fewest play', async () => {
    await two(1);
    const all = [];
    for (let i = 0; i < 4; i++) all.push(await processOf(await join(newKey(), a)));
    expect(new Set(all.slice(0, 2)).size).toBe(2);
    expect(new Set(all.slice(2)).size).toBe(2);
  }, 60_000);

  it('give a player to the newest page at once, with all that was done on the other', async () => {
    await two(1);
    const key = newKey();
    const id = await player(key);
    await store.give(id, [{ kind: 'rod', id: 'quayside-rod' }]);
    await store.recordCatch(id, SPRAT, randomUUID());
    const blocker = await join(newKey(), a);
    const old = await join(key, b);
    expect(await processOf(old)).not.toBe(await processOf(blocker));
    await blocker.leave();
    await until(async () => (await roomsNow()).length === 1, 'the empty sea to go');
    old.room.send(ROOM.fishing, { type: 'equip', rodId: 'quayside-rod' });
    const began = performance.now();
    const next = await join(key, a);
    const took = performance.now() - began;
    expect(next.room.roomId).not.toBe(old.room.roomId);
    expect(await processOf(next)).not.toBe(await processOf(old));
    await until(() => old.closed === 4100, 'the old page to be told');
    process.stdout.write(`Taken over in ${Math.round(took)} ms\n`);
    expect(took).toBeLessThan(3000);
    expect((await store.load(id)).rodId).toBe('quayside-rod');
    expect(next.last(ROOM.fishing, 'welcome')).toMatchObject({ standing: { species: 1 } });
    expect(next.closed).toBeUndefined();
  }, 60_000);

  it('leave one page of a player however many open at the same moment', async () => {
    await two(1);
    const key = newKey();
    const id = await player(key);
    const all = await Promise.allSettled(
      Array.from({ length: 4 }, () =>
        new Client(game.endpoint)
          .joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey: key })
          // Heard from at once: it may be told to go before the others have settled.
          .then((room) => pages.push(new Page(key, room))),
      ),
    );
    expect(all.some(({ status }) => status === 'fulfilled')).toBe(true);
    const seated = async () => {
      const [row] = await database.db.select().from(players).where(eq(players.id, id));
      return row?.seatKey;
    };
    await until(
      () => pages.filter(({ closed }) => closed === undefined).length === 1,
      'one to be left',
      15_000,
    );
    // And that one stays, and can write.
    const [last] = pages.filter(({ closed }) => closed === undefined);
    // Longer than a page waits before it takes the seat all the same.
    await new Promise((resolve) => setTimeout(resolve, 6000));
    expect(last?.closed).toBeUndefined();
    expect(await seated()).toBeTruthy();
  }, 60_000);

  it('let somebody follow a friend from one to the other, and hear of them', async () => {
    await two(1);
    const [mine, theirs] = [newKey(), newKey()];
    const word = randomUUID().slice(0, 6);
    await player(mine, `Mover_${word}`);
    const friendId = await player(theirs, `Pal_${word}`);
    const me = await join(mine, a);
    const friend = await join(theirs, b);
    expect(await processOf(me)).not.toBe(await processOf(friend));
    me.room.send(ROOM.people, { type: 'askName', name: `Pal_${word}` });
    // The ask is told from one server to the other.
    await until(() => friend.count(ROOM.people, 'asked') > 0, 'the ask');
    const { id } = friend.last<{ id: string }>(ROOM.people, 'asked') ?? { id: '' };
    friend.room.send(ROOM.people, { type: 'answer', id, yes: true });
    const row = () =>
      me.last<Extract<PeopleMessage, { type: 'people' }>>(ROOM.people, 'people')?.friends[0];
    await until(() => row()?.where === 'elsewhere', 'the friend to be seen');
    const seat = await me.ask<{ reservation: unknown }>(ROOM.people, { type: 'join', id }, 'seat');
    await me.leave();
    // The live connection lands on the wrong server, and is passed on.
    game.only = a;
    const room = await new Client(game.endpoint).consumeSeatReservation(seat.reservation as never);
    pages.push(new Page(mine, room));
    game.only = undefined;
    expect(room.roomId).toBe(friend.room.roomId);
    await until(() => friend.count(ROOM.people, 'came') === 1, 'the friend to be told');
    expect(friend.closed).toBeUndefined();
    const social = new Social(new SharedPresence(database.db, database.listen));
    expect(await social.where(friendId)).toBe(friend.room.roomId);
  }, 60_000);

  it('carry the talk of a guild between them', async () => {
    await two(1);
    const word = randomUUID().slice(0, 4);
    const [mine, theirs] = [newKey(), newKey()];
    const founder = await player(mine, `Reeve_${word}`);
    const other = await player(theirs, `Reed_${word}`);
    const rich = { xp: 5_000_000, coins: 1_000_000 };
    await database.db.update(players).set(rich).where(eq(players.id, founder));
    await database.db.update(players).set(rich).where(eq(players.id, other));
    const name = `Guild ${word}`;
    const guildId = await foundGuild(
      database.db,
      founder,
      {
        ...{ name, nameKey: guildNameKey(name), tag: word.toUpperCase() },
        ...{ crest: 'round/fish/3/8', words: [], joining: 'open' as const },
      },
      GUILDS,
    );
    await joinGuild(database.db, other, guildId, GUILDS);
    const [me, them] = [await join(mine, a), await join(theirs, b)];
    expect(await processOf(me)).not.toBe(await processOf(them));
    me.room.send(ROOM.guild, { type: 'say', text: 'Anybody at the well?' });
    const heard = () => JSON.stringify(them.heard[ROOM.guild] ?? []);
    await until(() => heard().includes('Anybody at the well?'), 'the line');
    expect(heard()).not.toContain(founder);
    await database.db.delete(guilds).where(eq(guilds.id, guildId));
  }, 60_000);

  it('sell and trade a thing once when both do it at the same moment', async () => {
    await two(20);
    const [one, other] = [await player(newKey()), await player(newKey())];
    const seat = async (id: string): Promise<SeatKey> => ({
      ...{ playerId: id, key: (await store.claim(id, { patience: 0 })).key },
    });
    const [who, friend] = [await seat(one), await seat(other)];
    const began = (await store.load(one)).coins;
    let [sold, traded] = [0, 0];
    for (let i = 0; i < 25; i++) {
      const fish = randomUUID();
      await store.recordCatch(who, SPRAT, fish);
      const sell = { sell: { who, fish: [fish], coins: 7 } };
      const nothing = {
        ...{ told: {}, worth: 0, most: 1000, capacity: 1000 },
        ...{ fish: [], bobbers: [], bait: {}, parts: {} },
      };
      const trade = {
        trade: {
          id: randomUUID(),
          sides: [
            // The log names what was given: the daily look for things that cannot be reads it there.
            { ...nothing, ...who, fish: [fish], told: { fish: [{ id: fish }] } },
            { ...nothing, ...friend },
          ],
          ...{ keepHours: 0, mostBait: 999, mostParts: 999 },
        } as unknown as Deal,
      };
      // Sold in both, and given away in both, all at once; which is asked first goes by turns.
      const deeds = [sell, trade];
      if (i % 2) deeds.reverse();
      const said = await Promise.all(deeds.flatMap((deed) => [a.make(deed), b.make(deed)]));
      const is = said.map(({ refused }) => refused === undefined);
      const [sellA, sellB, tradeA, tradeB] = i % 2 ? [is[2], is[3], is[0], is[1]] : is;
      const sales = Number(sellA) + Number(sellB);
      expect(sales).toBeLessThanOrEqual(1);
      // The same trade sent twice says that it was made, and is made once.
      expect(sales === 1 ? !tradeA && !tradeB : tradeA && tradeB, JSON.stringify(said)).toBe(true);
      sold += sales;
      traded += 1 - sales;
    }
    expect(Math.min(sold, traded)).toBeGreaterThan(0);
    process.stdout.write(`Sold ${sold}, traded ${traded}\n`);
    expect((await store.load(one)).coins).toBe(began + sold * 7);
    const has = (id: string) => database.db.$count(items, eq(items.playerId, id));
    expect(await has(other)).toBe(traded);
    expect((await audit(database.db)).map(({ what }) => what)).not.toContain(WRONG_OWNER);

    // Once another page has them, nothing the old one sends counts.
    const last = randomUUID();
    await store.recordCatch(who, SPRAT, last);
    const late = { sell: { who, fish: [last], coins: 7 } };
    const [, ...sells] = await Promise.all([
      b.make({ claim: one }),
      ...Array.from({ length: 5 }, () => a.make(late)),
    ]);
    const counted = sells.filter(({ refused }) => refused === undefined).length;
    expect(counted).toBeLessThanOrEqual(1);
    expect((await a.make(late)).refused).toContain('Another page');
    expect((await store.load(one)).coins).toBe(began + (sold + counted) * 7);
  }, 60_000);

  it('say how full each is, and nothing about anybody', async () => {
    await two(20);
    const key = newKey();
    const id = await player(key, `Secret_${key.slice(5, 10)}`);
    const page = await join(key, a);
    interface Answer {
      servers: { players: number; rooms: number; answers: boolean; reached?: boolean }[];
    }
    let text = '';
    let said: Answer = { servers: [] };
    await until(
      async () => {
        // Slowly: one address may only ask so often.
        await new Promise((resolve) => setTimeout(resolve, 500));
        text = await (await fetch(`http://127.0.0.1:${a.port}/health/servers`)).text();
        said = JSON.parse(text);
        return (
          said.servers.some(({ players }) => players === 1) &&
          said.servers.some(({ reached }) => reached === true)
        );
      },
      'the count, and the other to be tried',
      30_000,
    );
    expect(said.servers).toHaveLength(2);
    expect(said.servers.filter(({ answers }) => answers)).toHaveLength(1);
    const home = await processOf(page);
    for (const secret of [id, key, 'Secret', page.room.roomId, home ?? '-', '127.0.0.1'])
      expect(text).not.toContain(secret);
    expect(await (await fetch(`http://127.0.0.1:${b.port}/health`)).text()).toBe('ok');
  }, 60_000);

  it('take in everybody of a server that is told to stop, with all they have', async () => {
    await two(1);
    const keys = [newKey(), newKey()];
    for (const key of keys) await store.recordCatch(await player(key), SPRAT, randomUUID());
    const [one, two_] = [await open(keys[0] ?? ''), await open(keys[1] ?? '')];
    // A new version comes up beside them, and the old one goes, one server after the other.
    await game.start('two', 1);
    const newer = game.servers.at(-1);
    const began = performance.now();
    const gone = a.drain();
    for (const page of [one, two_]) expect(page.count('replaced')).toBe(0);
    await gone;
    await b.drain();
    await until(() => one.welcomes.length === 2 && two_.welcomes.length === 2, 'both', 20_000);
    process.stdout.write(`Moved after ${Math.round((performance.now() - began) / 100) / 10} s\n`);
    expect(one.welcomes[1]?.standing.species).toBe(1);
    expect(two_.welcomes[1]?.standing.species).toBe(1);
    // Straight to the new version: nobody was moved twice.
    const all = await database.db.select().from(servers);
    expect(all).toHaveLength(1);
    expect((await roomsNow()).every(({ processId }) => processId === all[0]?.id)).toBe(true);
    expect(newer?.process.exitCode).toBeNull();
    expect(one.count('replaced') + two_.count('replaced')).toBe(0);
  }, 60_000);

  it('take in everybody of a server that falls over, from their last save', async () => {
    await two(1);
    const [key, other] = [newKey(), newKey()];
    const id = await player(key);
    await store.recordCatch(id, SPRAT, randomUUID());
    const page = await open(key);
    await open(other);
    const [room] = await database.db
      .select()
      .from(serverRooms)
      .where(eq(serverRooms.roomId, (await whereIs(id)) ?? ''));
    // Which of the two processes has the page is found out by its port.
    const home = await database.db
      .select()
      .from(servers)
      .where(eq(servers.id, room?.processId ?? ''));
    const fell = [a, b].find(({ port }) => home[0]?.address.endsWith(`:${port}`));
    expect(fell).toBeDefined();
    const began = performance.now();
    await fell?.kill();
    await until(() => page.welcomes.length === 2, 'the page to be back', 40_000);
    process.stdout.write(`Back after ${Math.round((performance.now() - began) / 100) / 10} s\n`);
    expect(page.welcomes[1]?.standing.species).toBe(1);
    expect(page.count('replaced')).toBe(0);
  }, 90_000);
});

async function whereIs(playerId: string): Promise<string | undefined> {
  const presence = new SharedPresence(database.db, database.listen);
  let room: string | null = null;
  await until(async () => {
    room = await presence.get(whereKey(playerId));
    return room !== null;
  }, 'the note of where they are');
  return room ?? undefined;
}
