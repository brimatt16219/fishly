import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { GUIDE, LOOKS, OPENING } from '@fishly/content';
import {
  type CaughtFish,
  GUIDE_FINISHED,
  type GuideMessage,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { players } from '../db/schema.ts';
import type { Change, Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Seat } from './IslandRoom.ts';
import { Opening } from './Opening.ts';

/** The story opening, through a real room connection, into a database in memory. */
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

async function until(test: () => boolean, ms = 5000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

const at = (id: string): number => GUIDE.steps.findIndex((step) => step.id === id);
const sprat: CaughtFish = {
  fishId: 'dock-sprat',
  grams: 800,
  size: 'normal',
  value: 0,
  xp: 5,
  clean: true,
  isNew: false,
};

async function join(devKey: string, opening = true) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
    ...(opening && { opening }),
  });
  joined.push(room);
  const guide: GuideMessage[] = [];
  room.onMessage(ROOM.guide, (message: GuideMessage) => guide.push(message));
  await until(() => guide.length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    saved(): Promise<void>;
    seats: Map<string, Seat>;
    state: { players: Map<string, { inside: string }> };
  };
  const { sessionId } = room;
  return {
    room,
    guide,
    step: () => guide.at(-1)?.step,
    ask: (request: object) => room.send(ROOM.guide, request),
    land: () => {
      inside.save(sessionId, { type: 'catch', fish: sprat });
      inside.show(sessionId, { type: 'landed', fish: sprat });
    },
    aboard: () => inside.seats.get(sessionId)?.aboard?.ownerId,
    placed: () => inside.seats.get(sessionId)?.placed,
    shownAs: () => inside.state.players.get(sessionId)?.inside,
    leave: async () => {
      await inside.saved();
      await room.leave();
    },
  };
}

const { x, z } = OPENING.ashore;

describe('the story opening in the room', () => {
  it('rows somebody new in, and takes them up again at every step', async () => {
    let page = await join('dawn-new');
    expect(page.guide).toEqual([{ step: at('cast') }]);
    expect(page.aboard()).toBe(OPENING.id);
    expect(page.shownAs()).toBe('arriving');
    // Nothing but a fish of their own moves them on.
    page.ask({ type: 'ashore' });
    page.ask({ type: 'look', at: 'bag' });
    page.ask({ type: 'talk' });
    await page.leave();

    page = await join('dawn-new');
    expect(page.guide).toEqual([{ step: at('cast'), again: true }]);
    page.land();
    await until(() => page.step() === at('land'));
    expect(page.aboard()).toBe(OPENING.id);
    await page.leave();

    page = await join('dawn-new');
    expect(page.guide).toEqual([{ step: at('land'), again: true }]);
    expect(page.aboard()).toBe(OPENING.id);
    page.ask({ type: 'ashore' });
    await until(() => page.step() === at('pack'));
    expect(page.guide.at(-1)).toEqual({ step: at('pack') });
    await until(() => page.aboard() === undefined);
    expect(page.placed()).toMatchObject({ x, z });
    expect(page.shownAs()).toBe('');
    await page.leave();

    page = await join('dawn-new');
    expect(page.guide).toEqual([{ step: at('pack') }]);
    expect(page.aboard()).toBeUndefined();
    page.ask({ type: 'look', at: 'bag' });
    await until(() => page.step() === at('sell'));
    await page.leave();
  }, 60_000);

  it('puts whoever skips it ashore, for good', async () => {
    let page = await join('dawn-skip');
    page.ask({ type: 'skip' });
    await until(() => page.step() === GUIDE_FINISHED && page.aboard() === undefined);
    expect(page.placed()).toMatchObject({ x, z });
    await page.leave();
    page = await join('dawn-skip');
    expect(page.step()).toBe(GUIDE_FINISHED);
    expect(page.aboard()).toBeUndefined();
    await page.leave();
  }, 30_000);

  it('gives each of several their own, which no other page shows', async () => {
    const [one, other] = [await join('dawn-one'), await join('dawn-other')];
    expect([one.shownAs(), other.shownAs()]).toEqual(['arriving', 'arriving']);
    one.ask({ type: 'skip' });
    await until(() => one.aboard() === undefined);
    expect(other.aboard()).toBe(OPENING.id);
    expect(other.step()).toBe(at('cast'));
    await one.leave();
    await other.leave();
  }, 30_000);

  it('is never seen by anybody who has played, or by a page that cannot show it', async () => {
    const played = await store.devPlayer('dawn-played', 'driftwood-rod');
    await database.db.update(players).set({ xp: 40 }).where(eq(players.id, played.id));
    const page = await join('dawn-played');
    expect(page.guide).toEqual([{ step: at('meet') }]);
    expect(page.aboard()).toBeUndefined();
    await page.leave();

    const half = await store.devPlayer('dawn-half', 'driftwood-rod');
    await store.setGuideStep(half.id, at('land'));
    const plain = await join('dawn-half', false);
    expect(plain.guide).toEqual([{ step: at('pack') }]);
    expect(plain.aboard()).toBeUndefined();
    await plain.leave();
  }, 30_000);

  it('knows a second character of an account from the first', async () => {
    const first = await store.devPlayer('dawn-two', 'driftwood-rod');
    expect(first.knowsWay).toBe(false);
    const [row] = await database.db.select().from(players).where(eq(players.id, first.id));
    const [second] = await database.db
      .insert(players)
      .values({ accountId: row?.accountId ?? '', rodId: 'driftwood-rod' })
      .returning({ id: players.id });
    if (!second) throw new Error('No second character');
    // One who has not begun either knows nothing.
    expect((await store.load(second.id)).knowsWay).toBe(false);
    await store.setGuideStep(first.id, at('sell'));
    expect((await store.load(second.id)).knowsWay).toBe(true);
    expect((await store.load(first.id)).knowsWay).toBe(false);

    // The page of the one who is new hears of it, until they are out of the boat.
    await store.setGuideStep(second.id, GUIDE_FINISHED);
    await store.setGuideStep(first.id, 0);
    const joinedAs = await store.devPlayer('dawn-two', 'driftwood-rod');
    const page = await join('dawn-two');
    if (joinedAs.id === first.id) {
      expect(page.guide).toEqual([{ step: at('cast'), knows: true }]);
      page.ask({ type: 'skip' });
      await until(() => page.step() === GUIDE_FINISHED);
      expect(page.guide.at(-1)).toEqual({ step: GUIDE_FINISHED });
    }
    expect(joinedAs.id).toBe(first.id);
    await page.leave();
  });
});

describe('the water round the boat', () => {
  const opening = new Opening();
  const seat = { aboard: { ownerId: OPENING.id } } as unknown as Seat;
  const sky = { weather: 'clear', season: 'spring' } as const;

  it('has the one fish, everywhere but under the hull', () => {
    const { rests } = OPENING;
    const water = opening.water(seat, { x: rests.x, z: rests.z - 7 }, sky);
    expect(water?.comes).toEqual([{ fishId: 'dock-sprat', chance: 1 }]);
    expect(water?.lone).toBe(true);
    expect(opening.water(seat, rests, sky)).toBeNull();
  });

  it('is nothing to anybody else', () => {
    expect(opening.water(undefined, { x: 0, z: 0 }, sky)).toBeUndefined();
    const sailor = { aboard: { ownerId: 'somebody' } } as unknown as Seat;
    expect(opening.water(sailor, { x: 0, z: 0 }, sky)).toBeUndefined();
  });
});
