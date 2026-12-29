import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { BAITS, BOAT_DOCKS, BOATS, LOOKS, SEA_MAP, SHOPS, WORLD_RULES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BagMessage,
  type BoatMessage,
  type CaughtFish,
  type ChartMessage,
  type Move,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  WalkMap,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { Fleet } from './Fleet.ts';
import type { IslandState } from './IslandState.ts';
import { SPAWN } from './movement.ts';
import { spotNear, walkSteps } from './testWalk.ts';

/** Buying, calling, boarding and sailing boats, through real room connections. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];
const [YARD, QUAY] = BOAT_DOCKS;
if (!YARD || !QUAY) throw new Error('Two docks are needed');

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

const lesson: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 100,
  size: 'normal',
  value: 0,
  xp: 30_000,
  clean: true,
  isNew: false,
};

/** Joins as a stand-in with these coins and boats, level 15 or so. */
async function join(devKey: string, boats: string[] = [], coins = 0) {
  const saved = await store.devPlayer(devKey, 'driftwood-rod');
  if (saved.xp === 0) await store.recordCatch(saved.id, lesson, crypto.randomUUID());
  if (coins) await store.changeCoins(saved.id, coins, 'test');
  await store.give(
    saved.id,
    boats.map((id) => ({ kind: 'boat', id }) as const),
  );
  const room = await new Client(endpoint).joinOrCreate<IslandState>(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const bag: BagMessage[] = [];
  const boat: BoatMessage[] = [];
  const moves: Move[] = [];
  const fishing: ServerMessage[] = [];
  const charts: ChartMessage[] = [];
  room.onMessage(ROOM.chart, (message: ChartMessage) => charts.push(message));
  room.onMessage(ROOM.bag, (message: BagMessage) => bag.push(message));
  room.onMessage(ROOM.boat, (message: BoatMessage) => boat.push(message));
  room.onMessage(ROOM.move, (message: Move) => moves.push(message));
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  await until(() => bag.some((message) => message.type === 'bag'));
  let at = { x: SPAWN.x, z: SPAWN.z };
  const walkTo = async (to: { x: number; z: number }): Promise<void> => {
    for (const spot of walkSteps(at, to, WORLD_RULES.walkSpeed * 0.35)) {
      at = spot;
      room.send(ROOM.move, { ...at, facing: 0 });
      await pause(40);
    }
    await pause(80);
  };
  /** Sends a boat request and gives the message or move that answers it. */
  const ask = async (request: unknown): Promise<BoatMessage | Move> => {
    const [b, m] = [boat.length, moves.length];
    room.send(ROOM.boat, request);
    await until(() => boat.length > b || moves.length > m);
    return (boat[b] ?? moves[m]) as BoatMessage | Move;
  };
  const me = () => {
    const player = room.state.players.get(room.sessionId);
    if (!player) throw new Error('Not in the room');
    return player;
  };
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    saved(): Promise<void>;
    seats: Map<string, { placed: Move & { at: number } }>;
  };
  /** Stands the player somewhere far off, as if they had sailed there, and takes a step. */
  const landAt = async (to: { x: number; z: number }): Promise<void> => {
    const seat = inside.seats.get(room.sessionId);
    if (!seat) throw new Error('No seat');
    seat.placed = { x: to.x, z: to.z, facing: 0, at: performance.now() };
    at = { x: to.x, z: to.z };
    room.send(ROOM.move, { ...at, facing: 0 });
    await until(() => Math.hypot(me().x - to.x, me().z - to.z) < 0.01);
  };
  return { saved, room, bag, boat, moves, fishing, charts, walkTo, landAt, ask, me, inside };
}

describe('boats in the room', () => {
  it('are sold at the boatyard only, for coins and a level, and kept', async () => {
    const page = await join('boat-buyer', [], 2000);
    const buy = async (boatId: string): Promise<BagMessage | undefined> => {
      const from = page.bag.length;
      page.room.send(ROOM.bag, { type: 'buyBoat', boatId });
      await until(() => page.bag.slice(from).some((message) => message.type === 'bag'));
      return page.bag[from];
    };
    expect(await buy('rowboat')).toEqual({ type: 'refused', problem: 'away' });
    await page.walkTo(spotNear(YARD, YARD.reach));
    expect(await buy('barrel-raft')).toEqual({ type: 'refused', problem: 'unknown' });
    expect(await buy('racing-cutter')).toEqual({ type: 'refused', problem: 'level' });
    expect(await buy('sailing-skiff')).toEqual({ type: 'refused', problem: 'coins' });
    expect(await buy('rowboat')).toMatchObject({ type: 'bought', kind: 'boat', id: 'rowboat' });
    expect(await buy('rowboat')).toEqual({ type: 'refused', problem: 'owned' });
    await page.inside.saved();
    const after = await store.load(page.saved.id);
    expect(after.boats).toEqual(['rowboat']);
    expect(after.coins).toBe(500);
    await page.room.leave();
  }, 20_000);

  it('are called to a dock, boarded, sailed and left, and go when their owner does', async () => {
    const owner = await join('boat-owner', ['rowboat', 'ketch']);
    const guest = await join('boat-guest');
    const third = await join('boat-third');
    const id = owner.room.sessionId;
    expect(await owner.ask({ type: 'call', boatId: 'rowboat' })).toEqual({
      type: 'refused',
      problem: 'away',
    });
    await Promise.all([owner, guest, third].map((one) => one.walkTo({ x: 0.9, z: 43.1 })));
    // The quay's own spot is at its end; the boat comes to its side.
    await owner.walkTo(spotNear(QUAY, QUAY.reach));
    expect(await owner.ask({ type: 'call', boatId: 'racing-cutter' })).toMatchObject({
      problem: 'unknown',
    });
    expect(await owner.ask({ type: 'call', boatId: 'rowboat' })).toMatchObject({ type: 'called' });
    await owner.walkTo({ x: 0.9, z: 43.1 });

    // A guest boards first; the owner's place is kept, so a third player does not fit.
    expect(await guest.ask({ type: 'board', ownerId: id })).toMatchObject({ aboard: id });
    expect(await third.ask({ type: 'board', ownerId: id })).toMatchObject({ problem: 'full' });
    expect(await third.ask({ type: 'sail', x: 9, z: 64, facing: 0 }).catch(() => 'silence')).toBe(
      'silence',
    );
    expect(await owner.ask({ type: 'board', ownerId: id })).toMatchObject({ aboard: id });

    // Walking on deck is in the boat's own places; off its edge, it is put right.
    guest.room.send(ROOM.move, { x: 0.1, z: 0.3, facing: 0, aboard: id });
    await until(() => Math.abs(guest.me().z - 0.3) < 0.01);
    guest.moves.length = 0;
    guest.room.send(ROOM.move, { x: 1.2, z: 0.3, facing: 0, aboard: id });
    await until(() => guest.moves.length > 0);
    expect(guest.moves[0]).toMatchObject({ aboard: id });
    expect(guest.moves[0]?.x).toBeCloseTo(0.1);

    // Out to sea a little at a time, with everyone aboard keeping their place on it.
    const berth = { ...owner.room.state.boats.get(id) } as Move;
    // East, away from the quay's side.
    const { z } = berth;
    let x = berth.x;
    for (let i = 0; i < 10; i++) {
      x += 0.35;
      owner.room.send(ROOM.boat, { type: 'sail', x, z, facing: 0 });
      await pause(100);
    }
    // Casting has to wait until it lies still.
    guest.room.send(ROOM.fishing, { type: 'cast', x, z: z + 0.3, facing: 0, power: 1 });
    await until(() => guest.fishing.some((message) => message.type === 'refused'));
    expect(owner.room.state.boats.get(id)?.x).toBeCloseTo(x, 1);
    expect(guest.me().z).toBeCloseTo(0.3);
    await pause(500);
    guest.fishing.length = 0;
    guest.room.send(ROOM.fishing, {
      type: 'cast',
      x: x + 0.1,
      z: z + 0.3,
      facing: 0,
      power: 1,
    });
    await until(() => guest.fishing.length > 0);
    expect(guest.fishing[0]).toMatchObject({ type: 'fishing' });
    // Setting off again brings the line in.
    owner.room.send(ROOM.boat, { type: 'sail', x: x + 0.3, z, facing: 0 });
    await until(() => guest.fishing.some((message) => message.type === 'refused'));

    // A leap across the sea goes only as far as the boat could.
    owner.boat.length = 0;
    owner.room.send(ROOM.boat, { type: 'sail', x: x + 40, z, facing: 0 });
    await until(() => owner.boat.length > 0);
    expect(owner.boat[0]).toMatchObject({ type: 'sail' });
    expect(owner.room.state.boats.get(id)?.x).toBeLessThan(x + 7);

    // The owner goes: so does the boat, and the guest stands at a dock.
    guest.moves.length = 0;
    await owner.room.leave();
    await until(() => guest.moves.length > 0 && guest.room.state.boats.size === 0);
    expect(guest.moves[0]?.aboard).toBeUndefined();
    expect(guest.me().aboard).toBe('');
    const { x: gx, z: gz } = guest.me();
    expect(
      Math.min(...BOAT_DOCKS.map((dock) => Math.hypot(gx - dock.x, gz - dock.z))),
    ).toBeLessThan(0.1);
    await guest.room.leave();
    await third.room.leave();
  }, 40_000);

  it('put their owner ashore beside the dock', async () => {
    const page = await join('boat-ashore', ['ketch']);
    await page.walkTo(spotNear(QUAY, QUAY.reach));
    await page.ask({ type: 'call', boatId: 'ketch' });
    const id = page.room.sessionId;
    expect(await page.ask({ type: 'board', ownerId: id })).toMatchObject({ aboard: id });
    expect(await page.ask({ type: 'call', boatId: 'ketch' })).toMatchObject({ problem: 'aboard' });
    // The owner boards at the helm, and takes it again from near by.
    const { helm } = BOATS.find((boat) => boat.id === 'ketch') ?? { helm: { x: 0, z: 0 } };
    expect(page.moves.at(-1)).toMatchObject(helm);
    page.room.send(ROOM.move, { x: 0.6, z: helm.z - 0.5, facing: 0, aboard: id });
    await until(() => Math.abs(page.me().x - 0.6) < 0.01);
    expect(await page.ask({ type: 'helm' })).toMatchObject({ ...helm, aboard: id });
    // The mooring is off the quay's end, so stepping ashore lands there.
    const back = await page.ask({ type: 'ashore' });
    expect(back).not.toHaveProperty('aboard');
    await until(() => page.me().aboard === '');
    await page.room.leave();
  }, 20_000);
});

describe('the islets', () => {
  const stack = BOAT_DOCKS.find((dock) => dock.name === "Pedlar's Stack");
  if (!stack) throw new Error('No landing');

  it('go on the chart when landed on, once, and stay there', async () => {
    const page = await join('islet-lander');
    await until(() => page.charts.length > 0);
    expect(page.charts[0]).toEqual({ visited: ['lanternquay'] });
    await page.landAt(stack);
    await until(() => page.charts.length > 1);
    const visited = ['lanternquay', 'pedlars-stack'];
    expect(page.charts[1]).toEqual({ visited, found: 'pedlars-stack' });
    await page.walkTo({ x: stack.x + 1, z: stack.z + 1 });
    expect(page.charts).toHaveLength(2);
    await page.inside.saved();
    expect((await store.load(page.saved.id)).visited).toEqual(['pedlars-stack']);
    await page.room.leave();
    const again = await join('islet-lander');
    await until(() => again.charts.length > 0);
    expect(again.charts[0]).toEqual({ visited });
    await again.room.leave();
  }, 20_000);

  it('send home a player who owns no boat, and nobody else', async () => {
    const page = await join('islet-stranded');
    // Not from home, where there is nothing to be taken from.
    expect(await page.ask({ type: 'home' })).toMatchObject({ problem: 'away' });
    await page.walkTo(spotNear(QUAY, QUAY.reach));
    expect(await page.ask({ type: 'home' })).toMatchObject({ problem: 'away' });
    await page.landAt(stack);
    expect(await page.ask({ type: 'home' })).toMatchObject({ x: YARD.x, z: YARD.z });
    await page.room.leave();
    const owner = await join('islet-owner', ['rowboat']);
    await owner.landAt(stack);
    expect(await owner.ask({ type: 'home' })).toMatchObject({ problem: 'unknown' });
    expect(await owner.ask({ type: 'call', boatId: 'rowboat' })).toMatchObject({ type: 'called' });
    await owner.room.leave();
  }, 20_000);

  it('sell bait at the trader, and no other gear', async () => {
    const page = await join('islet-shopper', [], 5000);
    const [shop] = SHOPS.baitShops;
    if (!shop) throw new Error('No bait shop');
    await page.landAt(spotNear(shop, shop.reach));
    const buy = async (request: unknown): Promise<BagMessage | undefined> => {
      const from = page.bag.length;
      page.room.send(ROOM.bag, request);
      await until(() => page.bag.slice(from).some((message) => message.type === 'bag'));
      return page.bag[from];
    };
    const bait = BAITS.find((one) => one.soldIn !== null && one.level <= 5);
    if (!bait) throw new Error('No bait');
    expect(await buy({ type: 'buyBait', baitId: bait.id, count: 1 })).toMatchObject({
      type: 'bought',
      kind: 'bait',
    });
    expect(await buy({ type: 'buy', rodId: 'quayside-rod' })).toMatchObject({ problem: 'away' });
    await page.room.leave();
  }, 20_000);

  it('sell what Coral Steps makes at its own stall: rods, bobbers and bait, but no bags', async () => {
    const { id } = await store.devPlayer('steps-shopper', 'driftwood-rod');
    // Far enough on for every rod of the stall.
    await store.pay(id, { coins: 0, xp: 100_000 }, 'test');
    const page = await join('steps-shopper', [], 60_000);
    const shop = SHOPS.rodShops.find((one) => one.wares === 'coral-steps');
    if (!shop) throw new Error('No shop at Coral Steps');
    await page.landAt(spotNear(shop, shop.reach));
    const buy = async (request: unknown): Promise<BagMessage | undefined> => {
      const from = page.bag.length;
      page.room.send(ROOM.bag, request);
      await until(() => page.bag.slice(from).some((message) => message.type === 'bag'));
      return page.bag[from];
    };
    const bought = { type: 'bought' };
    expect(await buy({ type: 'buy', rodId: 'spillway-rod' })).toMatchObject(bought);
    expect(await buy({ type: 'buyBobber', bobberId: 'pearl-clam' })).toMatchObject(bought);
    expect(await buy({ type: 'buyBait', baitId: 'lugworm', count: 1 })).toMatchObject(bought);
    // Half of the island's page has to be caught first.
    expect(await buy({ type: 'buy', rodId: 'reefheart-rod' })).toMatchObject({ problem: 'needs' });
    for (const other of [
      { type: 'buy', rodId: 'quayside-rod' },
      { type: 'buyBobber', bobberId: 'bath-duck' },
      { type: 'buyBag', bagId: 'wicker-creel' },
    ]) {
      expect(await buy(other)).toMatchObject({ type: 'refused', problem: 'away' });
    }
    await page.room.leave();
  }, 20_000);
});

describe('the fleet', () => {
  const map = SEA_MAP;
  const skiff = BOATS.find((boat) => boat.id === 'sailing-skiff');
  if (!skiff) throw new Error('No skiff');
  const set = () => {
    const fleet = new Fleet(CONTENT, new WalkMap(map));
    const afloat = fleet.call('me', skiff, QUAY, 0);
    if (!afloat) throw new Error('No mooring');
    return { fleet, afloat };
  };

  it('never lets a boat run faster than it can, however often it reports', () => {
    const { fleet, afloat } = set();
    const from = afloat.at.x;
    for (let ms = 20; ms <= 1000; ms += 20) {
      fleet.sail('me', { ...afloat.at, x: afloat.at.x + 5 }, ms);
    }
    expect(afloat.at.x - from).toBeLessThanOrEqual(skiff.speed * 1.2 + 0.01);
    expect(afloat.at.x - from).toBeGreaterThan(skiff.speed);
  });

  it('lets none through a dock or onto land', () => {
    const { fleet, afloat } = set();
    const { x, z } = afloat.at;
    // West, through the quay it lies beside.
    for (let ms = 100; ms <= 6000; ms += 100) {
      fleet.sail('me', { ...afloat.at, x: afloat.at.x - 0.6 }, ms);
    }
    expect(afloat.at.x).toBeGreaterThan(x - 0.8);
    for (let ms = 6100; ms <= 12_000; ms += 100) {
      fleet.sail('me', { ...afloat.at, z: afloat.at.z - 0.6 }, ms);
    }
    expect(afloat.at.z).toBeGreaterThan(z - 12);
  });
});
