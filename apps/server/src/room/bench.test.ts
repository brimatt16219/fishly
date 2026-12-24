import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { BENCH, LOOKS, RECIPES } from '@fishly/content';
import {
  type BagMessage,
  type BagView,
  type BenchMessage,
  type BenchRequest,
  type CaughtFish,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { items, ledger, players, stock, stockLog } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Bag } from './Bag.ts';
import { islandSettings } from './IslandRoom.ts';
import type { Placed } from './movement.ts';

/** Making things at the workbench, through a real room, into a database in memory. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
const joined: Room[] = [];
const usual = islandSettings.content;
beforeAll(async () => {
  // No jobs of the week: one of them pays for making something, to whoever happens to be dealt it.
  islandSettings.content = { ...usual, week: { ...usual.week, level: 1_000 } };
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
}, 30_000);
afterAll(async () => {
  for (const room of joined) if (room.connection.isOpen) await room.leave();
  await server.close();
  await database.close();
  islandSettings.content = usual;
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

const LOTS = 60;
const [bench] = BENCH.benches;
if (!bench) throw new Error('No bench');
const all = (count: number): Record<string, number> =>
  Object.fromEntries(RECIPES.flatMap(({ parts }) => parts.map(({ id }) => [id, count])));

interface Seat {
  bag: Bag;
  placed: Placed;
  deeds: Promise<void>;
  saving: Promise<void>;
}

/** Joins as a stand-in with this much, stood at a bench unless told otherwise. */
async function join(
  devKey: string,
  { coins = 100_000, xp = 400_000, parts = LOTS, at = bench as { x: number; z: number } } = {},
) {
  const { id: playerId } = await store.devPlayer(devKey, 'driftwood-rod');
  await store.pay(playerId, { coins, xp, stock: all(parts) }, 'test');
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const views: BagView[] = [];
  const heard: BenchMessage[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    if (message.type === 'bag') views.push(message.bag);
  });
  room.onMessage(ROOM.bench, (message: BenchMessage) => heard.push(message));
  await until(() => views.length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, Seat>;
  };
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  seat.placed = { ...seat.placed, x: at.x, z: at.z };
  const ask = async (request: BenchRequest): Promise<BenchMessage | undefined> => {
    const before = heard.length;
    room.send(ROOM.bench, request);
    await until(() => heard.length > before);
    return heard.at(-1);
  };
  const make = (recipeId: string, times = 1) => ask({ type: 'make', recipeId, times });
  return { room, seat, playerId, heard, make, view: () => views.at(-1) as BagView };
}

const fish = (more: Partial<CaughtFish> = {}): CaughtFish => ({
  fishId: 'kelp-wrasse',
  grams: 800,
  size: 'normal',
  value: 20,
  xp: 0,
  clean: true,
  isNew: false,
  ...more,
});

describe('the workbench', () => {
  it('makes a thing for its parts and coins, once, with its XP', async () => {
    const page = await join('bench-once');
    const before = await store.load(page.playerId);
    expect(await page.make('bollard-rod')).toEqual({
      type: 'made',
      recipeId: 'bollard-rod',
      times: 1,
      xp: 1000,
    });
    await until(() => page.view().rods.includes('bollard-rod'));
    expect(page.view().pouch['sea-oak']).toBe(LOTS - 8);
    expect(await page.make('bollard-rod')).toEqual({ type: 'refused', problem: 'owned' });
    const after = await store.load(page.playerId);
    expect(after.rods).toEqual(['bollard-rod']);
    expect(before.coins - after.coins).toBe(900);
    // And 212 for a rod of their own: 100, and 8 for each of the 14 levels it asks for.
    expect(after.xp - before.xp).toBe(1000 + 212);
    expect(after.stock['tarred-twine']?.count).toBe(LOTS - 6);
  });

  it('makes bait, relics and decorations again and again, so many at a time', async () => {
    const page = await join('bench-again');
    expect(await page.make('twist-of-bait', 3)).toMatchObject({ type: 'made', times: 3, xp: 0 });
    expect(await page.make('clay-relic', 2)).toMatchObject({ type: 'made' });
    expect(await page.make('pot-buoy', 2)).toMatchObject({ type: 'made' });
    await page.seat.saving;
    const saved = await store.load(page.playerId);
    expect(saved.baits['changeling-grub']).toBe(30);
    expect(saved.stock['clay-relic']?.count).toBe(LOTS + 2);
    expect(saved.hall.decor.filter((id) => id === 'pot-buoy')).toHaveLength(2);
    expect(saved.stock['tarred-twine']?.count).toBe(LOTS - 6 - 10 - 6);
    expect(page.view().baits).toContainEqual({ id: 'changeling-grub', count: 30 });
  });

  it('says why not, and changes nothing', async () => {
    const far = await join('bench-away', { at: { x: 2, z: 12 } });
    expect(await far.make('wicker-pot')).toEqual({ type: 'refused', problem: 'away' });
    const young = await join('bench-young', { xp: 0 });
    expect(await young.make('wicker-pot')).toEqual({ type: 'refused', problem: 'level' });
    const poor = await join('bench-poor', { coins: 50 });
    expect(await poor.make('wicker-pot')).toEqual({ type: 'refused', problem: 'coins' });
    const bare = await join('bench-bare', { parts: 2 });
    expect(await bare.make('wicker-pot')).toEqual({ type: 'refused', problem: 'parts' });
    const page = await join('bench-whynot');
    expect(await page.make('brass-thimble')).toEqual({ type: 'refused', problem: 'needs' });
    expect(await page.make('moss-perch')).toEqual({ type: 'refused', problem: 'fish' });
    expect(await page.make('no-such-thing')).toEqual({ type: 'refused', problem: 'unknown' });
    expect(await page.make('wicker-pot', 2)).toEqual({ type: 'refused', problem: 'unknown' });
    const log = await database.db.select().from(stockLog);
    expect(
      log.filter(({ playerId }) => playerId === page.playerId).every(({ change }) => change > 0),
    ).toBe(true);
    expect((await store.load(page.playerId)).coins).toBe(100_000);
  });

  it('takes the plainest fish in the coat it asks for, and never a favourite', async () => {
    const devKey = 'bench-coat';
    const { id } = await store.devPlayer(devKey, 'driftwood-rod');
    const ids = {
      light: randomUUID(),
      heavy: randomUUID(),
      kept: randomUUID(),
      shiny: randomUUID(),
    };
    await store.recordCatch(id, fish({ coat: 'mossback', grams: 500 }), ids.light);
    await store.recordCatch(id, fish({ coat: 'mossback', grams: 900 }), ids.heavy);
    await store.recordCatch(id, fish({ coat: 'mossback', grams: 100 }), ids.kept);
    await store.recordCatch(id, fish({ coat: 'mossback', grams: 100, shiny: true }), ids.shiny);
    await store.setFavourite(id, ids.kept, true);
    const page = await join(devKey);
    expect(await page.make('moss-perch')).toMatchObject({ type: 'made' });
    const left = (await store.load(id)).fish.map((one) => one.id);
    expect(left.sort()).toEqual([ids.heavy, ids.kept, ids.shiny].sort());
    expect(
      page
        .view()
        .fish.map((one) => one.id)
        .sort(),
    ).toEqual(left);
    expect(await page.make('moss-perch', 2)).toEqual({ type: 'refused', problem: 'fish' });
  });

  it('pays once when two are asked for in one moment', async () => {
    // Coins and parts for one of them only.
    const page = await join('bench-both', { coins: 100, parts: 3 });
    const { room, heard } = page;
    room.send(ROOM.bench, { type: 'make', recipeId: 'wicker-pot', times: 1 });
    room.send(ROOM.bench, { type: 'make', recipeId: 'pot-buoy', times: 1 });
    room.send(ROOM.bench, { type: 'make', recipeId: 'wicker-pot', times: 1 });
    await until(() => heard.length === 3);
    expect(heard.map((one) => (one.type === 'made' ? one.recipeId : one.problem))).toEqual([
      'wicker-pot',
      'parts',
      'owned',
    ]);
    const saved = await store.load(page.playerId);
    expect(saved.coins).toBe(0);
    expect(saved.traps).toEqual(['wicker-pot']);
    expect(page.seat.bag.coins).toBe(0);
  });

  it('gives all of it back when the database says no', async () => {
    const page = await join('bench-refused');
    // Somebody else's server made it a moment ago: this room does not know.
    await store.buyItem(page.playerId, 'rod', 'mosaic-rod', 0);
    expect(await page.make('mosaic-rod')).toEqual({ type: 'refused', problem: 'owned' });
    expect(page.seat.bag.coins).toBe(100_000);
    expect(page.seat.bag.pouch.count('stair-chip')).toBe(LOTS);
    const saved = await store.load(page.playerId);
    expect(saved.coins).toBe(100_000);
    expect(saved.stock['stair-chip']?.count).toBe(LOTS);
  });

  it('keeps the recipe that is followed until it is made', async () => {
    const page = await join('bench-follow');
    page.room.send(ROOM.bench, { type: 'follow', recipeId: 'wicker-pot' });
    await until(() => page.view().recipe === 'wicker-pot');
    page.room.send(ROOM.bench, { type: 'follow', recipeId: 'no-such-thing' });
    await until(() => page.view().recipe === null);
    page.room.send(ROOM.bench, { type: 'follow', recipeId: 'wicker-pot' });
    await until(() => page.view().recipe === 'wicker-pot');
    await page.seat.saving;
    expect((await store.load(page.playerId)).recipe).toBe('wicker-pot');
    await page.make('wicker-pot');
    await until(() => page.view().recipe === null);
    await page.seat.saving;
    expect((await store.load(page.playerId)).recipe).toBeNull();
  });

  it('adds up in the database whatever is made', async () => {
    const page = await join('bench-audit');
    for (const [id, times] of [
      ['twist-of-bait', 2],
      ['pot-buoy', 1],
      ['glass-float', 1],
      ['clay-relic', 3],
      ['slatted-pot', 1],
      ['gullwake-rod', 1],
    ] as const) {
      expect((await page.make(id, times))?.type, id).toBe('made');
    }
    const { playerId } = page;
    const [player] = await database.db.select().from(players).where(eq(players.id, playerId));
    const coins = await database.db.select().from(ledger).where(eq(ledger.playerId, playerId));
    expect(coins.reduce((sum, { change }) => sum + change, 0)).toBe(player?.coins);
    const rows = await database.db.select().from(stock).where(eq(stock.playerId, playerId));
    const log = await database.db.select().from(stockLog).where(eq(stockLog.playerId, playerId));
    for (const { contentId, count } of rows) {
      const lines = log.filter((line) => line.contentId === contentId);
      expect(
        lines.reduce((sum, { change }) => sum + change, 0),
        contentId,
      ).toBe(count);
      expect(page.seat.bag.pouch.count(contentId), contentId).toBe(count);
    }
    const owned = await database.db.select().from(items).where(eq(items.playerId, playerId));
    expect(owned.map(({ contentId }) => contentId).sort()).toEqual([
      'glass-float',
      'gullwake-rod',
      'pot-buoy',
      'slatted-pot',
    ]);
  });
});
