import { INSIDE_ROOMS } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  GOLD_RECORD,
  type MidwayMessage,
  type Pose,
  type QuestRecord,
  SCALES_RECORD,
} from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Enough } from './Enough.ts';
import type { Seat } from './IslandRoom.ts';

const { enough: rules, grab } = CONTENT;
const { haze, scales, corners } = rules;
const isle = INSIDE_ROOMS.find(({ room }) => room.id === rules.room)?.sea ?? { x: 0, z: 0 };
const ALL = corners.map(({ id }) => id);

interface Fish {
  id: string;
  fishId: string;
  favourite: boolean;
}
interface Options {
  given?: string[];
  pay?: { coins: number; xp: number; bait?: { id: string; count: number } };
}

function player(id: string, bag: Fish[] = []) {
  const got = { xp: 0, coins: 0, bait: 0 };
  const seat = {
    id,
    placed: { x: 0, z: 0, facing: 0 },
    aboard: undefined as unknown,
    host: {
      busy: false,
      level: 200,
      gainXp: (xp: number) => {
        got.xp += xp;
      },
    },
    bag: {
      get list() {
        return [...bag];
      },
      handOver: (ids: string[]) => {
        for (const gone of ids)
          bag.splice(
            bag.findIndex((one) => one.id === gone),
            1,
          );
      },
      keep: ({ coins, bait }: { coins: number; bait: { id: string; count: number } }) => {
        got.coins += coins;
        got.bait += bait.count;
        return { coins, bait };
      },
    },
  };
  return { seat: seat as unknown as Seat, raw: seat, bag, got };
}

function room(fish: Fish[] = []) {
  const a = player('a', fish);
  const b = player('b');
  const said: { to: string; message: MidwayMessage }[] = [];
  const writes: { record: QuestRecord; options?: Options }[] = [];
  const now = {
    seconds: 0,
    wall: Date.UTC(2026, 11, 27, 12),
    seed: 1,
    trading: false,
    weighed: 0,
    asked: false,
  };
  const boats = new Map<string, { at: Pose }>();
  let aboard = [a.seat];
  const store = {
    setQuest: (_: string, record: QuestRecord, options?: Options) =>
      writes.push({ record, ...(options && { options }) }),
  };
  const around = {
    content: CONTENT,
    isTrading: () => now.trading,
    stands: ({ placed }: Seat, at: { x: number; z: number }, reach: number) =>
      Math.hypot(placed.x - at.x, placed.z - at.z) <= reach,
    bagChanged: () => undefined,
    fleet: {
      of: (id: string) => boats.get(id),
      carry: (id: string, at: Pose) => boats.set(id, { at }),
    },
    send: ({ id }: Seat, _: string, message: MidwayMessage) => said.push({ to: id, message }),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  } as unknown as Around;
  const enough = new Enough(around, {
    now: () => now.seconds,
    wall: () => now.wall,
    seed: () => now.seed++,
    roomAt: (x, z) => (Math.hypot(x - isle.x, z - isle.z) < 46 ? rules.room : undefined),
    aboardOf: () => aboard,
    moved: () => undefined,
    hour: () => ({ xp: 6000 }),
    asked: () => now.asked,
    weighed: () => {
      now.weighed += 1;
    },
  });
  enough.arrived(a.seat);
  enough.arrived(b.seat);
  const stand = ({ raw }: ReturnType<typeof player>, x: number, z: number) =>
    Object.assign(raw.placed, { x, z });
  const crew = (...all: Seat[]) => {
    aboard = all;
  };
  const at = (pose: Pose) => boats.set('a', { at: pose });
  const hazeSaid = (to: string) =>
    said.flatMap(({ to: who, message }) =>
      who === to && message.type === 'haze' ? [message] : [],
    );
  return { a, b, said, writes, now, boats, enough, stand, crew, at, hazeSaid };
}

const INTO: Pose = { x: haze.x + 3, z: haze.z, facing: 0 };

describe('the corners', () => {
  it('come with what a player does, and are kept', () => {
    const { a, enough, writes } = room();
    for (let i = 0; i < 10; i++) enough.happened(a.seat, { type: 'paid' });
    const last = writes.at(-1)?.record;
    expect(last?.quest).toBe(GOLD_RECORD);
    expect(last?.found).toEqual(['c:job']);
    // Once it is found nothing more is counted or written.
    const { length } = writes;
    enough.happened(a.seat, { type: 'paid' });
    expect(writes).toHaveLength(length);
  });

  it('wait for a late player', () => {
    const { a, enough, writes } = room();
    Object.assign(a.raw.host, { level: rules.level - 1 });
    for (let i = 0; i < 10; i++) enough.happened(a.seat, { type: 'paid' });
    expect(writes).toHaveLength(0);
  });

  it('are found under the chair only by standing there, and once', () => {
    const { a, enough, stand } = room();
    expect(enough.look(a.seat)).toBe('away');
    const chair = corners.find(({ from }) => from.by === 'look')?.from;
    if (chair?.by !== 'look') throw new Error('No chair');
    stand(a, chair.x, chair.z);
    expect(enough.look(a.seat)).toBeUndefined();
    expect(enough.look(a.seat)).toBe('bare');
  });

  it('are laid only at the table, and only all five', () => {
    const { a, enough, stand } = room();
    enough.force(a.seat, ALL);
    expect(enough.lay(a.seat)).toBe('away');
    stand(a, grab.table.x, grab.table.z);
    enough.force(a.seat, ALL.slice(1));
    expect(enough.lay(a.seat)).toBe('few');
    enough.force(a.seat, ALL);
    expect(enough.lay(a.seat)).toBeUndefined();
    expect(enough.hasMap(a.seat)).toBe(true);
  });
});

describe('the haze', () => {
  it('turns back a boat without the laid map, also one with all five corners loose', () => {
    const { a, enough, at, boats, hazeSaid } = room();
    enough.force(a.seat, ALL);
    at(INTO);
    expect(enough.sailed(a.seat)).toBe(true);
    const { x = 0, z = 0 } = boats.get('a')?.at ?? {};
    expect(Math.hypot(x - haze.x, z - haze.z)).toBeCloseTo(haze.outside);
    expect(hazeSaid('a')).toEqual([{ type: 'haze', did: 'turned' }]);
  });

  it('lets a whole boat in by the map of one aboard, whoever that is', () => {
    const { a, b, enough, at, crew, boats, hazeSaid } = room();
    enough.force(b.seat, 'laid');
    crew(a.seat, b.seat);
    at(INTO);
    expect(enough.sailed(a.seat)).toBe(true);
    const { x = 0, z = 0 } = boats.get('a')?.at ?? {};
    expect(Math.hypot(x - isle.x, z - isle.z)).toBeLessThan(46);
    expect(hazeSaid('a')).toEqual([{ type: 'haze', did: 'in', guest: true }]);
    expect(hazeSaid('b')).toEqual([{ type: 'haze', did: 'in' }]);
  });

  it('lets a guest out alone, and not in again', () => {
    const { a, enough, at, hazeSaid } = room();
    at({ x: isle.x, z: isle.z + rules.leaves + 1, facing: 0 });
    expect(enough.sailed(a.seat)).toBe(true);
    expect(enough.sailed(a.seat)).toBe(false);
    at(INTO);
    enough.sailed(a.seat);
    expect(hazeSaid('a').map(({ did }) => did)).toEqual(['out', 'turned']);
  });

  it('waits while somebody aboard has a fish on', () => {
    const { a, enough, at } = room();
    Object.assign(a.raw.host, { busy: true });
    at(INTO);
    expect(enough.sailed(a.seat)).toBe(false);
  });

  it('does not heed a page that still speaks of the sea', () => {
    const { a, enough, at, now } = room();
    enough.force(a.seat, 'laid');
    at(INTO);
    enough.sailed(a.seat);
    expect(enough.isOld('a', INTO)).toBe(true);
    now.seconds += 10;
    expect(enough.isOld('a', INTO)).toBe(false);
  });
});

describe('the scales', () => {
  const plain = (id: string, fishId = 'grey-comfort'): Fish => ({ id, fishId, favourite: false });
  const onIsle = (fish: Fish[]) => {
    const all = room(fish);
    all.stand(all.a, isle.x + scales.x, isle.z + scales.z);
    return all;
  };

  it('take a plain fish and pay XP, never a coin', () => {
    const { a, enough, writes, now } = onIsle([plain('f1')]);
    expect(enough.weigh(a.seat, 'f1')).toBeUndefined();
    expect(a.bag).toHaveLength(0);
    expect(a.got.xp).toBeGreaterThan(0);
    const last = writes.at(-1);
    expect(last?.record.quest).toBe(SCALES_RECORD);
    expect(last?.options?.given).toEqual(['f1']);
    expect(last?.options?.pay).toEqual({ coins: 0, xp: a.got.xp });
    expect(now.weighed).toBe(1);
  });

  it('hand back gold, a favourite, and what is not there', () => {
    const { a, enough } = onIsle([
      plain('gold', 'heavy-purse'),
      { ...plain('kept'), favourite: true },
    ]);
    for (const id of ['gold', 'kept', 'nothing']) expect(enough.weigh(a.seat, id)).toBe('spare');
    expect(a.bag).toHaveLength(2);
    expect(a.got.xp).toBe(0);
  });

  it('open their drawer once a day', () => {
    const { a, enough, now } = onIsle([1, 2, 3, 4, 5].map((i) => plain(`f${i}`)));
    for (const id of ['f1', 'f2', 'f3']) expect(enough.weigh(a.seat, id)).toBeUndefined();
    expect(a.got.bait).toBe(scales.drawer.bait.count);
    expect(a.got.coins).toBe(0);
    expect(enough.weigh(a.seat, 'f4')).toBe('enough');
    now.wall += 24 * 3_600_000;
    expect(enough.weigh(a.seat, 'f4')).toBeUndefined();
  });

  it('take what an errand asks for when they are down for today, and pay nothing for it', () => {
    const { a, enough, now } = onIsle([
      plain('heavy', 'quite-enough'),
      plain('f1'),
      plain('gold', 'heavy-purse'),
    ]);
    expect(enough.weigh(a.seat, 'heavy')).toBeUndefined();
    const { xp, bait } = a.got;
    expect(enough.weigh(a.seat, 'f1')).toBe('enough');
    now.asked = true;
    expect(enough.weigh(a.seat, 'gold')).toBe('spare');
    expect(enough.weigh(a.seat, 'f1')).toBeUndefined();
    expect(a.got).toMatchObject({ xp, bait, coins: 0 });
    expect(now.weighed).toBe(2);
    expect(a.bag).toHaveLength(1);
  });

  it('are out of reach from afar and in the middle of a trade', () => {
    const { a, enough, now, stand } = onIsle([plain('f1')]);
    now.trading = true;
    expect(enough.weigh(a.seat, 'f1')).toBe('trading');
    now.trading = false;
    stand(a, isle.x, isle.z - 10);
    expect(enough.weigh(a.seat, 'f1')).toBe('away');
  });
});
