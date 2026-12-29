import { CloseCode, matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, onQuay, RARE_WEATHERS, SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type ClientMessage,
  ROOM,
  ROOM_NAME,
  type ServerMessage,
  type Shown,
  seasonAt,
  WalkMap,
} from '@fishly/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Sight } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import {
  FAST_CLOCK,
  IslandRoom,
  islandSettings,
  MAX_PLAYERS,
  RECONNECT_SECONDS,
} from './IslandRoom.ts';
import { acceptMove, readMove, SPAWN } from './movement.ts';
import { NAME_FIRST, NAME_SECOND, pickName } from './names.ts';

/**
 * The room over a real connection: a game server on a spare port, and
 * browsers stood in for by Colyseus's own client.
 */
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];

beforeAll(async () => {
  // Here a room is filled to its last place, which is otherwise kept for friends.
  islandSettings.strangers = MAX_PLAYERS;
  server = await startGameServer({ port: 0, devTools: true });
  endpoint = `http://127.0.0.1:${server.port}`;
});
afterAll(async () => {
  for (const room of joined) if (room.connection.isOpen) await room.leave();
  await server.close();
});

interface PlayerView {
  name: string;
  look: string;
  x: number;
  z: number;
  facing: number;
  line: string;
  casts: number;
  bobberX: number;
  bobberZ: number;
  splash: number;
  motion: string;
}
interface IslandView {
  players: Map<string, PlayerView>;
  hour: number;
  paused: boolean;
  speed: number;
  weather: string;
  forecast: string[];
  season: string;
  seasonMinutes: number;
}

/** Joins the island as a new browser, keeping everything it is sent. */
async function join(options: { look?: unknown } = { look: LOOKS.starting }) {
  const room = await new Client(endpoint).joinOrCreate(ROOM_NAME, options);
  joined.push(room);
  const fishing: ServerMessage[] = [];
  const shown: Shown[] = [];
  const moved: unknown[] = [];
  room.onMessage(ROOM.fishing, (message: ServerMessage) => fishing.push(message));
  room.onMessage(ROOM.shown, (message: Shown) => shown.push(message));
  room.onMessage(ROOM.move, (message: unknown) => moved.push(message));
  await until(() => fishing.length > 0);
  const state = (): IslandView => room.state as unknown as IslandView;
  return {
    room,
    fishing,
    shown,
    moved,
    state,
    me: (): PlayerView => {
      const player = state().players.get(room.sessionId);
      if (!player) throw new Error('Not in the room');
      return player;
    },
    send: (message: ClientMessage) => room.send(ROOM.fishing, message),
  };
}

async function until(test: () => boolean, ms = 3000): Promise<void> {
  const end = Date.now() + ms;
  while (!test()) {
    if (Date.now() > end) throw new Error('Timed out');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('the island room', () => {
  it('puts two browsers in one room, each seeing the other arrive with a name and a look', async () => {
    const first = await join();
    const second = await join({ look: { ...LOOKS.starting, top: 0xb5483a } });
    expect(second.room.roomId).toBe(first.room.roomId);
    await until(() => first.state().players.size === 2);
    const other = first.state().players.get(second.room.sessionId);
    expect(other?.name).toMatch(/^\w+ \w+$/);
    expect(other?.name).not.toBe(first.me().name);
    expect(JSON.parse(other?.look ?? '{}').top).toBe(0xb5483a);
    // Both are greeted for fishing with the first rod.
    expect(first.fishing[0]).toMatchObject({ type: 'welcome', rodId: 'driftwood-rod' });
    await first.room.leave();
    await second.room.leave();
  });

  it('shows a walk to the others, and forgets a player who leaves', async () => {
    const walker = await join();
    const watcher = await join();
    walker.room.send(ROOM.move, { x: SPAWN.x + 0.5, z: SPAWN.z + 0.3, facing: 1 });
    await until(() => watcher.state().players.get(walker.room.sessionId)?.x === SPAWN.x + 0.5);
    expect(watcher.state().players.get(walker.room.sessionId)?.z).toBeCloseTo(SPAWN.z + 0.3, 5);
    await walker.room.leave();
    await until(() => !watcher.state().players.has(walker.room.sessionId));
    await watcher.room.leave();
  });

  it('stops a move farther than walking allows, and tells the browser where it is', async () => {
    const player = await join();
    // Along the pier, out to sea.
    player.room.send(ROOM.move, { x: SPAWN.x, z: SPAWN.z + 28, facing: 0 });
    await until(() => player.moved.length > 0);
    const corrected = player.moved[0] as { x: number; z: number };
    expect(corrected.z).toBeGreaterThan(SPAWN.z);
    expect(corrected.z).toBeLessThan(SPAWN.z + 3);
    await until(() => Math.abs(player.me().z - corrected.z) < 0.001);
    await player.room.leave();
  });

  it('keeps a player on the dock rather than the sea beside it', async () => {
    const player = await join();
    player.room.send(ROOM.move, { x: SPAWN.x + 1.8, z: SPAWN.z, facing: 0 });
    await until(() => player.moved.length > 0);
    expect(player.moved[0]).toEqual({ x: SPAWN.x, z: SPAWN.z, facing: 0 });
    await player.room.leave();
  });

  it('ignores a move or a look that is not one', async () => {
    const player = await join();
    player.room.send(ROOM.move, { x: 'far', z: 0, facing: 0 });
    player.room.send(ROOM.move, { x: Number.NaN, z: 0, facing: 0 });
    player.room.send(ROOM.look, { ...LOOKS.starting, hat: 'crown' });
    player.room.send(ROOM.look, { ...LOOKS.starting, top: -1 });
    await pause(150);
    expect(player.me().x).toBe(SPAWN.x);
    expect(JSON.parse(player.me().look)).toEqual(LOOKS.starting);
    player.room.send(ROOM.look, { ...LOOKS.starting, hat: 'cap' });
    await until(() => JSON.parse(player.me().look).hat === 'cap');
    await player.room.leave();
  });

  it('gives a player with no look the plain one', async () => {
    const player = await join({});
    expect(JSON.parse(player.me().look)).toEqual(LOOKS.starting);
    await player.room.leave();
  });

  it('shows another player’s bobber on the water, and the line coming in', async () => {
    const fisher = await join();
    const watcher = await join();
    // From the side of the dock, out to sea.
    fisher.send({ type: 'cast', x: SPAWN.x, z: SPAWN.z, facing: Math.PI / 2, power: 1 });
    await until(() => fisher.fishing.some((message) => message.type === 'fishing'));
    await until(() => watcher.state().players.get(fisher.room.sessionId)?.line === 'out');
    const seen = watcher.state().players.get(fisher.room.sessionId);
    expect(seen?.bobberX).toBeCloseTo(SPAWN.x + 9, 3);
    expect(seen?.bobberZ).toBeCloseTo(SPAWN.z, 3);
    expect(seen?.casts).toBe(1);
    fisher.send({ type: 'cancel' });
    await until(() => watcher.state().players.get(fisher.room.sessionId)?.line === 'stowed');
    await fisher.room.leave();
    await watcher.room.leave();
  });

  it('shows a landed fish to everyone but its catcher, who has had their own reveal', async () => {
    const fisher = await join();
    const watcher = await join();
    // A whole fight over the network would take many seconds: the room is
    // handed the host's word that a fish was landed, as the host gives it.
    const room = matchMaker.getLocalRoomById(fisher.room.roomId) as unknown as {
      show(id: string, sight: Sight): void;
    };
    const fish = { fishId: 'dock-sprat', grams: 43, size: 'normal' } as Extract<
      Sight,
      { type: 'landed' }
    >['fish'];
    room.show(fisher.room.sessionId, { type: 'landed', fish });
    await until(() => watcher.shown.length > 0);
    expect(watcher.shown[0]).toEqual({
      playerId: fisher.room.sessionId,
      fishId: 'dock-sprat',
      grams: 43,
      size: 'normal',
    });
    // A catch that raised the fisher's level says so, for the burst over them.
    room.show(fisher.room.sessionId, { type: 'landed', fish, level: 4 });
    await until(() => watcher.shown.length > 1);
    expect(watcher.shown[1]).toMatchObject({ fishId: 'dock-sprat', level: 4 });
    // A coat is seen; a Shiny one is also news, for chat to tell.
    room.show(fisher.room.sessionId, { type: 'landed', fish: { ...fish, coat: 'glass' } });
    room.show(fisher.room.sessionId, { type: 'landed', fish: { ...fish, shiny: true } });
    await until(() => watcher.shown.length > 3);
    expect(watcher.shown[2]).toMatchObject({ coat: 'glass' });
    expect(watcher.shown[2]).not.toHaveProperty('news');
    expect(watcher.shown[3]).toMatchObject({ shiny: true, news: true });
    await pause(100);
    expect(fisher.shown).toEqual([]);
    await fisher.room.leave();
    await watcher.room.leave();
  });

  it('keeps a dropped player’s place, name and look, but not the fish on their line', async () => {
    const fisher = await join({ look: { ...LOOKS.starting, hat: 'cap' } });
    const watcher = await join();
    // Colyseus's client normally waits five seconds after joining before it
    // will reconnect; a test has no time for that.
    fisher.room.reconnection.minUptime = 0;
    fisher.room.send(ROOM.move, { x: SPAWN.x + 0.4, z: SPAWN.z + 0.5, facing: 0.5 });
    fisher.send({
      type: 'cast',
      x: SPAWN.x + 0.4,
      z: SPAWN.z + 0.5,
      facing: Math.PI / 2,
      power: 1,
    });
    const seen = () => watcher.state().players.get(fisher.room.sessionId);
    await until(() => seen()?.line === 'out');
    const name = seen()?.name;

    // Cut the connection from the server's side, as a network fault would.
    const room = matchMaker.getLocalRoomById(fisher.room.roomId) as unknown as {
      clients: { getById(id: string): { leave(code: number): void } | undefined };
    };
    let dropped = false;
    let reconnected = false;
    fisher.room.onDrop(() => {
      dropped = true;
    });
    fisher.room.onReconnect(() => {
      reconnected = true;
    });
    room.clients.getById(fisher.room.sessionId)?.leave(CloseCode.MAY_TRY_RECONNECT);
    await until(() => dropped);
    // The line came in for everyone at once, and the player is still there.
    await until(() => seen()?.line === 'stowed');
    expect(seen()?.name).toBe(name);

    await until(() => reconnected, RECONNECT_SECONDS * 1000);
    // Back as the same player, in the same place, and greeted for fishing again.
    expect(seen()?.name).toBe(name);
    expect(JSON.parse(seen()?.look ?? '{}').hat).toBe('cap');
    expect(seen()?.x).toBeCloseTo(SPAWN.x + 0.4, 5);
    await until(() => fisher.fishing.filter((message) => message.type === 'welcome').length === 2);
    await fisher.room.leave();
    await watcher.room.leave();
  });

  it('keeps one clock for everyone, which development tools can set', async () => {
    const first = await join();
    const second = await join();
    first.room.send(ROOM.clock, { hour: 19.5, paused: true });
    await until(() => second.state().hour === 19.5 && second.state().paused);
    first.room.send(ROOM.clock, { paused: false, fast: true });
    await until(() => second.state().speed === FAST_CLOCK && !second.state().paused);
    first.room.send(ROOM.clock, { hour: 'noon', fast: false });
    await until(() => second.state().speed === 1);
    expect(second.state().hour).toBeGreaterThanOrEqual(19.5);
    await first.room.leave();
    await second.room.leave();
  });

  it('changes the weather at dawn and dusk to the one it forecast, or a rare one', async () => {
    const first = await join();
    const second = await join();
    const sky = () => ({ weather: second.state().weather, forecast: [...second.state().forecast] });
    first.room.send(ROOM.clock, { hour: 12, weather: 'fog', paused: true });
    await until(() => sky().weather === 'fog' && second.state().paused);
    expect(sky().forecast).toHaveLength(CONTENT.weather.forecast);
    const before = sky();
    // On to dusk at 18:00, a few seconds away at the fast pace.
    first.room.send(ROOM.clock, { hour: 17.5, paused: false, fast: true });
    // By the hour: a forecast of one weather after the same again reads alike before and after.
    await until(() => second.state().hour >= 18.3, 8000);
    const after = sky();
    expect(after.forecast.slice(0, 2)).toEqual(before.forecast.slice(1));
    expect([before.forecast[0], ...RARE_WEATHERS]).toContain(after.weather);
    first.room.send(ROOM.clock, { hour: 12, fast: false });
    await first.room.leave();
    await second.room.leave();
  });

  it('keeps the season of real time, which development tools can hold', async () => {
    const player = await join();
    const real = seasonAt(Date.now(), CONTENT.weather);
    expect(player.state().season).toBe(real.season);
    expect(Math.abs(player.state().seasonMinutes - real.secondsLeft / 60)).toBeLessThan(2);
    player.room.send(ROOM.clock, { season: 'winter' });
    await until(() => player.state().season === 'winter');
    player.room.send(ROOM.clock, { season: 'monsoon', weather: 'locusts' });
    await until(() => player.state().season === real.season);
    player.room.send(ROOM.clock, { season: null });
    await player.room.leave();
  });

  it('lets nobody touch the clock on a public server', async () => {
    islandSettings.devTools = false;
    try {
      const player = await join();
      const before = player.state().hour;
      player.room.send(ROOM.clock, { hour: (before + 6) % 24, paused: true });
      await pause(150);
      expect(player.state().paused).toBe(false);
      expect(Math.abs(player.state().hour - before)).toBeLessThan(1);
      await player.room.leave();
    } finally {
      islandSettings.devTools = true;
    }
  });

  it('opens a second room once twenty players are in the first', async () => {
    // One after another, as players arrive.
    const crowd: Awaited<ReturnType<typeof join>>[] = [];
    for (let i = 0; i < MAX_PLAYERS; i++) crowd.push(await join());
    const rooms = new Set(crowd.map((player) => player.room.roomId));
    expect(rooms.size).toBe(1);
    await until(() => crowd[0]?.state().players.size === MAX_PLAYERS);
    const names = new Set(
      [...(crowd[0]?.state().players.values() ?? [])].map((player) => player.name),
    );
    expect(names.size).toBe(MAX_PLAYERS);
    const late = await join();
    expect(rooms.has(late.room.roomId)).toBe(false);
    await Promise.all([...crowd, late].map((player) => player.room.leave()));
  });
});

describe('names', () => {
  it('are made from Fishly’s own two word lists, which have no repeats', () => {
    expect(new Set(NAME_FIRST).size).toBe(NAME_FIRST.length);
    expect(new Set(NAME_SECOND).size).toBe(NAME_SECOND.length);
    for (const word of [...NAME_FIRST, ...NAME_SECOND]) expect(word).toMatch(/^[A-Z][a-z]+$/);
  });

  it('stays the same class the room is registered with', () => {
    expect(new IslandRoom()).toBeInstanceOf(IslandRoom);
  });

  it('are never given twice in a room, wherever the first pick lands', () => {
    const taken = new Set<string>();
    for (let i = 0; i < 400; i++) taken.add(pickName(() => 7, taken));
    expect(taken.size).toBe(400);
    expect(() => pickName(() => 7, taken)).toThrow();
  });
});

describe('a move', () => {
  const from = { ...SPAWN, at: 0 };

  it('is three finite numbers and nothing else', () => {
    expect(readMove({ x: 1, z: 2, facing: 3 })).toEqual({ x: 1, z: 2, facing: 3 });
    expect(readMove({ x: 1, z: 2 })).toBeUndefined();
    expect(readMove({ x: 1, z: 2, facing: 3, speed: 9 })).toBeUndefined();
    expect(readMove({ x: 1, z: Number.POSITIVE_INFINITY, facing: 0 })).toBeUndefined();
    expect(readMove([1, 2, 3])).toBeUndefined();
    expect(readMove(null)).toBeUndefined();
  });

  it('is taken as it is when walking could have done it', () => {
    // A tenth of a second at 3.2 metres a second, and some to spare.
    const { placed, corrected } = acceptMove(
      from,
      { x: SPAWN.x, z: SPAWN.z + 0.3, facing: 0 },
      100,
      3.2,
    );
    expect(corrected).toBe(false);
    expect(placed).toMatchObject({ x: SPAWN.x, z: SPAWN.z + 0.3, facing: 0, at: 100 });
  });

  it('stops where walking would have got to when it is too far', () => {
    const { placed, corrected } = acceptMove(
      from,
      { x: SPAWN.x, z: SPAWN.z + 18, facing: 0 },
      100,
      3.2,
    );
    expect(corrected).toBe(true);
    // 3.2 × 1.25 × (0.1 + 0.3) = 1.6 metres.
    expect(placed.z).toBeCloseTo(SPAWN.z + 1.6, 6);
    expect(placed.x).toBeCloseTo(SPAWN.x, 6);
  });

  it('saves up no more than a second of walking while standing still', () => {
    const { placed } = acceptMove(from, { x: SPAWN.x, z: SPAWN.z + 48, facing: 0 }, 60_000, 3.2);
    // 3.2 × 1.25 × (1 + 0.3) = 5.2 metres.
    expect(placed.z).toBeCloseTo(SPAWN.z + 5.2, 6);
  });

  it('stays put rather than walk into deep water, a building or through a wall', () => {
    const walk = new WalkMap(SEA_MAP);
    const step = (x: number, z: number, toX: number, toZ: number) =>
      acceptMove({ x, z, facing: 0, at: 0 }, { x: toX, z: toZ, facing: 0 }, 300, 3.2, walk);
    // Off the side of the dock.
    expect(step(SPAWN.x, SPAWN.z, SPAWN.x + 1.8, SPAWN.z)).toMatchObject({
      placed: { x: SPAWN.x, z: SPAWN.z, facing: 0, at: 300 },
      corrected: true,
    });
    // Into the tackle shop.
    const shop = onQuay('tackle', 0, 0);
    expect(step(shop.x, shop.z + 2.6, shop.x, shop.z + 1.4).corrected).toBe(true);
    // Up the bank beside the steps, which has a wall along its top.
    expect(step(-7, 20.4, -7, 19).corrected).toBe(true);
    // Up the steps is fine.
    expect(step(-10, 21.8, -10, 20.8).corrected).toBe(false);
    // A little past where the page would stop is fine too.
    expect(step(SPAWN.x, SPAWN.z, SPAWN.x + 1.05, SPAWN.z).corrected).toBe(false);
  });

  it('keeps the facing within one turn', () => {
    const from = { x: 0, z: 0, facing: 0, at: 0 };
    const { placed } = acceptMove(from, { x: 1, z: 0, facing: 7 }, 1000, 3.2);
    expect(placed.facing).toBeCloseTo(7 - Math.PI * 2, 6);
  });
});
