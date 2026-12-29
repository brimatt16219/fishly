import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { GUIDE, LOOKS, type Place, SHOPS, TOWNSFOLK, WORLD_RULES } from '@fishly/content';
import {
  type BagMessage,
  type CaughtFish,
  GUIDE_FINISHED,
  type GuideMessage,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import type { Change, Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { SPAWN } from './movement.ts';
import { legsTo, spotNear } from './testWalk.ts';

/** The guided first catch, through a real room connection, into a database in memory. */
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

/** Joins as the stand-in under a key, keeping every guide and bag message. */
async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
  joined.push(room);
  const guide: number[] = [];
  const bag: BagMessage[] = [];
  room.onMessage(ROOM.guide, (message: GuideMessage) => guide.push(message.step));
  room.onMessage(ROOM.bag, (message: BagMessage) => bag.push(message));
  await until(() => guide.length > 0);
  const step = (): number | undefined => guide[guide.length - 1];
  let walked = { x: SPAWN.x, z: SPAWN.z };
  const walkTo = async (to: { x: number; z: number }): Promise<void> => {
    for (const leg of legsTo(walked, to, WORLD_RULES.walkSpeed * 0.3)) {
      if ('door' in leg) {
        room.send(ROOM.door, { type: 'through', door: leg.door, side: leg.side });
        walked = { x: leg.out.x, z: leg.out.z };
        await pause(150);
        continue;
      }
      for (const spot of leg.steps) {
        walked = spot;
        room.send(ROOM.move, { ...walked, facing: 0 });
        await pause(100);
      }
    }
    await pause(150);
  };
  const server = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    save(id: string, change: Change): void;
    show(id: string, sight: Sight): void;
    saved(): Promise<void>;
  };
  return { room, guide, bag, step, walkTo, server };
}

const inFront = (place: Place | undefined) => {
  if (!place) throw new Error('No such place');
  return spotNear(place, place.reach);
};
const bascombe = TOWNSFOLK.people.find((person) => person.id === GUIDE.guide);

describe('the guided first catch in the room', () => {
  it('walks a new player through talking, a catch and a sale, and saves each step', async () => {
    const player = await store.devPlayer('guide-new', 'driftwood-rod');
    const page = await join('guide-new');
    expect(page.step()).toBe(at('meet'));

    // Talking counts only beside the guide.
    page.room.send(ROOM.guide, { type: 'talk' });
    await pause(200);
    expect(page.step()).toBe(at('meet'));
    await page.walkTo(inFront(bascombe));
    page.room.send(ROOM.guide, { type: 'talk' });
    await until(() => page.step() === at('catch'));

    page.server.save(page.room.sessionId, { type: 'catch', fish: sprat });
    page.server.show(page.room.sessionId, { type: 'landed', fish: sprat });
    await until(() => page.step() === at('sell'));

    await page.walkTo(inFront(SHOPS.merchants[0]));
    page.room.send(ROOM.bag, { type: 'sellAll' });
    for (const [step, look] of [
      ['book', 'book'],
      ['rod', 'shop'],
      ['map', 'chart'],
    ] as const) {
      await until(() => page.step() === at(step));
      page.room.send(ROOM.guide, { type: 'look', at: look });
    }
    await until(() => page.step() === at('save'));

    await page.server.saved();
    expect((await store.load(player.id)).guideStep).toBe(at('save'));
    await page.room.leave();
  }, 60_000);

  it('finishes when the rod is bought, and not for another rod', async () => {
    const player = await store.devPlayer('guide-buy', 'driftwood-rod');
    await store.setGuideStep(player.id, at('save'));
    await store.changeCoins(player.id, 600, 'test');
    const page = await join('guide-buy');
    expect(page.step()).toBe(at('save'));
    await page.walkTo(inFront(SHOPS.rodShops[0]));
    const before = page.bag.length;
    page.room.send(ROOM.bag, { type: 'buy', rodId: 'lamplighter-rod' });
    await until(() => page.bag.length > before);
    expect(page.step()).toBe(at('save'));
    page.room.send(ROOM.bag, { type: 'buy', rodId: GUIDE.rod });
    await until(() => page.step() === GUIDE_FINISHED);
    await page.server.saved();
    expect((await store.load(player.id)).guideStep).toBe(GUIDE_FINISHED);
    await page.room.leave();
  }, 60_000);

  it('passes over saving up for a rod the player already owns', async () => {
    const player = await store.devPlayer('guide-owns', 'driftwood-rod');
    await store.changeCoins(player.id, 500, 'test');
    await store.buyItem(player.id, 'rod', GUIDE.rod, 500);
    await store.setGuideStep(player.id, at('save'));
    const page = await join('guide-owns');
    expect(page.step()).toBe(GUIDE_FINISHED);
    await page.server.saved();
    expect((await store.load(player.id)).guideStep).toBe(GUIDE_FINISHED);
    await page.room.leave();
  });

  it('ends for good when skipped, and ignores what is not a request', async () => {
    const player = await store.devPlayer('guide-skip', 'driftwood-rod');
    const page = await join('guide-skip');
    for (const junk of [null, 'skip', { type: 'finish' }, { type: 'talk', step: 3 }]) {
      page.room.send(ROOM.guide, junk);
    }
    await pause(200);
    expect(page.guide).toEqual([at('meet')]);
    page.room.send(ROOM.guide, { type: 'skip' });
    await until(() => page.step() === GUIDE_FINISHED);
    await page.server.saved();
    expect((await store.load(player.id)).guideStep).toBe(GUIDE_FINISHED);
    await page.room.leave();

    const again = await join('guide-skip');
    expect(again.step()).toBe(GUIDE_FINISHED);
    await again.room.leave();
  });
});
