import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, type Place, SHOPS, WORLD_RULES } from '@fishly/content';
import {
  type BagMessage,
  type BagView,
  type CaughtFish,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { Change, Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { SPAWN } from './movement.ts';

/** Selling, buying and the bag, through a real room connection, into a database in memory. */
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

const sprat = (grams: number): CaughtFish => ({
  fishId: 'dock-sprat',
  grams,
  size: 'normal',
  value: 0,
  xp: 5,
  clean: true,
  isNew: false,
});

/** Joins as the stand-in under a key, keeping every bag and fishing message. */
async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
  joined.push(room);
  const bag: BagMessage[] = [];
  const fishing: ServerMessage[] = [];
  /** Bag and fishing messages, in the order they came. */
  const order: string[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    bag.push(message);
    order.push(`bag ${message.type}`);
  });
  room.onMessage(ROOM.fishing, (message: ServerMessage) => {
    fishing.push(message);
    order.push(`fishing ${message.type}`);
  });
  await until(() => bag.some((message) => message.type === 'bag'));
  const latest = (): BagView => {
    const views = bag.filter((message) => message.type === 'bag');
    const last = views[views.length - 1];
    if (last?.type !== 'bag') throw new Error('No bag yet');
    return last.bag;
  };
  /** Sends a request and waits for the bag that follows it. */
  const ask = async (request: unknown): Promise<BagMessage[]> => {
    const from = bag.length;
    room.send(ROOM.bag, request);
    await until(() => bag.slice(from).some((message) => message.type === 'bag'));
    return bag.slice(from);
  };
  /** Walks to a spot no faster than the room allows. */
  let at = { x: SPAWN.x, z: SPAWN.z };
  const walkTo = async (to: { x: number; z: number }): Promise<void> => {
    const step = WORLD_RULES.walkSpeed * 0.1 * 0.8;
    for (;;) {
      const dx = to.x - at.x;
      const dz = to.z - at.z;
      const left = Math.hypot(dx, dz);
      if (left < 0.01) break;
      const move = Math.min(step, left);
      at = { x: at.x + (dx / left) * move, z: at.z + (dz / left) * move };
      room.send(ROOM.move, { ...at, facing: 0 });
      await pause(100);
    }
    await pause(150);
  };
  const server = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    saved(): Promise<void>;
  };
  return { room, bag, fishing, order, latest, ask, walkTo, server };
}

/** A step short of a place's middle, where a player would stand. */
const inFront = (place: Place | undefined) => {
  if (!place) throw new Error('No such place');
  return { x: place.x, z: place.z + 1 };
};

describe('the bag in the room', () => {
  it('arrives on joining with the saved fish, coins and rods', async () => {
    const player = await store.devPlayer('shop-join', 'driftwood-rod');
    const itemId = randomUUID();
    await store.recordCatch(player.id, sprat(500), itemId);
    await store.changeCoins(player.id, 12, 'test');
    const page = await join('shop-join');
    expect(page.latest()).toMatchObject({
      coins: 12,
      capacity: SHOPS.bagSize,
      fish: [{ id: itemId, fishId: 'dock-sprat', grams: 500, favourite: false }],
      rods: ['driftwood-rod'],
    });
    await page.room.leave();
  });

  it('shows a new fish only after its reveal', async () => {
    const page = await join('shop-reveal');
    page.server.save(page.room.sessionId, { type: 'catch', fish: sprat(300) });
    await pause(150);
    expect(page.latest().fish).toEqual([]);
    page.server.show(page.room.sessionId, { type: 'landed', fish: sprat(300) });
    await until(() => page.latest().fish.length === 1);
    await page.room.leave();
  });

  it('sells only at the merchant, keeps favourites, and saves the coins', async () => {
    const player = await store.devPlayer('shop-sell', 'driftwood-rod');
    const ids = [randomUUID(), randomUUID(), randomUUID()];
    for (const itemId of ids) await store.recordCatch(player.id, sprat(1000), itemId);
    const page = await join('shop-sell');
    const worth = page.latest().fish[0]?.value ?? 0;
    expect(worth).toBeGreaterThan(0);

    expect(await page.ask({ type: 'sellAll' })).toEqual([
      { type: 'refused', problem: 'away' },
      { type: 'bag', bag: page.latest() },
    ]);
    // Marking a favourite and letting a fish go work anywhere.
    await page.ask({ type: 'favourite', itemId: ids[0], on: true });
    await page.ask({ type: 'release', itemId: ids[1] });
    expect(page.latest().fish.map((fish) => [fish.id, fish.favourite])).toEqual([
      [ids[0], true],
      [ids[2], false],
    ]);

    await page.walkTo(inFront(SHOPS.merchants[0]));
    const answer = await page.ask({ type: 'sellAll' });
    expect(answer[0]).toEqual({ type: 'sold', count: 1, coins: worth });
    expect(page.latest()).toMatchObject({ coins: worth, fish: [{ id: ids[0] }] });
    expect((await page.ask({ type: 'sell', itemId: ids[0] }))[0]).toEqual({
      type: 'refused',
      problem: 'favourite',
    });
    await page.server.saved();
    const saved = await store.load(player.id);
    expect(saved.coins).toBe(worth);
    expect(saved.fish.map((fish) => fish.id)).toEqual([ids[0]]);
    await page.room.leave();
  }, 30_000);

  it('sells a rod only at the rod shop, for coins, and then lets the player take it up', async () => {
    const player = await store.devPlayer('shop-rod', 'driftwood-rod');
    await store.changeCoins(player.id, 520, 'test');
    const page = await join('shop-rod');
    page.room.send(ROOM.fishing, { type: 'equip', rodId: 'quayside-rod' });
    expect((await page.ask({ type: 'buy', rodId: 'quayside-rod' }))[0]).toEqual({
      type: 'refused',
      problem: 'away',
    });
    // Not owned: the rod was not taken up.
    expect(page.fishing.some((message) => message.type === 'equipped')).toBe(false);

    await page.walkTo(inFront(SHOPS.rodShops[0]));
    expect((await page.ask({ type: 'buy', rodId: 'quayside-rod' }))[0]).toEqual({
      type: 'bought',
      rodId: 'quayside-rod',
    });
    expect(page.latest()).toMatchObject({ coins: 20, rods: ['driftwood-rod', 'quayside-rod'] });
    expect((await page.ask({ type: 'buy', rodId: 'lamplighter-rod' }))[0]).toEqual({
      type: 'refused',
      problem: 'coins',
    });
    page.room.send(ROOM.fishing, { type: 'equip', rodId: 'quayside-rod' });
    await until(() => page.fishing.some((message) => message.type === 'equipped'));
    await page.server.saved();
    const saved = await store.load(player.id);
    expect(saved).toMatchObject({ coins: 20, rods: ['quayside-rod'], rodId: 'quayside-rod' });
    await page.room.leave();
  }, 60_000);

  it('ignores a request that is not one', async () => {
    const page = await join('shop-junk');
    const count = page.bag.length;
    for (const junk of [
      null,
      'sell',
      { type: 'sell', itemId: 'not-an-id' },
      { type: 'favourite', itemId: randomUUID() },
      { type: 'buy', rodId: 'DROP TABLE' },
      { type: 'steal' },
    ]) {
      page.room.send(ROOM.bag, junk);
    }
    await pause(200);
    expect(page.bag.length).toBe(count);
    await page.room.leave();
  });
});
