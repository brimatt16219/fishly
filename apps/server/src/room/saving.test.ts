import { CloseCode, matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS } from '@fishly/content';
import {
  type CaughtFish,
  CLOSE_RELOAD,
  CLOSE_REPLACED,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { Change } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { type IslandRoom, islandSettings, MAX_PLAYERS } from './IslandRoom.ts';

/** The room saving players, over a real connection, into a database in memory. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];

beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
  // Here a room is filled to its last place, which is otherwise kept for friends.
  islandSettings.strangers = MAX_PLAYERS;
  server = await startGameServer({ port: 0, devTools: true, store });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterAll(async () => {
  for (const room of joined) if (room.connection.isOpen) await room.leave();
  await server.close();
  await database.close();
});

async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

async function join(devKey?: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    ...(devKey && { devKey }),
  });
  joined.push(room);
  let closed: number | undefined;
  room.onLeave((code) => {
    closed = code;
  });
  const fishing: ServerMessage[] = [];
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  await until(() => fishing.length > 0);
  const welcome = fishing[0];
  if (welcome?.type !== 'welcome') throw new Error('Expected a welcome first');
  const server = matchMaker.getLocalRoomById(room.roomId) as IslandRoom;
  const name = (): string =>
    (room.state as { players: Map<string, { name: string }> }).players.get(room.sessionId)?.name ??
    '';
  return { room, welcome, server, name, closed: () => closed };
}

/** Hands the room a change as the player's FishingHost gives one, as a landed fish would. */
function change(server: IslandRoom, sessionId: string, made: Change): void {
  (server as unknown as { save(id: string, change: Change): void }).save(sessionId, made);
}

const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 55,
  size: 'normal',
  value: 2,
  xp: 5,
  clean: true,
  isNew: true,
};

describe('a saved player in the room', () => {
  it('comes back with their catches, XP and rod after leaving, under a new made-up name', async () => {
    // A rod is taken up only once bought.
    const player = await store.devPlayer('saving-test-key', 'driftwood-rod');
    await store.changeCoins(player.id, 500, 'test');
    await store.buyItem(player.id, 'rod', 'quayside-rod', 500);
    const first = await join('saving-test-key');
    // What they own already has brought a little XP.
    expect(first.welcome.standing).toMatchObject({ level: 2, species: 0 });
    const name = first.name();
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    change(first.server, first.room.sessionId, { type: 'rod', rodId: 'quayside-rod' });
    await first.server.saved();
    await first.room.leave();

    const again = await join('saving-test-key');
    // A stand-in's name is made up each time; a signed-in player's is their own.
    expect(again.name()).not.toBe('');
    expect(name).not.toBe('');
    expect(again.welcome.rodId).toBe('quayside-rod');
    expect(again.welcome.standing.species).toBe(1);
    await again.room.leave();
  });

  it('counts a fish for the rod it came in on, as the bag tells it and as it is saved', async () => {
    const player = await join('saving-rod-count');
    const water = { rod: 'driftwood-rod', area: 'lanternquay', habitat: 'harbour' } as const;
    change(player.server, player.room.sessionId, {
      type: 'catch',
      fish: { ...sprat, coat: 'mossback' },
      water: { ...water, time: 'day', weather: 'clear' },
    });
    const counted = { landed: 1, special: 1, grams: sprat.grams, fishId: sprat.fishId };
    const { seats } = player.server as unknown as {
      seats: Map<string, { bag: { view(): { landedWith: object } } }>;
    };
    const { bag } = seats.get(player.room.sessionId) ?? {};
    expect(bag?.view().landedWith).toEqual({ 'driftwood-rod': counted });
    await player.server.saved();
    const { landedWith } = await store.devPlayer('saving-rod-count', 'driftwood-rod');
    expect(landedWith).toEqual({ 'driftwood-rod': counted });
    await player.room.leave();
  });

  it('saves nothing for a browser with no key, or a key that is not one', async () => {
    for (const key of [undefined, 'short', 'not a key; drop table players']) {
      const before = await database.db.$count((await import('../db/schema.ts')).accounts);
      const player = await join(key);
      expect(player.welcome.standing.species).toBe(0);
      await player.room.leave();
      expect(await database.db.$count((await import('../db/schema.ts')).accounts)).toBe(before);
    }
  });

  it('gives a reloaded page back its player, though the old page’s place was still held', async () => {
    const first = await join('saving-reload');
    first.room.reconnection.enabled = false;
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    // A page that unloads closes its connection without saying goodbye.
    first.server.clients.getById(first.room.sessionId)?.leave(CloseCode.MAY_TRY_RECONNECT);
    await until(() => first.server.clients.length === 0);
    const again = await join('saving-reload');
    expect(again.welcome.standing.species).toBe(1);
    expect(again.server.state.players.size).toBe(1);
    await again.room.leave();
  });

  it('moves the player to a second tab, telling the first, and saves from the second', async () => {
    const first = await join('saving-two-tabs');
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    const second = await join('saving-two-tabs');
    await until(() => first.closed() !== undefined);
    expect(first.closed()).toBe(CLOSE_REPLACED);
    // The second tab starts from what the first had saved.
    expect(second.welcome.standing.species).toBe(1);
    expect(second.server.state.players.size).toBe(1);
    change(second.server, second.room.sessionId, {
      type: 'catch',
      fish: { ...sprat, fishId: 'pier-darter' },
    });
    await second.server.saved();
    const saved = await store.devPlayer('saving-two-tabs', 'driftwood-rod');
    expect(saved.book.map((record) => record.fishId)).toEqual(['dock-sprat', 'pier-darter']);
    await second.room.leave();
  });

  it('moves the player though the second tab opens in the next room, the first being full', async () => {
    const first = await join('saving-full-room');
    const crowd: Awaited<ReturnType<typeof join>>[] = [];
    for (let i = 1; i < MAX_PLAYERS; i++) crowd.push(await join());
    change(first.server, first.room.sessionId, { type: 'catch', fish: sprat });
    const second = await join('saving-full-room');
    expect(second.room.roomId).not.toBe(first.room.roomId);
    await until(() => first.closed() !== undefined);
    expect(first.closed()).toBe(CLOSE_REPLACED);
    expect(second.welcome.standing.species).toBe(1);
    expect(first.server.state.players.size).toBe(MAX_PLAYERS - 1);
    await Promise.all([second, ...crowd].map((page) => page.room.leave()));
  }, 30_000);

  it('keeps one page of a player who opens two at once while a third plays', async () => {
    const key = 'saving-three-tabs';
    const playing = await join(key);
    change(playing.server, playing.room.sessionId, { type: 'catch', fish: sprat });
    // One of the two may be told to go before it is all the way in, and then never joins.
    const opened = await Promise.allSettled([join(key), join(key)]);
    const pages = opened.flatMap((page) => (page.status === 'fulfilled' ? [page.value] : []));
    const open = () => pages.filter((page) => page.room.connection.isOpen);
    await until(() => open().length === 1);
    const [left] = open();
    if (!left) throw new Error('Nobody is left');
    for (const page of opened) {
      if (page.status === 'rejected') expect(page.reason).toMatchObject({ code: CLOSE_REPLACED });
      else if (page.value !== left) expect(page.value.closed()).toBe(CLOSE_REPLACED);
    }
    expect(playing.closed()).toBe(CLOSE_REPLACED);
    expect(left.welcome.standing.species).toBe(1);
    expect(left.server.state.players.size).toBe(1);
    await left.room.leave();
  });

  it('lets a page back in once the one that took its place has gone', async () => {
    const key = 'saving-again';
    for (let i = 1; i <= 3; i++) {
      const page = await join(key);
      expect(page.welcome.standing.species).toBe(i - 1);
      change(page.server, page.room.sessionId, {
        type: 'catch',
        fish: { ...sprat, fishId: ['dock-sprat', 'pier-darter', 'kelp-wrasse'][i - 1] ?? '' },
      });
      await page.room.leave();
    }
  });
});

describe('a write that does not go through', () => {
  it('closes a page whose player another server has taken, and leaves the save alone', async () => {
    const key = 'saving-other-server';
    const page = await join(key);
    const { id } = await store.devPlayer(key, 'driftwood-rod');
    // As another server does once it has waited long enough.
    const there = await store.claim(id, { patience: 0 });
    change(page.server, page.room.sessionId, { type: 'catch', fish: sprat });
    await until(() => page.closed() !== undefined);
    expect(page.closed()).toBe(CLOSE_REPLACED);
    await page.server.saved();
    expect((await store.load(id)).book).toEqual([]);
    // The page that was closed did not let go of what is no longer its own.
    await store.setTitle(there, null);
  });

  it('closes the page to start again from the save, when it was refused', async () => {
    const page = await join('saving-refused');
    // A rod in hand that is no rod at all, to a database that wants one.
    change(page.server, page.room.sessionId, {
      type: 'rod',
      rodId: null as unknown as string,
    });
    await until(() => page.closed() !== undefined);
    expect(page.closed()).toBe(CLOSE_RELOAD);
    const again = await join('saving-refused');
    expect(again.welcome.rodId).toBe('driftwood-rod');
    await again.room.leave();
  });
});

describe('what a browser may ask for', () => {
  it('is a place on whichever island has room, not a room of its own or one it picks', async () => {
    const page = await join();
    const browser = new Client(endpoint);
    await expect(browser.create(ROOM_NAME)).rejects.toThrow('invalid method');
    await expect(browser.joinById(page.room.roomId)).rejects.toThrow('invalid method');
    await page.room.leave();
  });
});
