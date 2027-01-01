import { matchMaker } from '@colyseus/core';
import { Client, type Room } from '@colyseus/sdk';
import {
  HIDDEN_PLACES,
  LOOKS,
  PAST_FOLK,
  PUZZLES,
  placeNamed,
  QUESTS,
  ROOM_BELOW,
  SEA,
  SEA_MAP,
  WORLD_RULES,
} from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  type BellMessage,
  type Move,
  openWays,
  type QuestMessage,
  type QuestRecord,
  type QuestRequest,
  ROOM,
  ROOM_NAME,
  WalkMap,
  xpToReach,
} from '@fishly/shared';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { type GameServer, startGameServer } from '../gameServer.ts';
import { islandSettings } from './IslandRoom.ts';
import type { IslandState } from './IslandState.ts';

/** The spirit bell through real room connections, ringing for seconds instead of minutes. */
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
const BY_BELL = openWays(SEA_MAP.ways, { bell: true, quests: [], puzzles: [] });
const present = new WalkMap(SEA_MAP);
const past = present.with(BY_BELL);

interface Inside {
  placed: Move & { at: number };
  firm?: { x: number; z: number };
  onPast?: true;
}

async function join() {
  const room = await new Client(endpoint).joinOrCreate<IslandState>(ROOM_NAME, {
    look: LOOKS.starting,
  });
  joined.push(room);
  const bell: BellMessage[] = [];
  const moves: Move[] = [];
  room.onMessage(ROOM.bell, (message: BellMessage) => bell.push(message));
  room.onMessage(ROOM.move, (message: Move) => moves.push(message));
  await until(() => room.state.players?.has(room.sessionId));
  const local = matchMaker.getLocalRoomById(room.roomId) as unknown as {
    seats: Map<string, Inside>;
  };
  const seat = (): Inside => {
    const found = local.seats.get(room.sessionId);
    if (!found) throw new Error('No seat');
    return found;
  };
  const stand = (spot: { x: number; z: number }): void => {
    seat().placed = { ...spot, facing: 0, at: performance.now() };
    seat().firm = spot;
  };
  /** Walks straight to a spot, as a page would tell of it. */
  const walk = async (to: { x: number; z: number }): Promise<void> => {
    const from = { ...seat().placed };
    const far = Math.hypot(to.x - from.x, to.z - from.z);
    const steps = Math.ceil(far / (WORLD_RULES.walkSpeed * 0.3));
    for (let i = 1; i <= steps; i++) {
      const spot = {
        x: from.x + ((to.x - from.x) * i) / steps,
        z: from.z + ((to.z - from.z) * i) / steps,
      };
      room.send(ROOM.move, { ...spot, facing: 0 });
      await pause(50);
    }
    await pause(60);
  };
  return {
    room,
    bell,
    moves,
    seat,
    stand,
    walk,
    ring: () => room.send(ROOM.bell, { type: 'ring' }),
  };
}

describe('the streets of the past', () => {
  it('are there only while the bell rings, and never for a line or a boat', () => {
    const street = at(22.7, 5.6);
    expect(past.fits(street.x, street.z)).toBe(true);
    expect(present.fits(street.x, street.z)).toBe(false);
    expect(present.waterAt(street.x, street.z)?.area).toBe('mistmere-fen');
    // Every way is one the map knows, and only the gate, the ledges of the Bellows, Turnturtle, the planks of
    // Seven Alone, the pools of the Sunken Choir, the bridges of the Dangles, the stairs of Ebb Street, the
    // hedges of the Unmoved, the stairs of Duskquill that swing and the streets there are.
    const isOther = (id: string) =>
      ['fen-gate', CONTENT.breath.way, 'turtle-up'].includes(id) ||
      /^(seven|song|bridge|quarry|ebb|unmoved|swing)-/.test(id);
    expect(BY_BELL).toEqual(SEA_MAP.ways?.map(({ id }) => id).filter((id) => !isOther(id)));
  });

  it('lead where the present does not, and shorten the way to the shrine', () => {
    const far = (map: WalkMap, to: { x: number; z: number }): number | undefined => {
      const way = map.route(STAGE, to, 0.35, 70);
      if (!way) return undefined;
      let [length, last] = [0, STAGE];
      for (const spot of way) {
        length += Math.hypot(spot.x - last.x, spot.z - last.z);
        last = spot;
      }
      return length;
    };
    for (const [x, z] of [
      [13.2, -21.4],
      [25, 3.4],
      [-8, 54.4],
    ] as const) {
      expect(far(present, at(x, z))).toBeUndefined();
      expect(far(past, at(x, z))).toBeGreaterThan(5);
    }
    const shrine = at(5.6, 1.3);
    expect(far(past, shrine)).toBeLessThan((far(present, shrine) ?? 0) * 0.55);
  });

  it('open the gate only for an awake Ithmere or whoever finished the quest', () => {
    const lair = at(-13, -13);
    const before = at(-3, -3);
    const goes = (open: Partial<Parameters<typeof openWays>[1]>) =>
      present
        .with(openWays(SEA_MAP.ways, { bell: false, quests: [], puzzles: [], ...open }))
        .route(before, lair, 0.35, 30) !== undefined;
    expect(goes({})).toBe(false);
    expect(goes({ bell: true })).toBe(false);
    expect(goes({ awake: 'ithmere' })).toBe(true);
    expect(goes({ quests: ['the-second-bell'] })).toBe(true);
  });
});

describe('ringing the bell', () => {
  it('is heard by everybody, also by whoever joins later, and rests after it', async () => {
    const [one, other] = [await join(), await join()];
    one.ring();
    await until(() => one.bell.length === 1);
    expect(one.bell[0]).toEqual({ type: 'refused', problem: 'away' });
    one.stand(STAGE);
    one.ring();
    await until(() => other.bell.length === 1);
    expect(other.bell[0]).toMatchObject({
      type: 'rung',
      by: one.room.state.players.get(one.room.sessionId)?.name,
    });
    other.stand(STAGE);
    other.ring();
    await until(() => other.bell.length === 2);
    expect(other.bell[1]).toEqual({ type: 'refused', problem: 'rests' });
    await pause(400);
    const late = await join();
    await until(() => late.bell.length === 1);
    expect(late.bell[0]).toMatchObject({ type: 'rung' });
    expect((late.bell[0] as { ago: number }).ago).toBeGreaterThan(0.3);
  });

  it('holds whoever walks on a street, and puts them back where they last stood firm', async () => {
    const player = await join();
    player.room.send(ROOM.clock, { bell: true });
    player.stand(STAGE);
    // Without the bell there is only water there.
    await player.walk(at(20.6, 7.7));
    expect(present.fits(player.seat().placed.x, player.seat().placed.z, 0.15)).toBe(true);
    player.stand(STAGE);
    player.ring();
    await until(() => player.bell.some(({ type }) => type === 'rung'));
    player.stand(at(19.4, 9.4));
    await player.walk(at(22, 6.3));
    expect(player.seat().placed.x).toBeCloseTo(at(22, 6.3).x, 1);
    expect(player.seat().onPast).toBe(true);
    await until(() => player.bell.some(({ type }) => type === 'sank'));
    const { placed } = player.seat();
    expect(present.fits(placed.x, placed.z, 0.15)).toBe(true);
    expect(Math.hypot(placed.x - at(19.4, 9.4).x, placed.z - at(19.4, 9.4).z)).toBeLessThan(1.5);
    expect(player.moves.at(-1)).toMatchObject({ x: placed.x, z: placed.z });
  }, 15_000);

  it('leaves whoever is in the yard there, until they call the punt', async () => {
    const player = await join();
    const yard = at(13.2, -21.4);
    player.stand(yard);
    player.room.send(ROOM.move, { ...yard, facing: 1 });
    await pause(1500);
    expect(player.seat().placed.x).toBeCloseTo(yard.x, 2);
    player.room.send(ROOM.bell, { type: 'punt' });
    await until(() => player.moves.length > 0);
    expect(player.seat().placed.x).toBeCloseTo(at(19.2, -12.7).x, 1);
    // From anywhere else no punt comes.
    player.stand(STAGE);
    player.room.send(ROOM.bell, { type: 'punt' });
    await pause(200);
    expect(player.seat().placed.x).toBeCloseTo(STAGE.x, 2);
  });
});

describe('quests that wait for the bell', () => {
  /** Whether somebody from the ringing stage can stand within reach of a spot. */
  const comes = (map: WalkMap, spot: { x: number; z: number; reach: number }): boolean => {
    for (let i = 0; i < 24; i++) {
      const far = spot.reach * 0.85 * (i < 12 ? 1 : 0.5);
      const angle = (i * Math.PI) / 6;
      const to = { x: spot.x + Math.sin(angle) * far, z: spot.z + Math.cos(angle) * far };
      if (map.fits(to.x, to.z) && map.route(STAGE, to, 0.35, 70)) return true;
    }
    return false;
  };

  /** Rooms are walked by the tests of the insides (`insides.test.ts` in shared). */
  const isOut = ({ z }: { z: number }): boolean => z < 1000;

  it('can be done on foot, with the bell where they need it and without it where not', () => {
    const [cook] = PAST_FOLK;
    if (!cook) throw new Error('No cook');
    expect(comes(past, cook)).toBe(true);
    expect(comes(present, cook)).toBe(false);
    for (const { id, giver, steps } of QUESTS) {
      if (!['emlyn', 'wick', 'jory', 'posset', 'dorrit', 'agnes'].includes(giver)) continue;
      for (const { task } of steps) {
        const spots =
          task.by === 'find'
            ? task.spots.map((spot) => ({ ...spot, reach: task.reach }))
            : task.by === 'visit' && !task.afloat
              ? [task]
              : [];
        const bell = 'bell' in task && task.bell !== undefined;
        for (const spot of spots.filter(isOut)) {
          expect(comes(bell ? past : present, spot), id).toBe(true);
        }
      }
    }
    for (const { id, reach, pieces } of PUZZLES) {
      if (id !== 'five-sunk-lamps' && id !== 'lights-out') continue;
      for (const piece of pieces) {
        expect(comes(present, { ...piece, reach }), `${id} ${piece.id}`).toBe(true);
      }
    }
  });

  it('has a way to every hidden place, and one on from where any of them leads', () => {
    const only = ['bell-yard', 'supper-loft', 'water-house'];
    for (const place of HIDDEN_PLACES.filter(({ island }) => island === 'mistmere-fen')) {
      if (place.leads) expect(comes(present, { ...place.leads, reach: 0.4 }), place.id).toBe(true);
      if (!isOut(place)) continue;
      const needsBell = only.includes(place.id);
      expect(comes(present, place), place.id).toBe(!needsBell);
      expect(comes(past, place), place.id).toBe(true);
    }
  });

  it('give nothing while it is silent', async () => {
    const page = await join();
    const heard: QuestMessage[] = [];
    page.room.onMessage(ROOM.quest, (message: QuestMessage) => heard.push(message));
    const { quests } = page.seat() as unknown as {
      quests: { records: Map<string, QuestRecord> };
    };
    const quest = 'the-second-bell';
    quests.records.set(quest, { quest, step: 1, count: 0, found: [], done: false });
    const ask: QuestRequest = { type: 'use', quest, spot: 'chair' };
    const problem = () => heard.flatMap((m) => (m.type === 'refused' ? [m.problem] : []));

    page.stand(at(25, 3.6));
    page.room.send(ROOM.quest, ask);
    await until(() => problem().length === 1);
    expect(problem()).toEqual(['bell']);

    // Once the bell has rested, since a test before may have rung it.
    await pause((RINGS + 1.5) * 1000);
    page.stand(STAGE);
    page.ring();
    await until(() => page.bell.some(({ type }) => type === 'rung'));
    page.stand(at(25, 3.6));
    page.room.send(ROOM.quest, ask);
    await until(() => quests.records.get(quest)?.step === 2);
  }, 20_000);

  it('finds a hidden place once, pays what lies in it, and leads on from the well', async () => {
    const page = await join();
    const heard: QuestMessage[] = [];
    page.room.onMessage(ROOM.quest, (message: QuestMessage) => heard.push(message));
    const spotOf = (id: string) => {
      const place = HIDDEN_PLACES.find((one) => one.id === id);
      if (!place) throw new Error(`No ${id}`);
      return place;
    };
    const press = (place: string) => page.room.send(ROOM.quest, { type: 'place', place });
    const told = (id: string) =>
      heard.flatMap((m) => (m.type === 'place' && m.place === id ? [m] : []));

    // Too far off, nothing is found.
    page.stand(STAGE);
    press('still-reeds');
    await until(() => heard.some((m) => m.type === 'refused' && m.problem === 'away'));
    page.stand(spotOf('still-reeds'));
    press('still-reeds');
    await until(() => told('still-reeds').length === 1);
    expect(told('still-reeds')[0]).toMatchObject({ found: true, coins: 3000 });
    press('still-reeds');
    await until(() => told('still-reeds').length === 2);
    expect(told('still-reeds')[1]).toMatchObject({ found: false, coins: 0 });

    // The shrine's lamp wants the flame of the lantern.
    page.stand(spotOf('dark-shrine'));
    press('dark-shrine');
    await until(() => heard.some((m) => m.type === 'refused' && m.problem === 'light'));

    const well = spotOf('humming-well');
    page.stand(well);
    press('humming-well');
    await until(() => told('humming-well').length === 1);
    expect(page.seat().placed).toMatchObject({ x: well.leads?.x, z: well.leads?.z });
    const places = heard.flatMap((m) => (m.type === 'quests' ? [m.places] : [])).at(-1);
    expect(places).toEqual(['still-reeds', 'humming-well']);

    // Its title may be worn now, and the one for all of them not yet.
    const title = () => page.room.state.players.get(page.room.sessionId)?.title;
    page.room.send(ROOM.book, { type: 'title', title: 'knows-the-way' });
    page.room.send(ROOM.book, { type: 'title', title: 'sooty' });
    await until(() => title() === 'sooty');
  }, 20_000);
});

describe('the long riddle over every island', () => {
  const riddle = QUESTS.find(({ id }) => id === 'a-step-down');
  if (!riddle) throw new Error('No riddle');

  it('has only spots that can be walked to from where a boat lands', () => {
    const docks = CONTENT.boatDocks;
    const near = (x: number, z: number) =>
      [...docks].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
    /** Whether some spot within reach can be walked to from a dock of the same island. */
    const comes = (map: WalkMap, x: number, z: number, reach: number): boolean => {
      for (const dock of near(x, z).slice(0, 2)) {
        for (let i = 0; i < 16; i++) {
          const far = reach * 0.85 * (i < 8 ? 1 : 0.4);
          const to = {
            x: x + Math.sin((i * Math.PI) / 4) * far,
            z: z + Math.cos((i * Math.PI) / 4) * far,
          };
          if (map.fits(to.x, to.z) && map.route(dock, to, 0.35, 120)) return true;
        }
      }
      return false;
    };
    const { starts } = riddle;
    if (!starts) throw new Error('It begins nowhere');
    expect(comes(present, starts.x, starts.z, starts.reach)).toBe(true);
    for (const { goal, task } of riddle.steps) {
      const map = 'bell' in task && task.bell !== undefined ? past : present;
      if (task.by === 'visit') expect(comes(map, task.x, task.z, task.reach), goal).toBe(true);
      if (task.by !== 'find') continue;
      for (const { x, z } of task.spots) expect(comes(map, x, z, task.reach), goal).toBe(true);
    }
  }, 40_000);

  it('leads down into a room with a pool, walls all round and a way back', () => {
    const [down, up] = CONTENT.passages;
    if (!down || !up) throw new Error('No passages');
    expect(present.fits(down.to.x, down.to.z)).toBe(true);
    expect(present.fits(up.to.x, up.to.z)).toBe(true);
    // Round the pool on foot, and back to the stairs.
    const across = { x: ROOM_BELOW.x, z: ROOM_BELOW.z - 10.5 };
    expect(present.route(down.to, across, 0.35, 60)).toBeDefined();
    expect(comesTo(present, down.to, up)).toBe(true);
    // Out over the rock there is nowhere to go, and nothing to fish.
    expect(
      present.route(down.to, { x: ROOM_BELOW.x + 20, z: ROOM_BELOW.z }, 0.35, 60),
    ).toBeUndefined();
    expect(present.waterAt(ROOM_BELOW.x, ROOM_BELOW.z)).toEqual({
      area: 'room-below',
      habitat: 'still-water',
    });
    expect(present.waterAt(ROOM_BELOW.x + 20, ROOM_BELOW.z)).toBeUndefined();
  });

  const comesTo = (
    map: WalkMap,
    from: { x: number; z: number },
    { x, z, reach }: { x: number; z: number; reach: number },
  ): boolean =>
    [0, 1, 2, 3, 4, 5, 6, 7].some((i) => {
      const to = {
        x: x + Math.sin((i * Math.PI) / 4) * reach * 0.8,
        z: z + Math.cos((i * Math.PI) / 4) * reach * 0.8,
      };
      return map.fits(to.x, to.z) && map.route(from, to, 0.35, 60) !== undefined;
    });

  it('begins on the bridge, costs its coin, and opens the way down for whoever is done', async () => {
    const page = await join();
    const heard: QuestMessage[] = [];
    page.room.onMessage(ROOM.quest, (message: QuestMessage) => heard.push(message));
    const { quests, bag, host } = page.seat() as unknown as {
      quests: { records: Map<string, QuestRecord> };
      bag: { coinsHeld: number; owns(rodId: string): boolean };
      host: { gainXp(xp: number): void };
    };
    // It speaks to nobody below the level of the lamp it ends with.
    host.gainXp(xpToReach(riddle.needs?.level ?? 1, CONTENT.levels));
    const record = (quest: string, step: number, done = false): void => {
      quests.records.set(quest, { quest, step, count: 0, found: [], done });
    };
    for (const id of riddle.needs?.quests ?? []) record(id, 9, true);
    page.room.send(ROOM.clock, { hour: 23, paused: true });
    page.stand(riddle.starts ?? STAGE);
    await until(() => quests.records.has(riddle.id));

    const pay = riddle.steps.findIndex(({ task }) => task.by === 'talk');
    const tamsin = CONTENT.townsfolk.people.find(({ id }) => id === 'tamsin');
    if (!tamsin) throw new Error('No Tamsin');
    record(riddle.id, pay);
    bag.coinsHeld = 0;
    page.stand(tamsin);
    page.room.send(ROOM.quest, { type: 'tell', quest: riddle.id });
    await until(() => heard.some((m) => m.type === 'refused' && m.problem === 'coins'));
    bag.coinsHeld = 5;
    page.room.send(ROOM.quest, { type: 'tell', quest: riddle.id });
    await until(() => quests.records.get(riddle.id)?.step === pay + 1);
    expect(bag.coinsHeld).toBe(4);

    // The end, at the pond by night: the rod, and the stairs.
    const [down] = CONTENT.passages;
    if (!down) throw new Error('No way down');
    record(riddle.id, riddle.steps.length - 1);
    page.stand(down);
    page.room.send(ROOM.quest, { type: 'passage', passage: down.id });
    await until(() => heard.some((m) => m.type === 'refused' && m.problem === 'unknown'));
    expect(bag.owns('tenth-lamp-rod')).toBe(false);
    page.room.send(ROOM.quest, { type: 'use', quest: riddle.id, spot: 'pond' });
    await until(() => quests.records.get(riddle.id)?.done === true);
    expect(bag.owns('tenth-lamp-rod')).toBe(true);
    page.room.send(ROOM.quest, { type: 'passage', passage: down.id });
    await until(() => page.seat().placed.z > 1000);
  }, 30_000);
});
