import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { AQUARIUM, LEVELS, LOOKS, WORLD_RULES } from '@fishly/content';
import {
  type BagMessage,
  type CaughtFish,
  HALL_AT,
  type HallMessage,
  type HallView,
  ROOM,
  ROOM_NAME,
  weekAt,
  xpToReach,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { ledger, players, weekTasks } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { SPAWN } from './movement.ts';
import { spotNear, walkSteps } from './testWalk.ts';

const HOUR = 3_600_000;
const TANK = { id: 'first-light', habitat: 'harbour-sand', plants: [], ornaments: [], light: null };

const keyOf = (name: string): string => name.toLowerCase().replace(' ', '-');

describe('earnings and visits', () => {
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

  const fish = (fishId: string, xp = 0): CaughtFish => ({
    fishId,
    grams: 60,
    size: 'normal',
    value: 0,
    xp,
    clean: true,
    isNew: false,
  });

  /** A saved player with a name and a hall with one fish in it. */
  async function withHall(name: string): Promise<{ id: string; itemId: string }> {
    const { id } = await store.devPlayer(keyOf(name), 'driftwood-rod');
    await database.db.update(players).set({ name }).where(eq(players.id, id));
    const itemId = randomUUID();
    await store.recordCatch(id, fish('tidewarden', xpToReach(12, LEVELS)), itemId);
    await store.buyTank(id, TANK, 0);
    await store.moveFish(id, itemId, TANK.id);
    return { id, itemId };
  }

  async function join(devKey: string) {
    const client = new Client(`http://127.0.0.1:${server.port}`);
    const room = await client.joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
    joined.push(room);
    const hall: HallMessage[] = [];
    const bag: BagMessage[] = [];
    let level = 0;
    room.onMessage(ROOM.hall, (message: HallMessage) => hall.push(message));
    room.onMessage(ROOM.bag, (message: BagMessage) => bag.push(message));
    room.onMessage(ROOM.move, () => {});
    room.onMessage(ROOM.fishing, (message: { standing?: { level: number } }) => {
      level = message.standing?.level ?? level;
    });
    await until(() => bag.length > 0 && hall.length > 0);
    const heard = async <T extends HallMessage['type']>(
      type: T,
      from: number,
    ): Promise<Extract<HallMessage, { type: T }>> => {
      const found = () => hall.slice(from).find((message) => message.type === type);
      await until(() => found() !== undefined);
      return found() as Extract<HallMessage, { type: T }>;
    };
    const ask = <T extends HallMessage['type']>(request: unknown, type: T) => {
      const from = hall.length;
      room.send(ROOM.hall, request);
      return heard(type, from);
    };
    const view = (): HallView => {
      const last = hall.filter((message) => message.type === 'hall').at(-1);
      if (last?.type !== 'hall') throw new Error('Not in a hall');
      return last.hall;
    };
    const coins = (): number => {
      const last = bag.filter((message) => message.type === 'bag').at(-1);
      return last?.type === 'bag' ? last.bag.coins : -1;
    };
    const step = async (from: typeof SPAWN | { x: number; z: number }, to: typeof from) => {
      for (const spot of walkSteps(from, to, WORLD_RULES.walkSpeed * 0.3)) {
        room.send(ROOM.move, { ...spot, facing: 0 });
        await pause(100);
      }
      await pause(150);
    };
    const saved = () =>
      (matchMaker.getLocalRoomById(room.roomId) as unknown as { saved(): Promise<void> }).saved();
    return { room, hall, ask, heard, view, coins, step, saved, level: () => level };
  }

  const doors = spotNear(AQUARIUM.doors, AQUARIUM.doors.reach);

  it('pays what the fish earned while their owner was away, once', async () => {
    const { id } = await withHall('Early Earner');
    const before = await store.load(id);
    await store.setHallStore(id, {
      ...before.hall.store,
      at: Date.now() - 5 * HOUR,
    });
    const page = await join(keyOf('Early Earner'));
    await page.step(SPAWN, doors);
    await page.ask({ type: 'enter' }, 'hall');
    const { income } = page.view();
    expect(income?.hours).toBeCloseTo(5, 1);
    expect(income?.each).toHaveProperty(page.view().tanks[0]?.fish[0]?.id ?? '');

    const collected = await page.ask({ type: 'collect' }, 'collected');
    expect(collected.coins).toBe(income?.coins);
    expect(collected.coins).toBeGreaterThan(100);
    expect(collected.xp).toBeGreaterThan(0);
    await until(() => page.coins() === collected.coins);
    expect(await page.ask({ type: 'collect' }, 'refused')).toMatchObject({ problem: 'nothing' });
    // Food costs coins, and one as good is not sold again.
    await page.ask({ type: 'feed', foodId: 'quay-flakes' }, 'bought');
    expect(await page.ask({ type: 'feed', foodId: 'quay-flakes' }, 'refused')).toMatchObject({
      problem: 'fed',
    });
    expect(await page.ask({ type: 'feed', foodId: 'keepers-supper' }, 'refused')).toMatchObject({
      problem: 'coins',
    });
    await page.saved();
    const after = await store.load(id);
    expect(after.coins).toBe(collected.coins - 300);
    expect(after.xp).toBe(before.xp + collected.xp);
    expect(Object.values(after.baits)[0]).toBe(collected.bait[0]?.count);
    expect(after.hall.store).toMatchObject({ food: 'quay-flakes' });
    expect(after.hall.store.hours).toBeLessThan(0.1);
    const lines = await database.db.select().from(ledger).where(eq(ledger.playerId, id));
    expect(lines.map((line) => line.change)).toEqual([collected.coins, -300]);
    await page.room.leave();
  }, 40_000);

  it('lists open halls and lets visitors in, whether or not the owner is there', async () => {
    const away = await withHall('Away Owner');
    const here = await withHall('Here Owner');
    const shut = await withHall('Shut Owner');
    await store.setHallOpen(shut.id, false);
    const cross = await withHall('Cross Owner');
    const visitor = await store.devPlayer('visitor-one', 'driftwood-rod');
    await database.db.update(players).set({ name: 'Visitor' }).where(eq(players.id, visitor.id));
    await store.block(cross.id, visitor.id, randomUUID());
    // A job of the Tide Table counts the halls of different players.
    const { week } = weekAt(Date.now());
    const job = { kindId: 'visit', about: null, goal: 3, coins: 75, xp: 130 };
    await store.dealWeek(visitor.id, week, [job]);

    const owner = await join(keyOf('Here Owner'));
    const page = await join('visitor-one');
    const { halls } = await page.ask({ type: 'halls' }, 'halls');
    const named = (name: string) => halls.find((one) => one.owner === name);
    expect(halls[0]?.here).toBe(true);
    expect(named('Away Owner')).toMatchObject({ here: false, fish: 1 });
    expect(named('Shut Owner')).toBeUndefined();
    expect(named('Cross Owner')).toBeUndefined();
    expect(JSON.stringify(halls)).not.toContain(away.id);
    const found = await page.ask({ type: 'halls', name: 'away' }, 'halls');
    expect(found.halls.map((one) => one.owner)).toEqual(['Away Owner']);

    // Only from the doors, and only by a name the room gave.
    const ref = named('Away Owner')?.ref;
    expect(await page.ask({ type: 'visit', ref }, 'refused')).toMatchObject({ problem: 'away' });
    await page.step(SPAWN, doors);
    expect(await page.ask({ type: 'visit', ref: randomUUID() }, 'refused')).toMatchObject({
      problem: 'shut',
    });
    await page.ask({ type: 'visit', ref }, 'hall');
    expect(page.view()).toMatchObject({
      mine: false,
      owner: 'Away Owner',
      maySign: true,
      about: { species: 1, best: 'tidewarden' },
      tanks: [{ id: 'first-light', fish: [{ fishId: 'tidewarden' }] }],
    });
    // Nothing in it is the visitor's to take.
    for (const type of ['collect', 'look'] as const) {
      expect(await page.ask({ type }, 'refused')).toMatchObject({ problem: 'away' });
    }
    expect(await page.ask({ type: 'take', itemId: away.itemId }, 'refused')).toMatchObject({
      problem: 'away',
    });

    // The guest book: at the book, one sticker a day.
    const inside = { x: HALL_AT.x + AQUARIUM.entrance.x, z: HALL_AT.z + AQUARIUM.entrance.z };
    const book = {
      x: HALL_AT.x + AQUARIUM.guestBook.x + 1,
      z: HALL_AT.z + AQUARIUM.guestBook.z,
    };
    for (let part = 1; part <= 8; part++) {
      const x = inside.x + ((book.x - inside.x) * part) / 8;
      const z = inside.z + ((book.z - inside.z) * part) / 8;
      page.room.send(ROOM.move, { x, z, facing: 0 });
      await pause(100);
    }
    expect(await page.ask({ type: 'sign', sticker: 'rude' }, 'refused')).toMatchObject({
      problem: 'unknown',
    });
    await page.ask({ type: 'sign', sticker: 'crab' }, 'signed');
    await until(() => page.view().guests.length === 1);
    expect(page.view()).toMatchObject({
      maySign: false,
      guests: [{ name: 'Visitor', sticker: 'crab' }],
    });
    expect(await page.ask({ type: 'sign', sticker: 'star' }, 'refused')).toMatchObject({
      problem: 'signed',
    });
    await page.saved();
    expect((await store.load(away.id)).hall.guests).toMatchObject([
      { name: 'Visitor', sticker: 'crab', visitorId: visitor.id },
    ]);

    // The hall of a player who is here, until they shut it.
    await page.ask({ type: 'leave' }, 'left');
    await page.ask({ type: 'visit', ref }, 'hall');
    await page.ask({ type: 'leave' }, 'left');
    const hereRef = named('Here Owner')?.ref;
    await page.ask({ type: 'visit', ref: hereRef }, 'hall');
    expect(page.view().owner).toBe('Here Owner');
    const from = page.hall.length;
    expect(await owner.ask({ type: 'open', open: false }, 'doors')).toMatchObject({ open: false });
    expect(await page.heard('left', from)).toEqual({ type: 'left', shut: true });
    expect(await page.ask({ type: 'visit', ref: hereRef }, 'refused')).toMatchObject({
      problem: 'shut',
    });
    await owner.saved();
    expect((await store.load(here.id)).hall.open).toBe(false);
    // Two halls, though one was seen twice, and nowhere whose they were.
    await page.saved();
    const jobs = await database.db
      .select()
      .from(weekTasks)
      .where(eq(weekTasks.playerId, visitor.id));
    expect(jobs.map(({ count }) => count)).toEqual([2]);
    expect(jobs[0]?.seen).toHaveLength(2);
    for (const { id } of [away, here]) expect(jobs[0]?.seen).not.toContain(id);
  }, 40_000);
});
