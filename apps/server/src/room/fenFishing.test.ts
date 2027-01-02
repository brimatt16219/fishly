import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import { LOOKS, placeNamed, SEA } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BellMessage,
  type CaughtFish,
  type QuestMessage,
  type QuestRequest,
  ROOM,
  ROOM_NAME,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { Sight, Water } from '../fishing/FishingHost.ts';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { islandSettings } from './IslandRoom.ts';
import type { IslandState } from './IslandState.ts';

/** Fishing in Mistmere Fen through a real room: what a cast is told of the bell and the light, and the way in. */
let server: GameServer;
let endpoint: string;
const joined: Room[] = [];
const usual = islandSettings.content;
const RINGS = 2;

beforeAll(async () => {
  islandSettings.content = { ...CONTENT, bell: { ...CONTENT.bell, rings: RINGS, rests: 1 } };
  server = await startGameServer({ port: 0, devTools: true });
  endpoint = `http://127.0.0.1:${server.port}`;
}, 30_000);
afterEach(async () => {
  for (const room of joined.splice(0)) if (room.connection.isOpen) await room.leave();
});
afterAll(async () => {
  await server.close();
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

const fen = placeNamed(SEA, 'mistmere-fen');
if (!fen) throw new Error('No Fen');
const at = (x: number, z: number) => ({ x: x + fen.x, z: z + fen.z });
const STAGE = at(16.4, 11.9);

interface Seat {
  id: string;
  placed: { x: number; z: number; facing: number; at: number };
  aboard?: unknown;
  host: { options: { waterAt: (x: number, z: number, from: typeof STAGE) => Water | undefined } };
  quests: { taken: Iterable<unknown> };
  bag: { boats: Set<string> };
}
/** The room as it is on this server, past what TypeScript lets out. */
interface Inside {
  seats: Map<string, Seat>;
  show: (id: string, sight: Sight) => void;
}

async function join() {
  const room = await new Client(endpoint).joinOrCreate<IslandState>(ROOM_NAME, {
    look: LOOKS.starting,
  });
  joined.push(room);
  const bell: BellMessage[] = [];
  room.onMessage(ROOM.bell, (message: BellMessage) => bell.push(message));
  await until(() => room.state.players?.has(room.sessionId));
  const inside = matchMaker.getLocalRoomById(room.roomId) as unknown as Inside;
  const seat = inside.seats.get(room.sessionId);
  if (!seat) throw new Error('No seat');
  const stand = (spot: { x: number; z: number }): void => {
    seat.placed = { ...spot, facing: 0, at: performance.now() };
  };
  const water = (x: number, z: number, from = STAGE) => seat.host.options.waterAt(x, z, from);
  return { room, inside, seat, bell, stand, water };
}

const spotOf = (id: string) => {
  const spot = CONTENT.lights.spots.find((one) => one.id === id);
  if (!spot) throw new Error(`No ${id}`);
  return spot;
};

describe('a cast in the Fen', () => {
  it('is told that the past is up only while the bell rings, and bites come sooner then', async () => {
    const { room, stand, water } = await join();
    room.send(ROOM.clock, { bell: true, light: 'pier' });
    stand(STAGE);
    const green = at(11.7, 11.2);
    await until(() =>
      [...room.state.lights.values()].some(({ x }) => x === Math.fround(spotOf('pier').x)),
    );
    expect(water(green.x, green.z)).toMatchObject({ habitat: 'sunken-green', past: false });
    expect(water(green.x, green.z)?.wait).toBeUndefined();
    room.send(ROOM.bell, { type: 'ring' });
    await until(() => water(green.x, green.z)?.past === true);
    expect(water(green.x, green.z)?.wait).toBe(CONTENT.bell.wait);
    await until(() => water(green.x, green.z)?.past === false);
    expect(water(green.x, green.z)?.wait).toBeUndefined();
  }, 15_000);

  it('is shortened by the light where it lies, and no more by the bell on top', async () => {
    const { room, stand, water } = await join();
    room.send(ROOM.clock, { bell: true, light: 'mound' });
    const { x, z, stand: from } = spotOf('mound');
    await until(() => [...room.state.lights.values()].some((light) => light.x === Math.fround(x)));
    expect([...room.state.lights.values()][0]?.words).toBe('before the shrine');
    expect(water(x, z, from)).toMatchObject({ light: true, shoal: false, wait: 0.6 });
    expect(water(x + 3, z, from)).toMatchObject({ light: false });
    stand(STAGE);
    room.send(ROOM.bell, { type: 'ring' });
    await until(() => water(x, z, from)?.past === true);
    expect(water(x, z, from)?.wait).toBe(0.6);
  });
});

describe('the great bell of a fish', () => {
  it('has the bell in the tower answer, for everybody, once it is landed', async () => {
    const [one, other] = [await join(), await join()];
    one.room.send(ROOM.clock, { bell: true });
    await pause(100);
    const landed = (fishId: string) =>
      one.inside.show(one.seat.id, {
        type: 'landed',
        fish: { fishId, grams: 1_500_000, size: 'normal' } as CaughtFish,
      });
    landed('oarfather');
    await pause(100);
    expect(other.bell).toEqual([]);
    landed('bourdon');
    await until(() => one.bell.length > 0 && other.bell.length > 0);
    expect(other.bell[0]).toMatchObject({ type: 'rung' });
  });
});

describe('the tale of the lantern', () => {
  it('can be told from end to end, and lights the bow before its last step', async () => {
    const { room, seat } = await join();
    const done: string[] = [];
    room.onMessage(ROOM.quest, (message: QuestMessage) => {
      if (message.type === 'step' || message.type === 'done') done.push(message.type);
      if (message.type === 'refused') done.push(message.problem);
    });
    const id = 'a-light-that-answers';
    const personAt = (who: string) => {
      const person = CONTENT.townsfolk.people.find((one) => one.id === who);
      if (!person) throw new Error(`No ${who}`);
      return { x: person.x, z: person.z };
    };
    const goTo = async (spot: { x: number; z: number }): Promise<void> => {
      room.send(ROOM.clock, { at: { x: spot.x, z: spot.z } });
      await until(() => Math.hypot(seat.placed.x - spot.x, seat.placed.z - spot.z) < 0.1);
    };
    const ask = async (request: QuestRequest, answer: string): Promise<void> => {
      const before = done.length;
      room.send(ROOM.quest, request);
      await until(() => done.length > before);
      expect(done.at(-1)).toBe(answer);
    };
    room.send(ROOM.clock, { give: { level: 20 } });
    // Morwen asks it of nobody who has not set foot on Coral Steps.
    await goTo(personAt('morwen'));
    await ask({ type: 'take', quest: id }, 'unknown');
    await goTo(personAt('ilo'));
    await goTo(personAt('morwen'));
    room.send(ROOM.quest, { type: 'take', quest: id });
    await until(() => [...seat.quests.taken].length === 1);
    // It is Keeper Ilo who has the lantern.
    await ask({ type: 'tell', quest: id }, 'away');
    await goTo(personAt('ilo'));
    await ask({ type: 'tell', quest: id }, 'step');

    // A boat has no light at its bow until the lantern has been lit.
    const dock = CONTENT.boatDocks.find(({ name }) => name === 'Tidelight Knoll');
    if (!dock) throw new Error('No dock on the Knoll');
    seat.bag.boats.add('rowboat');
    const bow = async (): Promise<boolean | undefined> => {
      await goTo(dock);
      room.send(ROOM.boat, { type: 'call', boatId: 'rowboat' });
      await until(() => room.state.boats.has(room.sessionId));
      const { x, z } = room.state.boats.get(room.sessionId) ?? dock;
      seat.placed = { ...seat.placed, x, z };
      room.send(ROOM.boat, { type: 'board', ownerId: room.sessionId });
      await until(() => seat.aboard !== undefined);
      await pause(120);
      const lit = room.state.boats.get(room.sessionId)?.lantern;
      room.send(ROOM.boat, { type: 'ashore' });
      await until(() => seat.aboard === undefined);
      return lit;
    };
    expect(await bow()).toBe(false);
    await goTo({ x: 178, z: -282.2 });
    await ask({ type: 'use', quest: id, spot: 'lamp' }, 'step');
    expect(await bow()).toBe(true);

    await goTo(personAt('wick'));
    await ask({ type: 'tell', quest: id }, 'done');
  }, 20_000);
});
