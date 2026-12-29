import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BagMessage,
  type BagView,
  type FindsMessage,
  type Pose,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  WalkMap,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type OpenDatabase, openDatabase } from '../db/database.ts';
import { PlayerStore } from '../db/PlayerStore.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { BoatState, type IslandState } from './IslandState.ts';

/** Shoals, things afloat and buried chests, through real room connections. */
let database: OpenDatabase;
let store: PlayerStore;
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];
/** Open water in the channels. */
const OUT: Pose = { x: -70, z: -150, facing: Math.PI };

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

type Known = Extract<FindsMessage, { type: 'finds' }>;

async function join(devKey: string) {
  const saved = await store.devPlayer(devKey, 'driftwood-rod');
  const room = await new Client(endpoint).joinOrCreate<IslandState>(ROOM_NAME, {
    look: LOOKS.starting,
    devKey,
  });
  joined.push(room);
  const finds: FindsMessage[] = [];
  const bags: BagMessage[] = [];
  const fishing: ServerMessage[] = [];
  for (const kind of [ROOM.boat, ROOM.move, ROOM.chart]) room.onMessage(kind, () => {});
  room.onMessage(ROOM.finds, (message: FindsMessage) => finds.push(message));
  room.onMessage(ROOM.bag, (message: BagMessage) => bags.push(message));
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  const known = (): Known | undefined =>
    finds.flatMap((one) => (one.type === 'finds' ? [one] : [])).at(-1);
  const bag = (): BagView | undefined =>
    bags.flatMap((one) => (one.type === 'bag' ? [one.bag] : [])).at(-1);
  await until(() => known() !== undefined && bag() !== undefined);
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    saved(): Promise<void>;
    state: IslandState;
    seats: Map<string, { placed: Pose & { at: number }; aboard?: { ownerId: string; on: object } }>;
    fleet: { boats: Map<string, { at: Pose; [other: string]: unknown }> };
  };
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  /** Puts the player at the helm of a Rowboat somewhere, as if they had sailed there. */
  const afloat = (at: Pose): void => {
    const boat = CONTENT.boats[0];
    if (!boat) throw new Error('No boat');
    const now = performance.now();
    inside.fleet.boats.set(room.sessionId, { boat, at, saved: 5, heardAt: now, movedAt: 0 });
    inside.state.boats.set(room.sessionId, new BoatState());
    seat.aboard = { ownerId: room.sessionId, on: { ...boat.helm, facing: 0, at: now } };
  };
  const land = (x: number, z: number): void => {
    delete seat.aboard;
    seat.placed = { x, z, facing: 0, at: performance.now() };
  };
  const at = () => seat.placed;
  return { saved, room, finds, fishing, known, bag, inside, afloat, land, at };
}

describe('the open sea in the room', () => {
  it('shows everyone the same shoals, in the open sea, and says nothing of how long they stay', async () => {
    const [one, two] = [await join('shoal-one'), await join('shoal-two')];
    const shown = ({ room }: typeof one) =>
      [...room.state.shoals.values()].map(({ x, z }) => [x, z]);
    await until(() => shown(one).length === CONTENT.shoals.waters.length);
    await until(() => shown(two).length === CONTENT.shoals.waters.length);
    expect(shown(two)).toEqual(shown(one));
    const walk = new WalkMap(SEA_MAP);
    for (const [x = 0, z = 0] of shown(one)) expect(walk.waterAt(x, z)?.area).toBe('open-sea');
    const [shoal] = [...one.room.state.shoals.values()];
    expect(Object.keys(shoal?.toJSON() ?? {}).sort()).toEqual(['radius', 'x', 'z']);
  });

  it('tells a player their bobber is in a shoal, and that it is not', async () => {
    const page = await join('shoal-fisher');
    const cast = async (): Promise<ServerMessage | undefined> => {
      const from = page.fishing.length;
      page.room.send(ROOM.fishing, { type: 'cast', ...page.at(), facing: 0, power: 1 });
      await until(() => page.fishing.length > from);
      return page.fishing[from];
    };
    await until(() => page.room.state.shoals.size > 0);
    const shoals = () => [...page.room.state.shoals.values()];
    // Somewhere in the channels with none of the room's own shoals near.
    // Far enough apart that no one shoal covers all of them.
    const x = [300, 370, 220, -250, -330].find((far) =>
      shoals().every((one) => Math.hypot(one.x - far, one.z) > 60),
    );
    if (x === undefined) throw new Error('Shoals everywhere');
    page.land(x, 0);
    expect(await cast()).toEqual({ type: 'fishing', habitat: 'channels' });
    // The development tool puts one 22 m ahead, which a cast from nearer reaches.
    page.room.send(ROOM.clock, { shoal: true });
    await until(() => shoals().some((one) => Math.hypot(one.x - x, one.z - 22) < 1));
    page.land(x, 12);
    expect(await cast()).toEqual({ type: 'fishing', habitat: 'channels', shoal: true });
  });

  it('gives a crate to the player it is for, whose alone it is, and keeps what was in it', async () => {
    const [mine, other] = [await join('crate-finder'), await join('crate-other')];
    mine.afloat(OUT);
    mine.room.send(ROOM.clock, { find: 'crate' });
    await until(() => (mine.known()?.afloat.length ?? 0) === 1);
    expect(other.known()?.afloat).toEqual([]);
    const crate = mine.known()?.afloat[0];
    if (!crate) throw new Error('No crate');
    // Not taken from a boat's length off.
    mine.afloat({ x: crate.x + 8, z: crate.z, facing: 0 });
    mine.room.send(ROOM.boat, { type: 'sail', x: crate.x + 7.9, z: crate.z, facing: 0 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(mine.known()?.afloat).toHaveLength(1);
    mine.afloat({ x: crate.x + 2, z: crate.z, facing: 0 });
    mine.room.send(ROOM.boat, { type: 'sail', x: crate.x + 1.9, z: crate.z, facing: 0 });
    await until(() => mine.finds.some((one) => one.type === 'found'));
    const found = mine.finds.find((one) => one.type === 'found');
    if (found?.type !== 'found' || !found.held) throw new Error('Nothing in it');
    expect(found.from).toBe('crate');
    await until(() => mine.bag()?.coins === found.held?.coins);
    expect(mine.bag()?.baits).toEqual([found.held.bait]);
    await until(() => mine.known()?.afloat.length === 0);
    await mine.inside.saved();
    const now = await store.load(mine.saved.id);
    expect(now?.coins).toBe(found.held.coins);
    expect(now?.sea.count.finds).toBe(1);
  });

  it('leads from a bottle to a chest, and remembers the map when the player comes back', async () => {
    const page = await join('map-finder');
    page.afloat(OUT);
    page.room.send(ROOM.clock, { find: 'bottle' });
    await until(() => (page.known()?.afloat.length ?? 0) === 1);
    const bottle = page.known()?.afloat[0];
    if (!bottle) throw new Error('No bottle');
    page.afloat({ x: bottle.x + 1, z: bottle.z, facing: 0 });
    page.room.send(ROOM.boat, { type: 'sail', x: bottle.x + 0.9, z: bottle.z, facing: 0 });
    await until(() => Boolean(page.known()?.map));
    const map = page.known()?.map;
    await page.inside.saved();
    await page.room.leave();

    const back = await join('map-finder');
    expect(back.known()?.map).toEqual(map);
    if (!map) throw new Error('No map');
    back.room.send(ROOM.finds, { type: 'dig' });
    back.land(map.x + 6, map.z);
    back.room.send(ROOM.finds, { type: 'dig' });
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(back.finds.some((one) => one.type === 'found')).toBe(false);
    back.land(map.x + 1, map.z);
    back.room.send(ROOM.finds, { type: 'dig' });
    await until(() => back.finds.some((one) => one.type === 'found'));
    await until(() => back.known()?.chests === 1);
    expect(back.known()?.map).toBeNull();
    await back.inside.saved();
    const now = await store.load(back.saved.id);
    expect(now?.sea).toMatchObject({ burial: null, chests: 1 });
    expect(now?.coins).toBeGreaterThanOrEqual(CONTENT.flotsamOdds.chest.coins.least);
  });

  it('gives the bobber at the promised chest', async () => {
    const saved = await store.devPlayer('chest-digger', 'driftwood-rod');
    const { prize } = CONTENT.flotsam;
    await store.found(saved.id, {
      count: { hour: 0, finds: 0 },
      burial: 'tidelight-knoll:0',
      chests: prize.chests - 1,
    });
    const page = await join('chest-digger');
    const map = page.known()?.map;
    if (!map) throw new Error('No map');
    page.land(map.x, map.z);
    page.room.send(ROOM.finds, { type: 'dig' });
    await until(() => Boolean(page.bag()?.bobbers.includes(prize.bobber)));
    await page.inside.saved();
    expect((await store.load(saved.id))?.bobbers).toContain(prize.bobber);
  });
});
