import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { FISH, LOOKS, type Place, SHOPS, WORLD_RULES } from '@fishly/content';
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
import { legsTo, spotNear } from './testWalk.ts';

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
  /** Walks to a spot round whatever is in the way, no faster than the room allows. */
  let at = { x: SPAWN.x, z: SPAWN.z };
  const walkTo = async (to: { x: number; z: number }): Promise<void> => {
    for (const leg of legsTo(at, to, WORLD_RULES.walkSpeed * 0.3)) {
      if ('door' in leg) {
        room.send(ROOM.door, { type: 'through', door: leg.door, side: leg.side });
        at = { x: leg.out.x, z: leg.out.z };
        await pause(150);
        continue;
      }
      for (const spot of leg.steps) {
        at = spot;
        room.send(ROOM.move, { ...at, facing: 0 });
        await pause(100);
      }
    }
    await pause(150);
  };
  const server = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    baitTaken(id: string, baitId: string): void;
    saved(): Promise<void>;
  };
  return { room, bag, fishing, order, latest, ask, walkTo, server };
}

/** A step short of a place's middle, where a player would stand. */
const inFront = (place: Place | undefined) => {
  if (!place) throw new Error('No such place');
  return spotNear(place, place.reach);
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
      bagId: 'old-satchel',
      capacity: 30,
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

  it('sells a larger bag at the shop, sells fish by rarity, and saves both', async () => {
    const player = await store.devPlayer('shop-bags', 'driftwood-rod');
    await store.changeCoins(player.id, 250, 'test');
    const ids = [randomUUID(), randomUUID()] as const;
    await store.recordCatch(player.id, sprat(1000), ids[0]);
    await store.recordCatch(player.id, { ...sprat(1000), fishId: 'kelp-wrasse' }, ids[1]);
    const page = await join('shop-bags');
    const buy = { type: 'buyBag', bagId: 'wicker-creel' } as const;
    expect((await page.ask(buy))[0]).toEqual({ type: 'refused', problem: 'away' });

    await page.walkTo(inFront(SHOPS.merchants[0]));
    expect((await page.ask({ type: 'sellAll', upTo: 'common' }))[0]).toMatchObject({
      type: 'sold',
      count: 1,
    });
    expect(page.latest().fish.map((fish) => fish.id)).toEqual([ids[1]]);

    await page.walkTo(inFront(SHOPS.rodShops[0]));
    expect((await page.ask(buy))[0]).toEqual({
      type: 'bought',
      kind: 'bag',
      id: 'wicker-creel',
      count: 1,
    });
    expect(page.latest()).toMatchObject({ bagId: 'wicker-creel', capacity: 40 });
    expect((await page.ask(buy))[0]).toEqual({ type: 'refused', problem: 'owned' });
    await page.server.saved();
    const { coins } = page.latest();
    expect(await store.load(player.id)).toMatchObject({ coins, bags: ['wicker-creel'] });
    await page.room.leave();

    const again = await join('shop-bags');
    expect(again.latest()).toMatchObject({ coins, capacity: 40 });
    await again.room.leave();
  }, 60_000);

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
      kind: 'rod',
      id: 'quayside-rod',
      count: 1,
    });
    expect(page.latest()).toMatchObject({ coins: 20, rods: ['driftwood-rod', 'quayside-rod'] });
    // The next one asks for a level first, and then for its deed (`rodDeeds.test.ts`).
    expect((await page.ask({ type: 'buy', rodId: 'lamplighter-rod' }))[0]).toEqual({
      type: 'refused',
      problem: 'level',
    });
    // Made and sold on another island.
    expect((await page.ask({ type: 'buy', rodId: 'stairwright-rod' }))[0]).toEqual({
      type: 'refused',
      problem: 'away',
    });
    page.room.send(ROOM.fishing, { type: 'equip', rodId: 'quayside-rod' });
    await until(() => page.fishing.some((message) => message.type === 'equipped'));
    // Everyone sees the rod.
    const state = page.room.state as { players: Map<string, { rod: string }> };
    await until(() => state.players.get(page.room.sessionId)?.rod === 'quayside-rod');
    await page.server.saved();
    const saved = await store.load(player.id);
    expect(saved).toMatchObject({ coins: 20, rods: ['quayside-rod'], rodId: 'quayside-rod' });
    await page.room.leave();
  }, 60_000);

  it('sells bait and bobbers there too, spends bait at a bite, and saves it all', async () => {
    const player = await store.devPlayer('shop-gear', 'driftwood-rod');
    await store.changeCoins(player.id, 300, 'test');
    // Every Lanternquay fish caught before there were charms or bobbers to earn.
    for (const fish of FISH) {
      await store.recordCatch(player.id, { ...sprat(100), fishId: fish.id }, randomUUID());
    }
    const page = await join('shop-gear');
    expect(page.bag.find((message) => message.type === 'earned')).toEqual({
      type: 'earned',
      things: [
        { kind: 'charm', id: 'harbour-knot' },
        { kind: 'charm', id: 'worn-cork' },
        { kind: 'charm', id: 'moth-jar' },
        { kind: 'charm', id: 'salt-compass' },
        { kind: 'charm', id: 'keepers-pebble' },
        { kind: 'charm', id: 'thimble-bell' },
        { kind: 'charm', id: 'warm-penny' },
        { kind: 'charm', id: 'unmelting-pane' },
        { kind: 'bobber', id: 'quay-lantern' },
        { kind: 'bobber', id: 'little-whale' },
        { kind: 'bobber', id: 'dreaming-god' },
        { kind: 'bobber', id: 'swallowed-bell' },
        { kind: 'bobber', id: 'counted-sheep' },
        { kind: 'bobber', id: 'raised-hand' },
        { kind: 'bobber', id: 'odd-mitten' },
        { kind: 'bobber', id: 'moth-lamp' },
        { kind: 'boat', id: 'barrel-raft' },
        { kind: 'boat', id: 'paper-ship' },
        { kind: 'boat', id: 'scallop' },
        { kind: 'boat', id: 'lily-pad' },
        { kind: 'boat', id: 'fire-basket' },
        { kind: 'boat', id: 'ice-floe' },
        { kind: 'boat', id: 'blown-umbrella' },
        { kind: 'boat', id: 'pipe-organ' },
        { kind: 'boat', id: 'night-barge' },
        { kind: 'boat', id: 'rib-boat' },
        { kind: 'boat', id: 'lost-cloud' },
        { kind: 'decor', id: 'quay-in-a-bottle' },
        { kind: 'decor', id: 'whale-bones' },
        { kind: 'decor', id: 'tiny-stair' },
        { kind: 'decor', id: 'bell-in-the-weeds' },
        { kind: 'decor', id: 'four-anvils' },
        { kind: 'decor', id: 'rope-ladder' },
        { kind: 'decor', id: 'marrow-lamp' },
      ],
    });
    const refused = async (request: unknown) => (await page.ask(request))[0];
    expect(await refused({ type: 'buyBait', baitId: 'lugworm', count: 10 })).toEqual({
      type: 'refused',
      problem: 'away',
    });
    expect(await refused({ type: 'bait', baitId: 'lugworm' })).toMatchObject({
      problem: 'unknown',
    });
    // Nobody has given them this one.
    expect(await refused({ type: 'charm', charmId: 'loose-thread', on: true })).toMatchObject({
      problem: 'unknown',
    });

    await page.walkTo(inFront(SHOPS.rodShops[0]));
    expect((await page.ask({ type: 'buyBait', baitId: 'lugworm', count: 10 }))[0]).toEqual({
      type: 'bought',
      kind: 'bait',
      id: 'lugworm',
      count: 10,
    });
    await page.ask({ type: 'buyBobber', bobberId: 'bath-duck' });
    await page.ask({ type: 'bait', baitId: 'lugworm' });
    await page.ask({ type: 'bobber', bobberId: 'bath-duck' });
    expect(page.latest()).toMatchObject({
      coins: 30,
      baits: [{ id: 'lugworm', count: 10 }],
      bait: 'lugworm',
      bobbers: [
        'red-cap',
        'bath-duck',
        'quay-lantern',
        'little-whale',
        'dreaming-god',
        'swallowed-bell',
        'counted-sheep',
        'raised-hand',
        'odd-mitten',
        'moth-lamp',
      ],
      bobber: 'bath-duck',
    });
    // Everyone sees the bobber.
    const state = page.room.state as { players: Map<string, { bobber: string }> };
    await until(() => state.players.get(page.room.sessionId)?.bobber === 'bath-duck');

    page.server.baitTaken(page.room.sessionId, 'lugworm');
    await until(() => page.latest().baits[0]?.count === 9);
    await page.server.saved();
    expect(await store.load(player.id)).toMatchObject({
      coins: 30,
      baits: { lugworm: 9 },
      bait: 'lugworm',
      bobber: 'bath-duck',
    });
    // The database gives them in no fixed order; the bag puts them in the game data's.
    expect((await store.load(player.id)).charms.sort()).toEqual([
      'harbour-knot',
      'keepers-pebble',
      'moth-jar',
      'salt-compass',
      'thimble-bell',
      'unmelting-pane',
      'warm-penny',
      'worn-cork',
    ]);
    await page.room.leave();
    // Back again: all as it was, and nothing is earned twice.
    const again = await join('shop-gear');
    expect(again.latest()).toMatchObject({
      bait: 'lugworm',
      bobber: 'bath-duck',
      charms: [
        'harbour-knot',
        'worn-cork',
        'moth-jar',
        'salt-compass',
        'keepers-pebble',
        'thimble-bell',
        'warm-penny',
        'unmelting-pane',
      ],
    });
    expect(again.bag.some((message) => message.type === 'earned')).toBe(false);
    await again.room.leave();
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
