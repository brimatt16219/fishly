import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, SHRINE, type Wish } from '@fishly/content';
import {
  type BagMessage,
  type CaughtFish,
  halfDay,
  lightAt,
  type Move,
  ROOM,
  ROOM_NAME,
  readShrineRequest,
  type ShrineMessage,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { IslandState } from './IslandState.ts';
import { Shrine, type ShrineSky } from './Shrine.ts';

const wishOf = (id: string): Wish => {
  const wish = SHRINE.wishes.find((one) => one.id === id);
  if (!wish) throw new Error(`No wish ${id}`);
  return wish;
};

describe('the wishes of the shrine', () => {
  const sky = (hour: number, more: Partial<ShrineSky> = {}): ShrineSky => ({
    hour,
    weather: 'clear',
    hourSeconds: 60,
    busy: false,
    ...more,
  });
  const due = { weather: 'wind', forecast: ['rain', 'clear', 'fog'] } as const;

  it('hold until the next change, or the one after if that is near', () => {
    const shrine = new Shrine(SHRINE);
    // Six in the morning: twelve hours to dusk.
    expect(shrine.look(wishOf('fog'), sky(6), 0)).toEqual({ id: 'fog', minutes: 12 });
    shrine.grant(wishOf('fog'), sky(6), 0);
    expect(shrine.turned('night', { weather: 'fog', forecast: [] }, due).weather).toBe('wind');
    // Three in the afternoon: only three hours, so the night after it too.
    const late = new Shrine(SHRINE);
    expect(late.look(wishOf('fog'), sky(15), 0)).toEqual({ id: 'fog', minutes: 14 });
    late.grant(wishOf('fog'), sky(15), 0);
    expect(late.turned('night', { weather: 'fog', forecast: [] }, due).weather).toBe('fog');
    expect(late.turned('day', { weather: 'fog', forecast: [] }, due).weather).toBe('wind');
  });

  it('are never cut short by another, and each rests for a day', () => {
    const shrine = new Shrine(SHRINE);
    shrine.grant(wishOf('fog'), sky(6), 0);
    const foggy = sky(7, { weather: 'fog' });
    expect(shrine.look(wishOf('storm'), foggy, 60)).toMatchObject({ problem: 'held' });
    expect(shrine.look(wishOf('dusk'), foggy, 60)).toMatchObject({ problem: 'held' });
    expect(shrine.look(wishOf('fog'), foggy, 60)).toEqual({
      id: 'fog',
      problem: 'rests',
      seconds: SHRINE.rests - 60,
    });
    shrine.turned('night', { weather: 'fog', forecast: [] }, due);
    expect(shrine.look(wishOf('storm'), sky(19), 800).problem).toBeUndefined();
    expect(shrine.look(wishOf('fog'), sky(6), SHRINE.rests + 1).problem).toBeUndefined();
  });

  it('bring a rare weather at the first change that is its own, after whatever holds', () => {
    const shrine = new Shrine(SHRINE);
    shrine.grant(wishOf('fog'), sky(15), 0);
    shrine.grant(wishOf('aurora'), sky(15), 1);
    expect(shrine.look(wishOf('stars'), sky(15), 2)).toMatchObject({ problem: 'held' });
    const now = { weather: 'fog', forecast: [] } as const;
    expect(shrine.turned('night', now, due).weather).toBe('fog');
    expect(shrine.turned('day', now, due).weather).toBe('wind');
    expect(shrine.turned('night', now, due).weather).toBe('aurora');
    expect(shrine.turned('night', now, due).weather).toBe('wind');
  });

  it('never end a rare sky, whether it came by itself or was wished for', () => {
    const plain = SHRINE.wishes.filter(({ by }) => by !== 'rare');
    for (const [weather, hour] of [
      ['rainbow', 9],
      ['eclipse', 9],
      ['stars', 21],
      ['aurora', 21],
    ] as const) {
      const shrine = new Shrine(SHRINE);
      const over = sky(hour, { weather });
      for (const wish of plain) {
        // Nine hours of a minute each are left, by day as at night.
        expect(shrine.look(wish, over, 0), `${wish.id} under ${weather}`).toEqual({
          id: wish.id,
          problem: 'rare',
          seconds: 9 * 60 - (hour === 21 ? 60 : 0),
        });
      }
      // Another rare one may be paid for: it comes only when this one is over.
      expect(shrine.look(wishOf('aurora'), over, 0).problem).toBeUndefined();
    }
    const shrine = new Shrine(SHRINE);
    shrine.grant(wishOf('aurora'), sky(15), 0);
    const now = shrine.turned('night', { weather: 'clear', forecast: [] }, due);
    expect(shrine.look(wishOf('fog'), sky(18, { weather: now.weather }), 180).problem).toBe('rare');
    expect(shrine.look(wishOf('fog'), sky(6), 1_000).problem).toBeUndefined();
  });

  it('are not taken for what is so already, or while something great goes on', () => {
    const shrine = new Shrine(SHRINE);
    expect(shrine.look(wishOf('clear'), sky(9), 0).problem).toBe('already');
    expect(shrine.look(wishOf('dawn'), sky(9), 0).problem).toBe('already');
    expect(shrine.look(wishOf('dusk'), sky(9), 0).problem).toBeUndefined();
    expect(shrine.look(wishOf('rain'), sky(9, { busy: true }), 0).problem).toBe('busy');
  });

  it('reads requests as they should be, and nothing else', () => {
    expect(readShrineRequest({ type: 'offer', wish: 'fog', fish: ['a', 'b'] })).toBeDefined();
    expect(readShrineRequest({ type: 'offer', wish: 'fog', fish: ['a', 'a'] })).toBeUndefined();
    expect(readShrineRequest({ type: 'offer', wish: 'fog', fish: [1] })).toBeUndefined();
    expect(readShrineRequest({ type: 'offer', wish: 'fog' })).toBeUndefined();
  });

  it('has one blue light at every hour of the dark, and none by day', () => {
    for (let hour = 0; hour < 24; hour += 0.25) {
      expect(lightAt(SHRINE, hour) !== undefined, String(hour)).toBe(hour < 5 || hour >= 20);
    }
  });
});

describe('an offering in the room', () => {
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
  const until = async (test: () => boolean): Promise<void> => {
    const end = Date.now() + 8000;
    while (!test()) {
      if (Date.now() > end) throw new Error(`Timed out at ${String(test)}`);
      await pause(10);
    }
  };
  const join = async (devKey: string) => {
    const client = new Client(`http://127.0.0.1:${server.port}`);
    const room = await client.joinOrCreate<IslandState>(ROOM_NAME, {
      look: LOOKS.starting,
      devKey,
    });
    joined.push(room);
    const heard: ShrineMessage[] = [];
    const bags: BagMessage[] = [];
    const moves: Move[] = [];
    room.onMessage(ROOM.shrine, (message: ShrineMessage) => heard.push(message));
    room.onMessage(ROOM.bag, (message: BagMessage) => bags.push(message));
    room.onMessage(ROOM.move, (message: Move) => moves.push(message));
    await until(() => bags.length > 0);
    const local = matchMaker.getLocalRoomById(room.roomId) as unknown as { saved(): Promise<void> };
    return { room, heard, bags, moves, saved: () => local.saved() };
  };

  it('takes fish for twice their price and coins for the rest, and changes the sky for all', async () => {
    const giver = await store.devPlayer('offers-a-fish', 'driftwood-rod');
    const fish: CaughtFish = {
      fishId: 'dock-sprat',
      grams: 100,
      size: 'normal',
      value: 0,
      xp: 1,
      clean: true,
      isNew: false,
    };
    const [one, two] = [crypto.randomUUID(), crypto.randomUUID()];
    await store.recordCatch(giver.id, fish, one);
    await store.recordCatch(giver.id, fish, two);
    await store.setFavourite(giver.id, two, true);
    await store.changeCoins(giver.id, 20_000, 'test');
    const [here, other] = [await join('offers-a-fish'), await join('looks-at-the-sky')];
    here.room.send(ROOM.clock, { hour: 9, paused: true, weather: 'clear' });
    here.room.send(ROOM.shrine, { type: 'offer', wish: 'fog', fish: [] });
    await until(() => here.heard.length === 1);
    expect(here.heard[0]).toEqual({ type: 'refused', problem: 'away' });

    here.room.send(ROOM.clock, { at: { x: SHRINE.altar.x, z: SHRINE.altar.z } });
    await until(() => here.moves.length > 0);
    here.room.send(ROOM.shrine, { type: 'offer', wish: 'fog', fish: [two] });

    await until(() => here.heard.some((m) => m.type === 'refused' && m.problem === 'fish'));
    here.room.send(ROOM.shrine, { type: 'offer', wish: 'fog', fish: [one] });
    await until(() => other.heard.some(({ type }) => type === 'granted'));
    // The sky is sent a moment after the word of it.
    await until(() => other.room.state.weather === 'fog');
    expect(other.heard.at(-1)).toMatchObject({ type: 'granted', wish: 'fog' });
    await here.saved();
    const after = await store.load(giver.id);
    expect(after.fish.map(({ id }) => id)).toEqual([two]);
    const value = 20_000 - 5_000 - after.coins;
    expect(value).toBeLessThan(0);
    expect(-value % 2).toBe(0);
    // Asked again at once, it rests, and nothing is taken.
    here.room.send(ROOM.shrine, { type: 'offer', wish: 'fog', fish: [] });
    await until(() => here.heard.some((m) => m.type === 'refused' && m.problem === 'rests'));
    await here.saved();
    expect((await store.load(giver.id)).coins).toBe(after.coins);
  }, 20_000);

  it('takes nothing for a plain sky under the northern lights', async () => {
    const giver = await store.devPlayer('would-end-it', 'driftwood-rod');
    await store.changeCoins(giver.id, 20_000, 'test');
    const here = await join('would-end-it');
    here.room.send(ROOM.clock, { hour: 21, paused: true, weather: 'aurora' });
    here.room.send(ROOM.clock, { at: { x: SHRINE.altar.x, z: SHRINE.altar.z } });
    await until(() => here.moves.length > 0);
    for (const wish of ['storm', 'dawn']) {
      here.heard.length = 0;
      here.room.send(ROOM.shrine, { type: 'offer', wish, fish: [] });
      await until(() => here.heard.some(({ type }) => type === 'refused'));
      expect(here.heard[0]).toEqual({ type: 'refused', problem: 'rare' });
    }
    await here.saved();
    expect((await store.load(giver.id)).coins).toBe(20_000);
    // The sky is sent a moment after the word of it.
    await until(() => here.room.state.weather === 'aurora');
    here.room.send(ROOM.clock, { hour: 9, weather: 'clear' });
    await until(() => here.room.state.weather === 'clear');
  }, 20_000);

  it('runs the clock on to dusk and stops it there', async () => {
    const giver = await store.devPlayer('duskling', 'driftwood-rod');
    await store.changeCoins(giver.id, 20_000, 'test');
    const here = await join('duskling');
    here.room.send(ROOM.clock, { hour: 15, paused: false, weather: 'clear' });
    here.room.send(ROOM.clock, { at: { x: SHRINE.altar.x, z: SHRINE.altar.z } });
    await until(() => here.moves.length > 0);
    // The fog of the test before may still hold: a day goes by.
    here.room.send(ROOM.clock, { hour: 4.99 });
    await pause(1500);
    // The dawn may have brought a rare sky, which nobody can wish away.
    here.room.send(ROOM.clock, { hour: 16, weather: 'clear' });
    await pause(200);
    here.room.send(ROOM.shrine, { type: 'offer', wish: 'dusk', fish: [] });
    await until(() => here.heard.some((m) => m.type === 'granted' && m.wish === 'dusk'));
    const end = Date.now() + 14_000;
    while (halfDay(here.room.state.hour) === 'day' && Date.now() < end) await pause(50);
    expect(here.room.state.hour).toBeGreaterThanOrEqual(18);
    expect(here.room.state.hour).toBeLessThan(18.2);
    await until(() => here.room.state.speed === 1);
  }, 30_000);

  it('leads whoever follows the blue light to the shrine, and nobody else', async () => {
    const here = await join('follows-a-light');
    const light = SHRINE.lights[1];
    if (!light) throw new Error('No light');
    here.room.send(ROOM.clock, { hour: 12, paused: true });
    here.room.send(ROOM.clock, { at: { x: light.x, z: light.z } });
    await until(() => here.moves.length > 0);
    here.room.send(ROOM.shrine, { type: 'follow' });
    await pause(200);
    expect(here.heard.some(({ type }) => type === 'woke')).toBe(false);
    here.room.send(ROOM.clock, { hour: 23.5 });
    here.room.send(ROOM.shrine, { type: 'follow' });
    await until(() => here.heard.some(({ type }) => type === 'woke'));
    const { x, z } = here.moves.at(-1) ?? { x: 0, z: 0 };
    expect(SHRINE.wakes.some((spot) => Math.hypot(spot.x - x, spot.z - z) < 0.01)).toBe(true);
  }, 20_000);
});
