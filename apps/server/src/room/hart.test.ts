import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import {
  CLAMORNE,
  FROST,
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
  ROOM,
  ROOM_NAME,
  stream,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Boss } from './Boss.ts';
import { islandSettings } from './IslandRoom.ts';
import type { IslandState } from './IslandState.ts';

/** Orrowen through real room connections, in a fight of seconds instead of minutes. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];
const usual = islandSettings.content;

const secret = CONTENT.bossSecrets.orrowen;
if (!secret) throw new Error('Orrowen has no secret half');
const QUICK = {
  ...CONTENT,
  bosses: [
    ITHMERE,
    {
      ...ORROWEN,
      hole: { ...ORROWEN.hole, seconds: 0.2 },
      eyes: 0.3,
      line: {
        ...ORROWEN.line,
        grip: { ...ORROWEN.line.grip, drainSeconds: 1.2, graceSeconds: 0.3 },
        recastSeconds: 0.2,
      },
      seconds: {
        ...ORROWEN.seconds,
        called: 20,
        ready: 0.3,
        entrance: 0.3,
        alone: 3,
        down: 0.4,
        shatter: 0.3,
        end: 0.5,
      },
    },
    WEATHERBACK,
    CLAMORNE,
    STILL_ON_LINE,
  ],
  bossSecrets: {
    ...CONTENT.bossSecrets,
    orrowen: {
      ...secret,
      phases: secret.phases.map((face) => ({ ...face, pullSeconds: 0.7, count: 1 })),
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
  for (const room of joined.splice(0)) if (room.connection.isOpen) await room.leave();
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
  const said: { type: string; outcome?: string; problem?: string; reason?: string }[] = [];
  const ice: { type: string; clear?: number[] }[] = [];
  room.onMessage(ROOM.hart, (message: BossMessage) => heard.push(message));
  room.onMessage(ROOM.fishing, (message: { type: string }) => said.push(message));
  room.onMessage(ROOM.frost, (message: { type: string }) => ice.push(message));
  await until(() => room.state.players?.has(room.sessionId));
  const local = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, Inside>;
    hart: Boss;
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
    said,
    ice,
    seat,
    stand,
    hart: local.hart,
    ask: (request: BossRequest) => room.send(ROOM.hart, request),
    clock: (change: object) => room.send(ROOM.clock, change),
    mood: () => room.state.hart.mood,
  };
}
type Page = Awaited<ReturnType<typeof join>>;

const { arena } = ORROWEN;
const over = ({ heard }: Page) => heard.find((message) => message.type === 'over');
const ON_ICE = { x: arena.x + 6, z: arena.z };

/** Lets a stand-in play a page's side of the fight until it is over. */
async function play(page: Page, seed: number): Promise<void> {
  const bot = new BossBot(
    QUICK.bosses[1] ?? ORROWEN,
    BOT_SKILLS.sharp,
    stream(seed, 'bot'),
    WORLD_RULES.walkSpeed,
  );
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

describe('Orrowen in a room', () => {
  it('is called by fish, windows and the lantern of the Reach, and wakes Ithmere by none', async () => {
    const page = await join('hart-stir-key');
    const { catches, windows, lantern = 0 } = secret.stir;
    page.hart.caught(page.room.sessionId, 'mistmere-fen', 1);
    expect(page.hart.stir.share).toBe(0);
    page.hart.caught(page.room.sessionId, 'frostspire-reach', 1);
    expect(page.hart.stir.share).toBeCloseTo(1 / catches);
    // A window rubbed by walking, as the room sees it.
    page.stand({ x: FROST.lake.x + 8, z: FROST.lake.z });
    page.room.send(ROOM.frost, { type: 'rub', on: true });
    await pause(200);
    for (let i = 0; i < 40 && page.hart.stir.share < 1.5 / catches; i++) {
      page.stand({ x: FROST.lake.x + 8 - i * 0.5, z: FROST.lake.z });
      await pause(60);
    }
    expect(windows).toBeDefined();
    expect(page.hart.stir.share).toBeCloseTo(2 / catches);
    // The lantern, full and lit.
    page.clock({ oil: 1 });
    page.stand(FROST.lantern);
    await pause(100);
    page.room.send(ROOM.frost, { type: 'light' });
    await until(() => page.hart.stir.share > lantern);
    expect(page.hart.stir.share).toBeCloseTo(2 / catches + lantern);
    expect(page.room.state.boss.stir).toBe(0);
    page.clock({ hart: 1 });
    await until(() => page.mood() === 'called');
    expect(page.room.state.boss.mood).toBe('asleep');
  }, 20_000);

  it('takes the ice for itself: ordinary holes skin over, and nobody else saws there', async () => {
    const page = await join('hart-holes-key');
    page.stand(ON_ICE);
    page.room.send(ROOM.frost, { type: 'saw', facing: 1 });
    const holes = () =>
      page.ice.filter(({ type }) => type === 'holes').at(-1) as unknown as { holes: unknown[] };
    await until(() => holes()?.holes.length === 1);
    page.clock({ hart: 'rise' });
    await until(() => holes()?.holes.length === 0);
    page.room.send(ROOM.frost, { type: 'saw', facing: 2 });
    await until(() => page.ice.some(({ type }) => type === 'refused'));
    expect(page.ice).toContainEqual({ type: 'refused', problem: 'kept' });
    page.clock({ hart: 'sleep' });
    await until(() => page.mood() === 'asleep');
  }, 20_000);

  it('needs no coat of whoever comes to it, while it is awake', async () => {
    const page = await join('hart-cold-key');
    const ails = () => page.room.state.players.get(page.room.sessionId)?.ails ?? 0;
    // On the ice, past the round it is fought in.
    page.stand({ x: arena.x + 17.5, z: arena.z });
    await until(() => ails() > 0);
    page.clock({ hart: 'call' });
    await until(() => page.mood() === 'called');
    await until(() => ails() === 0, 20_000);
    page.clock({ hart: 'sleep' });
    await until(() => ails() > 0);
  }, 40_000);

  it('keeps the lake warm for a while after a fight, so that nobody freezes for having won', async () => {
    const page = await join('hart-warm-key');
    const ails = () => page.room.state.players.get(page.room.sessionId)?.ails ?? 0;
    page.clock({ hart: 'call' });
    page.stand({ x: arena.x + 3, z: arena.z });
    page.clock({ hart: 'rise' });
    await until(() => page.mood() === 'entrance');
    page.clock({ hart: 'sleep' });
    await until(() => page.mood() === 'asleep');
    page.stand({ x: arena.x + 17.5, z: arena.z });
    await new Promise((resolve) => setTimeout(resolve, 1500));
    expect(ails()).toBe(0);
  }, 40_000);

  it('tells whoever only stands by how the floor is', async () => {
    const [page, other] = [await join('hart-in-key'), await join('hart-by-key')];
    page.stand(ON_ICE);
    other.stand({ x: arena.x + 19, z: arena.z });
    page.clock({ hart: 'rise' });
    await until(() => page.mood() === 'line');
    await until(() => other.heard.some(({ type }) => type === 'floor'));
    expect(other.heard.some(({ type }) => type === 'path')).toBe(false);
    expect(page.heard.some(({ type }) => type === 'path')).toBe(true);
    page.clock({ hart: 'sleep' });
    await until(() => page.mood() === 'asleep');
  }, 20_000);

  it('is won by two, who each get their tines, a fawn and what a first win gives', async () => {
    const keys = ['hart-win-one', 'hart-win-two'];
    const pages: Page[] = [];
    for (const key of keys) pages.push(await join(key));
    const [first] = pages;
    if (!first) throw new Error('Nobody');
    for (const page of pages) page.stand(ON_ICE);
    first.clock({ hart: 'rise' });
    await Promise.all(pages.map((page, i) => play(page, i + 1)));
    for (const [i, page] of pages.entries()) {
      expect(over(page)).toMatchObject({ won: true, helped: true, shards: 2, first: true });
      await until(() => page.said.some(({ type }) => type === 'great'));
      await page.seat().saving;
      const saved = await store.devPlayer(keys[i] ?? '', 'driftwood-rod');
      expect(saved.coins).toBe(ORROWEN.prizes.won.coins);
      expect(saved.xp).toBeGreaterThan(ORROWEN.prizes.won.xp);
      expect(saved.bosses).toMatchObject([{ boss: 'orrowen', wins: 1, coated: 0 }]);
      expect(saved.stock['hart-tine']).toMatchObject({ count: 2 });
      expect(saved.fish.some(({ fishId }) => fishId === ORROWEN.fish)).toBe(true);
      expect(page.heard.filter(({ type }) => type === 'over')).toHaveLength(1);
    }
    await until(() => first.mood() === 'asleep');
    expect(first.room.state.hart.stir).toBe(0);
  }, 90_000);

  it('wakes a knocked-out player by a brazier on the bank', async () => {
    const page = await join('hart-lost-key');
    const strong = secret.phases.map((face) => ({ ...face, pullSeconds: 60, count: 1 }));
    Object.assign(page.hart, { secret: { ...QUICK.bossSecrets.orrowen, phases: strong } });
    page.stand(ON_ICE);
    page.clock({ hart: 'rise' });
    await until(() => page.mood() === 'line');
    // Saws a hole wherever it may, throws, and never reels.
    let facing = 0;
    const again = setInterval(() => {
      page.ask({ type: 'cast' });
      page.ask({ type: 'saw', facing: facing++ });
    }, 100);
    await until(() => page.heard.some(({ type }) => type === 'wakes'), 100_000);
    clearInterval(again);
    const at = page.seat().placed;
    expect(arena.wakes.some(([x, z]) => Math.hypot(at.x - x, at.z - z) < 0.01)).toBe(true);
  }, 120_000);
});
