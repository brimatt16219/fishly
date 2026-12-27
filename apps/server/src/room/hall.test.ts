import { randomUUID } from 'node:crypto';
import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { AQUARIUM, FISH, LEVELS, LOOKS, WORLD_RULES } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BagMessage,
  type CaughtFish,
  HALL_AT,
  type HallMessage,
  type HallView,
  isIndoors,
  type Move,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  statueOf,
  xpToReach,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore, type SavedFish } from '../db/PlayerStore.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { Hall } from './Hall.ts';
import { SPAWN } from './movement.ts';
import { spotNear, walkSteps } from './testWalk.ts';

const fishOf = (fishId: string, grams: number): SavedFish => ({
  id: randomUUID(),
  fishId,
  grams,
  size: 'normal',
  clean: false,
  favourite: false,
});

describe('a hall', () => {
  const withFirst = (catches = 0): Hall => {
    const hall = new Hall(CONTENT, undefined, () => catches);
    hall.addTank('first-light');
    return hall;
  };

  it('sells tanks by level, once each, and only for rooms that can be reached', () => {
    const hall = withFirst();
    expect(hall.offerTank('hearthside', 9)).toEqual({ ok: false, problem: 'level' });
    expect(hall.offerTank('hearthside', 10)).toMatchObject({ ok: true, id: 'hearthside' });
    expect(hall.offerTank('first-light', 300)).toEqual({ ok: false, problem: 'owned' });
    expect(hall.offerTank('great-basin', 300)).toEqual({ ok: false, problem: 'level' });
    expect(hall.offerTank('no-such', 300)).toEqual({ ok: false, problem: 'unknown' });
  });

  it('takes fish that fit, up to what the tank holds', () => {
    const hall = withFirst();
    const holds = AQUARIUM.tanks[0]?.holds ?? 0;
    expect(hall.accepts('first-light', fishOf('nightwake-shark', 300_000))).toEqual({
      ok: false,
      problem: 'size',
    });
    expect(hall.accepts('hearthside', fishOf('dock-sprat', 50))).toEqual({
      ok: false,
      problem: 'unknown',
    });
    for (let i = 0; i < holds; i++) {
      const fish = fishOf('dock-sprat', 50);
      expect(hall.accepts('first-light', fish)).toEqual({ ok: true });
      hall.put('first-light', fish);
    }
    expect(hall.accepts('first-light', fishOf('dock-sprat', 50))).toEqual({
      ok: false,
      problem: 'full',
    });
  });

  it('gives one of two prizes after a quest, and sells the other', () => {
    const hall = withFirst();
    const [choice] = CONTENT.prizeChoices;
    if (!choice) throw new Error('No choice');
    const [one, other] = choice.of;
    const done = (quest: string): boolean => quest === choice.quest;
    expect(hall.offerDecor(one)).toEqual({ ok: false, problem: 'unearned' });
    expect(hall.choices(done)).toEqual([choice.quest]);
    expect(hall.offerDecor(one, done)).toEqual({ ok: true, id: one, price: 0 });
    hall.addDecor(one);
    expect(hall.choices(done)).toEqual([]);
    for (const id of [one, other]) {
      expect(hall.offerDecor(id, done)).toEqual({ ok: true, id, price: choice.price });
    }
  });

  it('sets out no more of a decoration than the player has, in places of its kind', () => {
    const hall = withFirst();
    const none = { ok: false, problem: 'none' };
    expect(hall.place('first-light', 'plant', 0, 'eelgrass')).toEqual(none);
    hall.addDecor('eelgrass');
    expect(hall.place('first-light', 'plant', 2, 'eelgrass')).toEqual({ ok: true });
    expect(hall.place('first-light', 'plant', 2, 'eelgrass')).toEqual({ ok: true });
    expect(hall.place('first-light', 'plant', 0, 'eelgrass')).toEqual(none);
    expect(hall.place('first-light', 'ornament', 0, 'eelgrass')).toEqual({
      ok: false,
      problem: 'unknown',
    });
    expect(hall.place('first-light', 'plant', 3, 'eelgrass')).toMatchObject({ ok: false });
    // Cleared, it can stand somewhere else.
    expect(hall.place('first-light', 'plant', 2, null)).toEqual({ ok: true });
    expect(hall.place('first-light', 'plant', 0, 'eelgrass')).toEqual({ ok: true });
    expect(hall.view('A', true, () => 1).tanks[0]?.places).toEqual({
      plant: ['eelgrass', null, null],
      ornament: [null, null],
      light: [null],
    });
  });

  it('gives one gold statue of a species its owner has mastered', () => {
    const statue = statueOf('dock-sprat');
    expect(withFirst(2499).place('first-light', 'ornament', 0, statue)).toMatchObject({
      ok: false,
    });
    const hall = withFirst(2500);
    expect(hall.place('first-light', 'ornament', 0, statue)).toEqual({ ok: true });
    expect(hall.place('first-light', 'ornament', 1, statue)).toEqual({
      ok: false,
      problem: 'none',
    });
    expect(hall.place('first-light', 'ornament', 1, statueOf('no-such'))).toMatchObject({
      ok: false,
    });
  });

  it('gives what a finished page earns, once', () => {
    const hall = withFirst();
    const page = FISH.filter((fish) => fish.area === 'lanternquay').map(({ id }) => ({
      fishId: id,
      catches: 1,
      heaviestGrams: 1,
      giant: false,
      tiny: false,
      shiny: false,
      blessed: false,
      coats: [],
      sinceShiny: 1,
    }));
    expect(hall.earn(page)).toEqual([{ kind: 'decor', id: 'quay-in-a-bottle' }]);
    expect(hall.earn(page)).toEqual([]);
  });

  it('earns by the hour, keeps it until asked, and earns more on food', () => {
    const HOUR = 3_600_000;
    const hall = withFirst();
    const now = Date.now() + HOUR;
    expect(hall.collect(now)).toEqual({ ok: false, problem: 'nothing' });
    hall.put('first-light', fishOf('tidewarden', 15_000));
    hall.settle(now + 4 * HOUR);
    const { income } = hall.view('A', true, () => 1);
    expect(income?.hours).toBeCloseTo(4);
    expect(income?.coins).toBeGreaterThan(400);
    // A dearer fish put in now earns only from now.
    hall.put('first-light', fishOf('harbourlight', 60_000));
    hall.settle(now + 4 * HOUR);
    expect(hall.view('A', true, () => 1).income?.coins).toBe(income?.coins);

    expect(hall.offerFood('kelp-cakes', now + 4 * HOUR)).toMatchObject({ ok: true });
    hall.feed('kelp-cakes', now + 4 * HOUR);
    expect(hall.offerFood('quay-flakes', now + 5 * HOUR)).toEqual({ ok: false, problem: 'fed' });
    expect(hall.offerFood('keepers-supper', now + 5 * HOUR)).toMatchObject({ ok: true });
    expect(hall.offerFood('quay-flakes', now + 17 * HOUR)).toMatchObject({ ok: true });

    const collected = hall.collect(now + 100 * HOUR);
    if (!collected.ok) throw new Error('Nothing to collect');
    expect(collected.taken.coins).toBeGreaterThan(income?.coins ?? 0);
    expect(hall.waiting.hours).toBe(0);
    expect(hall.collect(now + 100 * HOUR)).toMatchObject({ ok: false });
    expect(hall.view('A', false, () => 1)).not.toHaveProperty('income');
  });

  it('tells visitors nothing of what is put away', () => {
    const hall = withFirst();
    hall.addDecor('eelgrass');
    hall.addHabitat('kelp-forest');
    expect(hall.view('A', false, () => 1)).toMatchObject({ mine: false, habitats: [], decor: {} });
  });
});

describe('a hall in the room', () => {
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

  const sprat = (xp: number): CaughtFish => ({
    fishId: 'dock-sprat',
    grams: 60,
    size: 'normal',
    value: 0,
    xp,
    clean: true,
    isNew: false,
  });

  async function join(devKey: string) {
    const client = new Client(`http://127.0.0.1:${server.port}`);
    const room = await client.joinOrCreate(ROOM_NAME, { look: LOOKS.starting, devKey });
    joined.push(room);
    const hall: HallMessage[] = [];
    const bag: BagMessage[] = [];
    const moves: Move[] = [];
    const fishing: ServerMessage[] = [];
    room.onMessage(ROOM.hall, (message: HallMessage) => hall.push(message));
    room.onMessage(ROOM.bag, (message: BagMessage) => bag.push(message));
    room.onMessage(ROOM.move, (move: Move) => moves.push(move));
    room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
    // Both come as they join. A question asked before would have the second among its answers.
    await until(() => bag.length > 0 && hall.some(({ type }) => type === 'doors'));
    const ask = async (request: unknown): Promise<HallMessage[]> => {
      const from = hall.length;
      room.send(ROOM.hall, request);
      await until(() => hall.slice(from).some((message) => message.type !== 'bought'));
      return hall.slice(from);
    };
    const view = (): HallView => {
      const last = hall.filter((message) => message.type === 'hall').at(-1);
      if (last?.type !== 'hall') throw new Error('Not in a hall');
      return last.hall;
    };
    const fishInBag = (): number => {
      const last = bag.filter((message) => message.type === 'bag').at(-1);
      return last?.type === 'bag' ? last.bag.fish.length : -1;
    };
    const walkTo = async (to: { x: number; z: number }): Promise<void> => {
      for (const spot of walkSteps(SPAWN, to, WORLD_RULES.walkSpeed * 0.3)) {
        room.send(ROOM.move, { ...spot, facing: 0 });
        await pause(100);
      }
      await pause(150);
    };
    const saved = () =>
      (matchMaker.getLocalRoomById(room.roomId) as unknown as { saved(): Promise<void> }).saved();
    return { room, hall, moves, fishing, ask, view, fishInBag, walkTo, saved };
  }

  const doors = spotNear(AQUARIUM.doors, AQUARIUM.doors.reach);

  it('opens at the level, gives the first tank, and keeps what is done in it', async () => {
    const low = await store.devPlayer('hall-low', 'driftwood-rod');
    await store.recordCatch(low.id, sprat(5), randomUUID());
    const player = await store.devPlayer('hall-one', 'driftwood-rod');
    const itemId = randomUUID();
    await store.recordCatch(player.id, sprat(xpToReach(10, LEVELS)), itemId);
    await store.changeCoins(player.id, 2100, 'test');

    const [young, page] = await Promise.all([join('hall-low'), join('hall-one')]);
    expect(await page.ask({ type: 'enter' })).toEqual([{ type: 'refused', problem: 'away' }]);
    await Promise.all([young.walkTo(doors), page.walkTo(doors)]);
    expect(await young.ask({ type: 'enter' })).toEqual([{ type: 'refused', problem: 'level' }]);

    const [welcome] = await page.ask({ type: 'enter' });
    expect(welcome).toMatchObject({ type: 'hall', welcome: true, hall: { mine: true } });
    expect(page.view().tanks).toMatchObject([{ id: 'first-light', fish: [] }]);
    await until(() => page.moves.some((move) => isIndoors(move.z)));

    // A move from before the page heard is passed over, and walking inside works.
    page.room.send(ROOM.move, { ...doors, facing: 0 });
    const inside = { x: HALL_AT.x + 0.3, z: HALL_AT.z + AQUARIUM.entrance.z, facing: 1 };
    page.room.send(ROOM.move, inside);
    const others = young.room.state as { players: Map<string, { z: number; inside: string }> };
    await until(() => isIndoors(others.players.get(page.room.sessionId)?.z ?? 0));
    expect(others.players.get(page.room.sessionId)?.inside).toBe(page.view().key);

    // Nobody fishes in there.
    page.room.send(ROOM.fishing, { type: 'cast', ...inside, power: 1 });
    await until(() => page.fishing.some((message) => message.type === 'refused'));

    await page.ask({ type: 'put', tankId: 'first-light', itemId });
    expect(page.view().tanks[0]?.fish).toMatchObject([{ id: itemId, moves: 'drifter' }]);
    expect(page.fishInBag()).toBe(0);
    expect(await page.ask({ type: 'put', tankId: 'first-light', itemId })).toEqual([
      { type: 'refused', problem: 'unknown' },
    ]);
    expect((await page.ask({ type: 'buyTank', tankId: 'hearthside' }))[0]).toEqual({
      type: 'bought',
      kind: 'tank',
      id: 'hearthside',
    });
    expect(await page.ask({ type: 'buyHabitat', habitatId: 'kelp-forest' })).toEqual([
      { type: 'refused', problem: 'coins' },
    ]);
    await page.ask({ type: 'buyDecor', decorId: 'eelgrass' });
    await page.ask({
      type: 'place',
      tankId: 'hearthside',
      kind: 'plant',
      place: 1,
      decorId: 'eelgrass',
    });
    await page.saved();
    const saved = await store.load(player.id);
    expect(saved.coins).toBe(40);
    expect(saved.fish).toEqual([]);
    expect(saved.hall.fish).toMatchObject([{ tankId: 'first-light', fish: { id: itemId } }]);
    expect(saved.hall.decor).toEqual(['eelgrass']);
    expect(saved.hall.tanks.find((tank) => tank.id === 'hearthside')?.plants[1]).toBe('eelgrass');
    // A fish in a tank cannot be sold or let go behind the room's back.
    await expect(store.sellFish(player.id, [itemId], 1)).rejects.toThrow();
    await expect(store.releaseFish(player.id, itemId)).rejects.toThrow();

    await page.ask({ type: 'take', itemId });
    expect(page.fishInBag()).toBe(1);
    // By one press: back in, and what the room pays is what it said.
    expect(page.view().guest).toBeUndefined();
    const [best] = await page.ask({ type: 'best' });
    if (best?.type !== 'best') throw new Error('Not put in');
    expect(best).toMatchObject({ put: 1, taken: 0, before: 0, favourites: 0 });
    await until(() => page.view().tanks.some(({ fish }) => fish.length > 0));
    expect(page.view().income?.hourly.coins).toBe(best.after);
    expect(page.view().guest).toMatchObject({ fish: itemId });
    expect((await page.ask({ type: 'best' }))[0]).toMatchObject({ put: 0, taken: 0 });
    await page.saved();
    expect((await store.load(player.id)).hall.fish).toMatchObject([{ fish: { id: itemId } }]);
    await until(() => page.fishInBag() === 0);
    expect(await page.ask({ type: 'leave' })).toEqual([{ type: 'left' }]);
    expect(await page.ask({ type: 'buyDecor', decorId: 'eelgrass' })).toEqual([
      { type: 'refused', problem: 'away' },
    ]);
    // The welcome comes once.
    expect(await page.ask({ type: 'enter' })).not.toHaveProperty('0.welcome');
  }, 40_000);
});
