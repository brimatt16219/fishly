import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, onQuay } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BagMessage,
  type BagView,
  type NetMessage,
  type NetRequest,
  type Pose,
  ROOM,
  ROOM_NAME,
  type TrapMessage,
  type TrapRequest,
  type TrapView,
} from '@fishly/shared';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { items, players, speciesProgress } from '../db/schema.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import type { Bag } from './Bag.ts';
import { BoatState, type IslandState } from './IslandState.ts';
import type { Nets } from './Nets.ts';
import type { Traps } from './Traps.ts';

/** Traps and nets, through a real room, into a database in memory. */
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
async function until(test: () => boolean, ms = 8000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await pause(10);
  }
}

/** The edge of the old quay's pier, facing out over the harbour. */
const PIER = { ...onQuay('pier', 0.6, 12), facing: Math.PI / 2 };
const HOUR = 3_600_000;

interface Seat {
  bag: Bag;
  traps: Traps;
  nets: Nets;
  placed: Pose & { at: number };
  aboard?: { ownerId: string; on: object };
  saving: Promise<void>;
}

/** Joins as a stand-in of level 30 who has made a pot and a net, stood at the end of the pier. */
async function join(devKey: string, { xp = 400_000, fish = 0 } = {}) {
  const { id: playerId } = await store.devPlayer(devKey, 'driftwood-rod');
  if (xp > 0 || (await store.load(playerId)).coins < 60)
    await store.pay(playerId, { coins: 1000, xp }, 'test');
  const saved = await store.load(playerId);
  if (!saved.traps.includes('wicker-pot')) {
    await store.buyItem(playerId, 'trap' as 'rod', 'wicker-pot', 0);
    await store.buyItem(playerId, 'net' as 'rod', 'hand-net', 0);
    await store.buyBait(playerId, 'lugworm', 30, 60);
    for (let i = 0; i < fish; i++) {
      const sprat = { fishId: 'dock-sprat', grams: 20, size: 'normal', value: 1, xp: 0 } as const;
      await store.recordCatch(
        playerId,
        { ...sprat, clean: false, isNew: false },
        crypto.randomUUID(),
      );
    }
  }
  const room = await new Client(`http://127.0.0.1:${server.port}`).joinOrCreate(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const bags: BagView[] = [];
  const heard: TrapMessage[] = [];
  const nets: NetMessage[] = [];
  room.onMessage(ROOM.bag, (message: BagMessage) => {
    if (message.type === 'bag') bags.push(message.bag);
  });
  room.onMessage(ROOM.trap, (message: TrapMessage) => heard.push(message));
  room.onMessage(ROOM.net, (message: NetMessage) => nets.push(message));
  await until(() => bags.length > 0 && heard.length > 0);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    state: IslandState;
    seats: Map<string, Seat>;
    fleet: { boats: Map<string, { at: Pose; [other: string]: unknown }> };
    shoals: { bring(x: number, z: number, now: number): void };
  };
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  const stand = ({ x, z, facing = 0 }: { x: number; z: number; facing?: number }): void => {
    delete seat.aboard;
    seat.placed = { x, z, facing, at: performance.now() };
  };
  stand(PIER);
  /** The room's answer: what it said before the list of traps that ends every answer. */
  const ask = async (request: TrapRequest): Promise<TrapMessage | undefined> => {
    const before = heard.length;
    room.send(ROOM.trap, request);
    await until(() => heard.slice(before).some(({ type }) => type === 'traps'));
    return heard.slice(before).find(({ type }) => type !== 'traps');
  };
  const askNet = async (request: NetRequest): Promise<NetMessage | undefined> => {
    const before = nets.length;
    room.send(ROOM.net, request);
    await until(() => nets.length > before);
    return nets.at(-1);
  };
  const views = (): TrapView[] =>
    heard.flatMap((one) => (one.type === 'traps' ? [one.traps] : [])).at(-1) ?? [];
  const wait = async (hours: number) => {
    for (const trap of seat.traps.wait(hours)) expect(trap.place).toBeGreaterThan(0);
    await store.keepTraps(playerId, seat.traps.all);
  };
  const saving = async () => {
    await seat.saving;
    return store.load(playerId);
  };
  const bag = () => bags.at(-1) as BagView;
  return {
    room,
    playerId,
    seat,
    inside,
    heard,
    nets,
    stand,
    ask,
    askNet,
    views,
    wait,
    saving,
    bag,
  };
}

const refused = (problem: string) => ({ type: 'refused', problem });

describe('traps', () => {
  it('are let down ahead, seen by all, and there again after coming back', async () => {
    const page = await join('traps-set');
    const other = await join('traps-watcher');
    expect(await page.ask({ type: 'set', kindId: 'wicker-pot', baitId: 'lugworm' })).toBe(
      undefined,
    );
    const [trap] = page.views();
    expect(trap).toMatchObject({
      place: 1,
      kindId: 'wicker-pot',
      area: 'lanternquay',
      habitat: 'harbour',
      fish: 0,
      baitId: 'lugworm',
      baitLeft: 20,
    });
    expect(trap?.x).toBeCloseTo(PIER.x + CONTENT.traps.ahead);
    await until(() => other.room.state.buoys.size === 1);
    const [buoy] = [...other.room.state.buoys.values()];
    // Nothing of what is in it, how it is decided, or whose it is.
    expect(Object.keys(buoy.toJSON()).sort()).toEqual(['has', 'kind', 'x', 'z']);
    expect(JSON.stringify(page.heard)).not.toContain('seed');
    expect((await page.saving()).baits.lugworm).toBe(10);
    await page.room.leave();
    await until(() => other.room.state.buoys.size === 0);
    const again = await join('traps-set', { xp: 0 });
    expect(again.views()).toMatchObject([{ place: 1, baitId: 'lugworm', baitLeft: 20 }]);
  });

  it('are emptied from the very spot they were let down from, once, at half the XP', async () => {
    const page = await join('traps-empty');
    await page.ask({ type: 'set', kindId: 'wicker-pot' });
    expect(await page.ask({ type: 'empty' })).toEqual(refused('empty'));
    await page.wait(8);
    const before = await page.saving();
    // Pressed twice in one moment.
    page.room.send(ROOM.trap, { type: 'empty' });
    page.room.send(ROOM.trap, { type: 'empty' });
    await until(
      () => page.heard.some(({ type }) => type === 'refused') && page.bag().fish.length > 0,
    );
    const [emptied, twice] = page.heard.filter(({ type }) => type === 'emptied');
    if (emptied?.type !== 'emptied') throw new Error('Not emptied');
    expect(twice).toBeUndefined();
    expect(emptied.fish).toHaveLength(2);
    expect(emptied.left).toBe(0);
    const after = await page.saving();
    expect(after.fish).toHaveLength(2);
    const xp = emptied.fish.reduce((sum, { fish }) => sum + fish.xp, 0);
    expect(after.xp - before.xp).toBe(xp);
    // Both may be of one species, and then only the first is new.
    expect(emptied.fish.map(({ fish }) => fish.clean)).toEqual([false, false]);
    expect(emptied.fish[0]?.fish.isNew).toBe(true);
    expect(after.trapsOut[0]?.taken).toBe(2);
    const rows = await database.db.select().from(items).where(eq(items.playerId, page.playerId));
    expect(rows.filter(({ kind }) => kind === 'fish').every(({ by }) => by === 'trap')).toBe(true);
    // Not a catch on the line: the boards and the way to a Shiny do not move.
    const book = await database.db
      .select()
      .from(speciesProgress)
      .where(eq(speciesProgress.playerId, page.playerId));
    for (const record of book) expect(record).toMatchObject({ lineGrams: 0, sinceShiny: 0 });
  });

  it('give what fits the bag and keep the rest as it is', async () => {
    const page = await join('traps-full-bag', { fish: 29 });
    await page.ask({ type: 'set', kindId: 'wicker-pot' });
    await page.wait(8);
    const emptied = await page.ask({ type: 'empty' });
    expect(emptied).toMatchObject({ type: 'emptied', left: 1 });
    expect(page.views()[0]?.fish).toBe(1);
    expect(await page.ask({ type: 'empty' })).toEqual(refused('bag'));
    // The one that stayed is the one it always was.
    const [left] = page.seat.traps.all;
    if (!left) throw new Error('No trap');
    const next = page.seat.traps.take(left, 1, Date.now())?.fish;
    expect(page.seat.traps.take(left, 1, Date.now())?.fish).toEqual(next);
    expect(left.left).toHaveLength(1);
  });

  it('are refused with a reason', async () => {
    const page = await join('traps-refused');
    expect(await page.ask({ type: 'set', kindId: 'slatted-pot' })).toEqual(refused('unknown'));
    expect(await page.ask({ type: 'set', kindId: 'wicker-pot', baitId: 'glow-grub' })).toEqual(
      refused('bait'),
    );
    // Ashore, facing the land.
    page.stand({ x: 0, z: 10, facing: Math.PI });
    expect(await page.ask({ type: 'set', kindId: 'wicker-pot' })).toEqual(refused('water'));
    expect(await page.ask({ type: 'empty' })).toEqual(refused('away'));
    page.stand(PIER);
    await page.ask({ type: 'set', kindId: 'wicker-pot' });
    expect(await page.ask({ type: 'set', kindId: 'wicker-pot' })).toEqual(refused('apart'));
    await page.wait(8);
    expect(await page.ask({ type: 'bait', place: 1, baitId: 'lugworm' })).toEqual(refused('fish'));
    expect(await page.ask({ type: 'lift', place: 1 })).toEqual(refused('fish'));
    expect(await page.ask({ type: 'lift', place: 2 })).toEqual(refused('unknown'));
  });

  it('have as many places as the level opens', async () => {
    const page = await join('traps-places', { xp: 0 });
    expect(await page.ask({ type: 'set', kindId: 'wicker-pot' })).toEqual(refused('places'));
    const grown = await join('traps-places-grown');
    for (const z of [38, 41, 44, 47]) {
      grown.stand({ ...PIER, z });
      expect(await grown.ask({ type: 'set', kindId: 'wicker-pot' }), String(z)).toBe(undefined);
    }
    expect(grown.views().map(({ place }) => place)).toEqual([1, 2, 3, 4]);
    grown.stand({ ...PIER, z: 50 });
    expect(await grown.ask({ type: 'set', kindId: 'wicker-pot' })).toEqual(refused('places'));
  });

  it('take new bait only when empty, and give back what is left when they are taken up', async () => {
    const page = await join('traps-bait');
    await page.ask({ type: 'set', kindId: 'wicker-pot' });
    expect(await page.ask({ type: 'bait', place: 1, baitId: 'lugworm' })).toBe(undefined);
    expect((await page.saving()).baits.lugworm).toBe(10);
    await page.wait(1);
    await page.ask({ type: 'empty' });
    // Each fish took a piece.
    expect(page.views()[0]).toMatchObject({ baitLeft: 18 });
    expect(await page.ask({ type: 'lift', place: 1 })).toBe(undefined);
    expect(page.views()).toEqual([]);
    const saved = await page.saving();
    expect(saved.baits.lugworm).toBe(28);
    expect(saved.trapsOut).toEqual([]);
    expect(page.seat.bag.baitCount('lugworm')).toBe(28);
  });

  it('come back from anywhere, fish and all, where the map has changed under them', async () => {
    const devKey = 'traps-lost';
    const { id } = await store.devPlayer(devKey, 'driftwood-rod');
    await store.setTrap(id, {
      place: 1,
      kindId: 'wicker-pot',
      area: 'lanternquay',
      habitat: 'harbour',
      // In the middle of the green.
      x: 4,
      z: -6,
      seed: 3,
      since: Date.now() - 9 * HOUR,
      left: [],
      taken: 0,
      baitId: null,
      baitLeft: 0,
    });
    const page = await join(devKey);
    expect(page.views()[0]).toMatchObject({ lost: true, fish: 2 });
    expect(await page.ask({ type: 'lift', place: 1 })).toMatchObject({ type: 'emptied' });
    expect(page.views()).toEqual([]);
    expect((await page.saving()).fish).toHaveLength(2);
  });

  it('are not emptied a second time by a server that does not know they were', async () => {
    const page = await join('traps-twice');
    await page.ask({ type: 'set', kindId: 'wicker-pot' });
    await page.wait(8);
    const [trap] = page.seat.traps.all;
    if (!trap) throw new Error('No trap');
    const after = { ...trap, taken: 2, since: Date.now() };
    await store.emptyTraps(page.playerId, [{ before: trap, after }], []);
    await expect(store.emptyTraps(page.playerId, [{ before: trap, after }], [])).rejects.toThrow(
      'already',
    );
  });
});

describe('nets', () => {
  /** At the helm out at sea, in a shoal brought to the bow. */
  async function atSea(devKey: string, options?: Parameters<typeof join>[1]) {
    const page = await join(devKey, options);
    const { room, inside, seat } = page;
    const boat = CONTENT.boats[0];
    if (!boat) throw new Error('No boat');
    const start = { x: 210, z: -60, facing: 0 };
    const now = performance.now();
    inside.fleet.boats.set(room.sessionId, {
      boat,
      at: start,
      saved: 5,
      heardAt: now,
      movedAt: now,
      letIn: true,
      emptySince: now,
    });
    inside.state.boats.set(room.sessionId, new BoatState());
    seat.aboard = { ownerId: room.sessionId, on: { ...boat.helm, facing: 0, at: now } };
    inside.shoals.bring(start.x, start.z + 8, performance.now() / 1000);
    /** Sails on by so many metres, as the page's own reports would have it. */
    const sail = async (metres: number): Promise<void> => {
      const afloat = inside.fleet.boats.get(room.sessionId);
      if (!afloat) throw new Error('No boat');
      const step = 0.5;
      for (let gone = 0; gone < metres; gone += step) {
        afloat.saved = 5;
        const { x, z } = afloat.at;
        room.send(ROOM.boat, { type: 'sail', x, z: z + step, facing: 0 });
        await until(() => afloat.at.z !== z);
      }
    };
    return { ...page, sail };
  }

  it('hang over the stern, and hold a fish for every three metres of a shoal', async () => {
    const page = await atSea('nets-haul');
    page.room.send(ROOM.net, { type: 'wear', netId: 'hand-net' });
    await until(() => page.bag().net === 'hand-net');
    expect((await page.saving()).net).toBe('hand-net');
    await page.sail(1);
    expect(await page.askNet({ type: 'drop' })).toEqual({ type: 'down', holds: 4 });
    await until(() => page.room.state.players.get(page.room.sessionId)?.towing === true);
    await page.sail(7);
    expect(page.seat.nets.holding).toBe(2);
    await page.sail(6);
    await until(() => page.nets.some(({ type }) => type === 'haul'));
    const haul = page.nets.find(({ type }) => type === 'haul');
    if (haul?.type !== 'haul') throw new Error('No haul');
    expect(haul.fish).toHaveLength(4);
    for (const { fishId, shiny, blessed, coat } of haul.fish) {
      expect(CONTENT.nets.takes).toContain(CONTENT.fish.find(({ id }) => id === fishId)?.rarity);
      expect([shiny, blessed, coat]).toEqual([undefined, undefined, undefined]);
    }
    const saved = await page.saving();
    expect(saved.fish).toHaveLength(4);
    const [player] = await database.db.select().from(players).where(eq(players.id, page.playerId));
    expect(player?.xp).toBe(400_000 + haul.fish.reduce((sum, { xp }) => sum + xp, 0));
    // The same shoal gives nothing more, however long the boat stays in it.
    await page.sail(1);
    expect(await page.askNet({ type: 'drop' })).toEqual(refused('done'));
  }, 30_000);

  it('come in when the boat stops, with what is in them', async () => {
    const page = await atSea('nets-stop');
    page.room.send(ROOM.net, { type: 'wear', netId: 'hand-net' });
    await page.sail(1);
    await page.askNet({ type: 'drop' });
    await page.sail(4);
    await until(() => page.nets.some(({ type }) => type === 'haul'));
    expect(page.nets.at(-1)).toMatchObject({ type: 'haul' });
    expect(page.seat.nets.towing).toBe(false);
    expect(page.bag().fish.length).toBe(1);
  }, 30_000);

  it('are refused with a reason', async () => {
    const page = await atSea('nets-refused', { fish: 30 });
    await page.sail(1);
    expect(await page.askNet({ type: 'drop' })).toEqual(refused('net'));
    expect(await page.askNet({ type: 'pull' })).toEqual(refused('net'));
    expect(await page.askNet({ type: 'wear', netId: 'drift-net' })).toEqual(refused('unknown'));
    page.room.send(ROOM.net, { type: 'wear', netId: 'hand-net' });
    await until(() => page.bag().net === 'hand-net');
    await page.sail(1);
    expect(await page.askNet({ type: 'drop' })).toEqual(refused('bag'));
    await pause(500);
    expect(await page.askNet({ type: 'drop' })).toEqual(refused('still'));
    page.stand(PIER);
    expect(await page.askNet({ type: 'drop' })).toEqual(refused('helm'));
  }, 30_000);
});
