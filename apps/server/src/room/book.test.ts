import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import { type BookMessage, type CaughtFish, ROOM, ROOM_NAME } from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { speciesProgress } from '../db/schema.ts';
import type { Change, Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';

/** The collection book through a real room connection, into a database in memory. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];

beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterAll(async () => {
  for (const room of joined) if (room.connection.isOpen) await room.leave();
  await server.close();
  await database.close();
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

const bream = (grams: number, size: CaughtFish['size'] = 'normal'): CaughtFish => ({
  fishId: 'lantern-bream',
  grams,
  size,
  value: 0,
  xp: 1,
  clean: false,
  isNew: false,
});

async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
  joined.push(room);
  const books: BookMessage[] = [];
  room.onMessage(ROOM.book, (message: BookMessage) => books.push(message));
  await until(() => books.length > 0);
  const server = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    saved(): Promise<void>;
  };
  const catchOne = (fish: CaughtFish) => {
    server.save(room.sessionId, { type: 'catch', fish });
    server.show(room.sessionId, { type: 'landed', fish });
  };
  return { room, books, server, catchOne, last: () => books[books.length - 1] };
}

describe('the book in the room', () => {
  it('is sent on joining, and again only after a reveal', async () => {
    const player = await store.devPlayer('book-new', 'driftwood-rod');
    const page = await join('book-new');
    expect(page.last()).toMatchObject({ entries: [] });

    // Saved, but not yet revealed: the book must not give the species away.
    page.server.save(page.room.sessionId, { type: 'catch', fish: bream(900, 'giant') });
    await pause(200);
    expect(page.books).toHaveLength(1);
    page.server.show(page.room.sessionId, { type: 'landed', fish: bream(900, 'giant') });
    await until(() => page.books.length === 2);
    expect(page.last()?.entries).toEqual([
      {
        fishId: 'lantern-bream',
        catches: 1,
        firstAt: expect.any(Number),
        heaviestGrams: 900,
        giant: true,
        shiny: false,
        blessed: false,
        coats: [],
        sinceShiny: 1,
        tiny: false,
        tier: 0,
        nextTier: 10,
        riddle: 'It comes once the lamps are lit.',
        prefers: { bait: ['glow-grub'] },
      },
    ]);

    await page.server.saved();
    const saved = await store.load(player.id);
    expect(saved.book).toMatchObject([
      { fishId: 'lantern-bream', catches: 1, heaviestGrams: 900, giant: true, tiny: false },
    ]);
    await page.room.leave();
  }, 30_000);

  it('shows what mastery has earned, and sends the book again when asked', async () => {
    const page = await join('book-master');
    for (let i = 0; i < 10; i++) page.catchOne(bream(500 + i));
    await until(() => page.last()?.entries[0]?.catches === 10);
    const entry = page.last()?.entries[0];
    expect(entry?.tier).toBe(1);
    expect(entry?.prefers).toEqual({ bait: ['glow-grub'], time: ['dusk', 'night'], weather: [] });
    expect(entry?.odds).toBeUndefined();

    const before = page.books.length;
    page.room.send(ROOM.book, { type: 'open' });
    await until(() => page.books.length === before + 1);
    page.room.send(ROOM.book, { type: 'shut' });
    page.room.send(ROOM.book, 'open');
    await pause(200);
    expect(page.books).toHaveLength(before + 1);
    await page.room.leave();
  }, 30_000);

  it('lets a player wear a title only once earned, shows it to all, and keeps it', async () => {
    const player = await store.devPlayer('book-title', 'driftwood-rod');
    await database.db.insert(speciesProgress).values([
      { playerId: player.id, fishId: 'lantern-bream', catches: 2499, heaviestGrams: 900 },
      { playerId: player.id, fishId: 'dock-sprat', catches: 2500, heaviestGrams: 90 },
    ]);
    const page = await join('book-title');
    const seen = await join('book-title-watcher');
    const worn = () =>
      (seen.room.state as { players: Map<string, { title: string }> }).players.get(
        page.room.sessionId,
      )?.title;
    const ask = async (title: unknown) => {
      const before = page.books.length;
      page.room.send(ROOM.book, { type: 'title', title });
      await until(() => page.books.length > before);
    };
    // One short, and no such title.
    await ask('master:lantern-bream');
    await ask('master:sea-monster');
    expect(page.last()?.title).toBeUndefined();
    await ask('master:dock-sprat');
    expect(page.last()?.title).toBe('master:dock-sprat');
    await until(() => worn() === 'master:dock-sprat');

    // The last catch earns the other one.
    page.catchOne(bream(500));
    await until(() => page.last()?.entries.every((entry) => entry.tier === 5) ?? false);
    await ask('master:lantern-bream');
    await until(() => worn() === 'master:lantern-bream');
    await page.room.leave();
    await page.server.saved();

    const again = await join('book-title');
    expect(again.last()?.title).toBe('master:lantern-bream');
    const before = again.books.length;
    again.room.send(ROOM.book, { type: 'title', title: null });
    await until(() => again.books.length > before);
    expect(again.last()?.title).toBeUndefined();
    await again.server.saved();
    expect((await store.load(player.id)).title).toBeNull();
    await again.room.leave();
    await seen.room.leave();
  }, 30_000);

  it('comes back from the database after leaving', async () => {
    const player = await store.devPlayer('book-back', 'driftwood-rod');
    await store.recordCatch(player.id, { ...bream(300), value: 0 }, crypto.randomUUID());
    await store.recordCatch(player.id, { ...bream(100, 'tiny'), value: 0 }, crypto.randomUUID());
    const page = await join('book-back');
    expect(page.last()?.entries).toMatchObject([
      { fishId: 'lantern-bream', catches: 2, heaviestGrams: 300, giant: false, tiny: true },
    ]);
    await page.room.leave();
  }, 30_000);
});
