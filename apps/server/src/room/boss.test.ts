import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import {
  CLAMORNE,
  ITHMERE,
  LOOKS,
  ORROWEN,
  STILL_ON_LINE,
  WEATHERBACK,
  WORLD_RULES,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  BOT_SKILLS,
  BossBot,
  type BossMessage,
  type BossRequest,
  type Move,
  outAlong,
  ROOM,
  ROOM_NAME,
  stream,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { seas } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Boss } from './Boss.ts';
import { islandSettings } from './IslandRoom.ts';
import type { IslandState } from './IslandState.ts';

/** The great boss through real room connections, in a fight of seconds instead of minutes. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];
const usual = islandSettings.content;

const secret = CONTENT.bossSecrets.ithmere;
if (!secret) throw new Error('Ithmere has no secret half');
const QUICK = {
  ...CONTENT,
  bosses: [
    {
      ...ITHMERE,
      // Two faces are enough to try all there is.
      phases: ITHMERE.phases.slice(0, 2),
      line: {
        ...ITHMERE.line,
        grip: { ...ITHMERE.line.grip, drainSeconds: 1.2, graceSeconds: 0.3 },
        recastSeconds: 0.2,
      },
      seconds: {
        ...ITHMERE.seconds,
        called: 20,
        ready: 0.3,
        entrance: 0.3,
        alone: 3,
        down: 0.4,
        shatter: 0.3,
        end: 0.5,
      },
    },
    ORROWEN,
    WEATHERBACK,
    CLAMORNE,
    STILL_ON_LINE,
  ],
  bossSecrets: {
    ...CONTENT.bossSecrets,
    ithmere: {
      ...secret,
      phases: secret.phases.slice(0, 2).map((face) => ({ ...face, pullSeconds: 0.7, count: 1 })),
      helped: { pulling: 0.2, there: 60 },
      firstStrike: 0.2,
    },
  },
};

beforeAll(async () => {
  islandSettings.content = QUICK;
  database = await openDatabase();
  store = new PlayerStore(database.db);
  server = await startGameServer({ port: 0, devTools: true, store });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterEach(async () => {
  const rooms = joined.splice(0);
  const seen = rooms.map(({ roomId }) => matchMaker.getLocalRoomById(roomId));
  for (const room of rooms) if (room.connection.isOpen) await room.leave();
  // Each begins with an empty meter, and not with what the sea of the last had filled.
  await until(() => seen.every((room) => !room || !matchMaker.getLocalRoomById(room.roomId)));
  await database.db.delete(seas);
});
afterAll(async () => {
  await server.close();
  await database.close();
  islandSettings.content = usual;
});

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(test: () => boolean, ms = 8000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

interface Inside {
  placed: Move & { at: number };
  bag: { coins: number };
  saving: Promise<void>;
}

async function join(devKey: string) {
  const room = await new Client(endpoint).joinOrCreate<IslandState>(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const heard: BossMessage[] = [];
  const moves: Move[] = [];
  room.onMessage(ROOM.boss, (message: BossMessage) => heard.push(message));
  room.onMessage(ROOM.move, (move: Move) => moves.push(move));
  await until(() => room.state.players?.has(room.sessionId));
  const local = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, Inside>;
    boss: Boss;
  };
  const seat = (): Inside => {
    const found = local.seats.get(room.sessionId);
    if (!found) throw new Error('No seat');
    return found;
  };
  const stand = ({ x, z }: { x: number; z: number }): void => {
    seat().placed = { x, z, facing: 0, at: performance.now() };
  };
  return {
    room,
    heard,
    moves,
    seat,
    stand,
    boss: local.boss,
    ask: (request: BossRequest) => room.send(ROOM.boss, request),
    clock: (change: object) => room.send(ROOM.clock, change),
    mood: () => room.state.boss.mood,
  };
}
type Page = Awaited<ReturnType<typeof join>>;

const over = ({ heard }: Page) => heard.find((message) => message.type === 'over');
const ON_RING = outAlong(ITHMERE, Math.PI / 4, 12);

/** Lets a stand-in play a page's side of the fight until it is over. */
async function play(page: Page, seed: number): Promise<void> {
  const bot = new BossBot(ITHMERE, BOT_SKILLS.sharp, stream(seed, 'bot'), WORLD_RULES.walkSpeed);
  let read = 0;
  let last = performance.now();
  while (!over(page)) {
    await pause(15);
    const now = performance.now();
    for (; read < page.heard.length; read++) {
      const message = page.heard[read];
      if (!message || message.type === 'over' || message.type === 'records') continue;
      bot.hear(message, now / 1000);
      if (message.type === 'marks') page.ask({ type: 'seen', id: message.marks.at(-1)?.id ?? 0 });
    }
    if (page.mood() !== 'line') bot.loose();
    for (const act of bot.tick(now / 1000, (now - last) / 1000)) page.ask(act);
    last = now;
    page.stand(bot);
    if (!page.room.connection.isOpen) throw new Error('Cut off');
  }
}

describe('Ithmere in a room', () => {
  it('is stirred by catches in the Fen, and called when the meter is full', async () => {
    const page = await join('boss-stir-key');
    page.clock({ boss: 0.5 });
    await until(() => page.room.state.boss.stir === 0.5);
    page.boss.caught(page.room.sessionId, 'lanternquay', 1);
    expect(page.boss.stir.share).toBe(0.5);
    page.boss.caught(page.room.sessionId, 'mistmere-fen', 1);
    expect(page.boss.stir.share).toBeCloseTo(0.505);
    expect(page.boss.gifts).toBeCloseTo(1 / 3);
    expect(page.boss.offer(0.9)).toBe(true);
    expect(page.boss.stir.share).toBeCloseTo(0.505 + 1 / 3);
    expect(page.boss.offer(0.1)).toBe(false);
    page.clock({ boss: 1 });
    await until(() => page.mood() === 'called');
    expect(page.room.state.boss.left).toBeGreaterThan(15);
    // Nothing more is taken once it is awake.
    expect(page.boss.offer(0.1)).toBe(false);
  });

  it('is stirred by coins laid in the bowl of the shrine, which are paid once', async () => {
    const { id } = await store.devPlayer('boss-gift-key', 'driftwood-rod');
    const { stir, altar } = CONTENT.shrine;
    await store.changeCoins(id, stir.price * 2, 'test');
    const page = await join('boss-gift-key');
    const said: { type: string }[] = [];
    page.room.onMessage(ROOM.shrine, (message: { type: string }) => said.push(message));
    page.stand(altar);
    page.room.send(ROOM.shrine, { type: 'offer', wish: 'stir', fish: [] });
    await until(() => said.some(({ type }) => type === 'shrine'));
    expect(said).toMatchObject([
      { type: 'granted', wish: 'stir' },
      { type: 'shrine', stir: { full: stir.share } },
    ]);
    page.clock({ boss: 'call' });
    await until(() => page.mood() === 'called');
    page.room.send(ROOM.shrine, { type: 'offer', wish: 'stir', fish: [] });
    await until(() => said.some(({ type }) => type === 'refused'));
    expect(said).toContainEqual({ type: 'refused', problem: 'busy' });
    await page.seat().saving;
    expect((await store.load(id)).coins).toBe(stir.price);
  });

  it('opens the gate to everybody while it is awake, and lets out whoever is inside after that', async () => {
    const page = await join('boss-gate-key');
    const { sessionId } = page.room;
    expect(page.boss.opens(sessionId)).toBe(false);
    page.clock({ boss: 'call' });
    await until(() => page.mood() === 'called');
    expect(page.boss.opens(sessionId)).toBe(true);
    page.stand(ON_RING);
    await pause(120);
    page.clock({ boss: 'sleep' });
    await until(() => page.mood() === 'asleep');
    expect(page.boss.opens(sessionId)).toBe(true);
    const [out] = CONTENT.shrine.wakes;
    page.stand(out ?? { x: 0, z: 0 });
    await until(() => !page.boss.opens(sessionId));
  });

  it('is beaten by two players, and pays each of them once, all in one write', async () => {
    const pages = [await join('boss-win-one'), await join('boss-win-two')];
    const [first] = pages;
    if (!first) throw new Error('Nobody');
    for (const page of pages) page.stand(ON_RING);
    first.clock({ boss: 'rise' });
    await Promise.all(pages.map((page, i) => play(page, i + 1)));
    for (const [i, page] of pages.entries()) {
      const told = over(page);
      expect(told).toMatchObject({ won: true, helped: true, shards: 2, first: true, fighters: 2 });
      await page.seat().saving;
      const saved = await store.devPlayer(
        i === 0 ? 'boss-win-one' : 'boss-win-two',
        'driftwood-rod',
      );
      expect(saved.coins).toBe(ITHMERE.prizes.won.coins);
      expect(saved.xp).toBe(ITHMERE.prizes.won.xp);
      expect(saved.bosses).toMatchObject([{ boss: 'ithmere', wins: 1, coated: 1 }]);
      expect(saved.stock['mask-shard']).toMatchObject({ count: 2 });
      expect(page.heard.filter(({ type }) => type === 'over')).toHaveLength(1);
    }
    // Then the water is still, and the meter empty.
    await until(() => first.mood() === 'asleep');
    expect(first.room.state.boss.stir).toBe(0);
    expect(first.room.state.boss.fighters.size).toBe(0);
  }, 60_000);

  it('wakes a knocked-out player at the shrine, and sinks when nobody comes back', async () => {
    const page = await join('boss-lost-key');
    // A line that lies still is under the mark now and then. In a fight as short as these, that
    // alone beat Ithmere one time in ten: here it takes a minute of it.
    const strong = secret.phases
      .slice(0, 2)
      .map((face) => ({ ...face, pullSeconds: 60, count: 1 }));
    Object.assign(page.boss, {
      secret: { ...QUICK.bossSecrets.ithmere, phases: strong },
    });
    page.stand(ON_RING);
    page.clock({ boss: 'rise' });
    await until(() => page.mood() === 'line');
    // Throws, and never reels: the line snaps until no flame is left.
    const again = setInterval(() => page.ask({ type: 'cast' }), 100);
    await until(() => page.heard.some(({ type }) => type === 'wakes'), 60_000);
    clearInterval(again);
    const at = page.seat().placed;
    expect(CONTENT.shrine.wakes.some(({ x, z }) => Math.hypot(at.x - x, at.z - z) < 0.01)).toBe(
      true,
    );
    await until(() => over(page) !== undefined, 20_000);
    expect(over(page)).toMatchObject({ won: false, shards: 0 });
    await until(() => page.mood() === 'asleep');
    expect(page.room.state.boss.stir).toBeCloseTo(1 / 3, 2);
  }, 90_000);
});
