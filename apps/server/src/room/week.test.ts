import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { BENCH, LOOKS, SHOPS, STOCK, WEEK } from '@fishly/content';
import {
  type BagMessage,
  type BagView,
  type CaughtFish,
  type LandedIn,
  ROOM,
  ROOM_NAME,
  type WeekMessage,
  type WeekTask,
  type WeekView,
  weekAt,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { ledger, stockLog, weeks, weekTasks } from '../db/schema.ts';
import type { Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Bag } from './Bag.ts';
import type { Placed } from './movement.ts';

/** The Tide Table, through a real room, into a database in memory. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
const joined: Room[] = [];
beforeAll(async () => {
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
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

interface Seat {
  bag: Bag;
  placed: Placed;
  deeds: Promise<void>;
  saving: Promise<void>;
}
interface Inside {
  seats: Map<string, Seat>;
  save: (id: string, change: unknown) => void;
  show: (id: string, sight: Sight) => void;
}

/** A table with these jobs first, and the rest of it jobs that nothing here moves on. */
function table(...first: Partial<WeekTask>[]): WeekTask[] {
  const still = ['traps', 'nets', 'visit', 'chest', 'draw', 'crates', 'shoal', 'bring', 'twilight'];
  return Array.from({ length: 9 }, (_, slot) => ({
    kindId: still[slot] ?? '',
    about: null,
    goal: 3,
    coins: 100,
    xp: 10,
    ...first[slot],
  }));
}

const thisWeek = () => weekAt(Date.now()).week;

async function join(
  devKey: string,
  { xp = 400_000, tasks = undefined as WeekTask[] | undefined } = {},
) {
  const { id: playerId } = await store.devPlayer(devKey, 'driftwood-rod');
  const stock = { 'tarred-twine': 5, 'sea-oak': 3 };
  await store.pay(playerId, { coins: 1_000, xp, stock }, 'test');
  if (tasks) await store.dealWeek(playerId, thisWeek(), tasks);
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const views: BagView[] = [];
  const heard: WeekMessage[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    if (message.type === 'bag') views.push(message.bag);
  });
  room.onMessage(ROOM.week, (message: WeekMessage) => heard.push(message));
  await until(() => views.length > 0);
  // The table comes after the bag.
  if (tasks) await until(() => heard.some(({ type }) => type === 'week'));
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as Inside;
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  /** Lands a fish as the player's own host would. */
  const land = (more: Partial<CaughtFish> = {}, how = { shoal: false, baited: false }) => {
    const fish: CaughtFish = {
      fishId: 'kelp-wrasse',
      grams: 800,
      size: 'normal',
      value: 20,
      xp: 0,
      clean: true,
      isNew: false,
      ...more,
    };
    const water: LandedIn = {
      area: 'lanternquay',
      habitat: 'harbour',
      time: 'day',
      weather: 'clear',
    };
    inside.save(room.sessionId, { type: 'catch', fish, water, how, drops: [] });
    inside.show(room.sessionId, { type: 'landed', fish });
  };
  const saved = async () => {
    await seat.deeds;
    await seat.saving;
    return store.load(playerId);
  };
  const done = () => heard.flatMap((one) => (one.type === 'done' ? [one] : []));
  const view = (): WeekView => {
    const last = heard.filter((one) => one.type === 'week').at(-1);
    if (last?.type !== 'week') throw new Error('No table');
    return last.view;
  };
  return { room, seat, playerId, heard, land, saved, done, view, bag: () => views.at(-1) };
}

describe('the table', () => {
  it('is dealt once a week to whoever is far enough, and is the same on the next visit', async () => {
    const page = await join('week-deal');
    await until(() => page.heard.some((one) => one.type === 'week'));
    const { tasks, swapsLeft, cards } = page.view();
    expect(tasks).toHaveLength(9);
    expect([swapsLeft, cards]).toEqual([WEEK.swaps, 0]);
    // Somebody with no boat, trap or net is sent for nothing they cannot do.
    for (const { kindId } of tasks) {
      expect(WEEK.kinds.find(({ id }) => id === kindId)?.needs).toBeUndefined();
    }
    const saved = await page.saved();
    expect(saved.week?.tasks.map(({ kindId }) => kindId)).toEqual(tasks.map((one) => one.kindId));
    await page.room.leave();
    const again = await join('week-deal');
    await until(() => again.heard.some((one) => one.type === 'week'));
    expect(again.view().tasks).toEqual(tasks);
  });

  it('is dealt anew when the last one is over, and what was half done is gone', async () => {
    const { id } = await store.devPlayer('week-old', 'driftwood-rod');
    await store.dealWeek(id, thisWeek() - 1, table({ kindId: 'land' }));
    const page = await join('week-old');
    await until(() => page.heard.some((one) => one.type === 'week'));
    const saved = await page.saved();
    expect(saved.week?.week).toBe(thisWeek());
    const rows = await database.db.select().from(weeks).where(eq(weeks.playerId, id));
    expect(rows).toHaveLength(2);
  });

  it('is not there for a beginner', async () => {
    const page = await join('week-new', { xp: 100 });
    page.room.send(ROOM.week, { type: 'look' });
    await until(() => page.heard.length > 0);
    await pause(1_200);
    expect(page.heard).toEqual([{ type: 'refused', problem: 'level' }]);
    expect((await page.saved()).week).toBeNull();
  });
});

describe('a job', () => {
  it('counts what was done and pays at once, one time', async () => {
    const tasks = table(
      { kindId: 'land', goal: 2, coins: 75, xp: 130 },
      { kindId: 'coat', goal: 4 },
    );
    const page = await join('week-pay', { tasks });
    const before = await page.saved();
    page.land();
    expect((await page.saved()).week?.tasks[0]?.count).toBe(1);
    page.land({ coat: 'mossback' });
    page.land();
    await until(() => page.done().length > 0);
    const after = await page.saved();
    expect(page.done()).toHaveLength(1);
    expect(page.done()[0]).toMatchObject({ coins: 75, xp: 130, done: 1 });
    expect(after.coins - before.coins).toBe(75);
    expect(after.xp - before.xp).toBe(130);
    expect(after.week?.tasks.slice(0, 2).map(({ count }) => count)).toEqual([2, 1]);
    // A second page with an old memory cannot be paid for it again.
    const [first] = after.week?.tasks ?? [];
    if (!first) throw new Error('No job');
    await page.room.leave();
    await expect(
      store.moveWeek(page.playerId, {
        week: thisWeek(),
        tasks: [{ ...first, slot: 0 }],
        pay: { coins: 75, xp: 130 },
        card: false,
        things: [],
      }),
    ).rejects.toThrow('already');
    expect((await store.load(page.playerId)).coins).toBe(after.coins);
  });

  it('about selling counts only fish that came on the line', async () => {
    const page = await join('week-sell', { tasks: table({ kindId: 'sell', goal: 10_000 }) });
    const [merchant] = SHOPS.merchants;
    if (!merchant) throw new Error('No merchant');
    page.seat.placed = { ...page.seat.placed, x: merchant.x, z: merchant.z };
    const trapped: CaughtFish = {
      fishId: 'kelp-wrasse',
      grams: 5_000,
      size: 'normal',
      value: 20,
      xp: 0,
      clean: false,
      isNew: false,
    };
    page.seat.bag.add(randomUUID(), trapped, false);
    page.land();
    const own = page.seat.bag.view().fish.find(({ grams }) => grams === 800)?.value ?? 0;
    const sale = page.seat.bag.sellAll();
    expect(sale).toMatchObject({ ok: true, onLine: own });
    expect(sale.ok && sale.coins).toBeGreaterThan(own);
    page.land();
    page.room.send(ROOM.bag, { type: 'sellAll' });
    await until(() => page.view().tasks[0]?.count === own);
  });

  it('about the workbench is done there', async () => {
    const page = await join('week-make', { tasks: table({ kindId: 'make', goal: 1 }) });
    const [bench] = BENCH.benches;
    if (!bench) throw new Error('No bench');
    page.seat.placed = { ...page.seat.placed, x: bench.x, z: bench.z };
    page.room.send(ROOM.bench, { type: 'make', recipeId: 'wicker-pot', times: 1 });
    await until(() => page.done().length === 1);
  });
});

describe('the prizes', () => {
  it('come at three, six and nine, with a card and the look it earns', async () => {
    const all = Array.from({ length: 9 }, () => ({ kindId: 'land', goal: 2 }));
    const page = await join('week-full', {
      tasks: table(
        ...all.map((one, i) => ({ ...one, goal: 1 + (i > 2 ? 1 : 0) + (i > 5 ? 1 : 0) })),
      ),
    });
    page.land();
    await until(() => page.done().length === 3);
    const third = page.done()[2]?.prize;
    expect(Object.values(third?.bait ?? {}).every((count) => count > 0)).toBe(true);
    page.land();
    await until(() => page.done().length === 6);
    const sixth = page.done()[5]?.prize?.stock ?? {};
    expect(sixth['clay-relic']).toBe(1);
    expect(Object.values(sixth).reduce((sum, count) => sum + count, 0)).toBe(6);
    const held = new Map(page.seat.bag.pouch.held);
    page.land();
    await until(() => page.done().length === 9);
    const last = page.done()[8]?.prize;
    expect(last?.card).toBe(true);
    // Three of the plain part they had fewest of.
    const [[partId, count] = ['', 0]] = Object.entries(last?.stock ?? {});
    expect(count).toBe(3);
    expect(held.get(partId)).toBeLessThanOrEqual(
      Math.min(...['tarred-twine', 'sea-oak'].map((id) => held.get(id) ?? 0)),
    );
    const saved = await page.saved();
    expect(saved.cards).toBe(1);
    expect(saved.week?.prizes).toBe(3);
    expect(saved.hall.decor).toContain('sand-glass');
    expect(page.view().cards).toBe(1);
    // Coins are the ledger's, and parts the log's.
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, page.playerId));
    expect(lines.reduce((sum, { change }) => sum + change, 0)).toBe(saved.coins);
    const log = await database.db
      .select()
      .from(stockLog)
      .where(eq(stockLog.playerId, page.playerId));
    for (const [id, one] of Object.entries(saved.stock)) {
      const changes = log.filter(({ contentId }) => contentId === id);
      expect(changes.reduce((sum, { change }) => sum + change, 0)).toBe(one.count);
      expect(one.count).toBeLessThanOrEqual(STOCK.most);
    }
  });
});

describe('changing a job', () => {
  it('works three times, for one that is not done', async () => {
    const tasks = table({ kindId: 'land', goal: 1 });
    const page = await join('week-swap', { tasks });
    page.land();
    await until(() => page.done().length === 1);
    const swap = async (slot: number, kindId = page.view().tasks[slot]?.kindId ?? '') => {
      const before = page.heard.length;
      page.room.send(ROOM.week, { type: 'swap', slot, kindId });
      await until(() => page.heard.slice(before).some((one) => one.type === 'week'));
      return page.heard[before];
    };
    expect(await swap(0)).toEqual({ type: 'refused', problem: 'done' });
    expect(await swap(1, 'land')).toEqual({ type: 'refused', problem: 'changed' });
    for (const slot of [1, 2, 2]) {
      const before = page.view().tasks[slot]?.kindId;
      expect((await swap(slot))?.type).toBe('week');
      expect(page.view().tasks[slot]?.kindId).not.toBe(before);
    }
    expect(page.view().swapsLeft).toBe(0);
    expect(await swap(3)).toEqual({ type: 'refused', problem: 'swaps' });
    const saved = await page.saved();
    expect(saved.week?.swaps).toBe(3);
    expect(saved.week?.tasks.map(({ kindId }) => kindId)).toEqual(
      page.view().tasks.map(({ kindId }) => kindId),
    );
    const rows = await database.db
      .select()
      .from(weekTasks)
      .where(eq(weekTasks.playerId, page.playerId));
    expect(rows).toHaveLength(9);
  });
});
