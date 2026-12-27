import { FLEETING, INSIDE_ROOMS, type Weather } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { doubtfulSpot, type MidwayMessage, type Pose, type QuestRecord } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Fleeting } from './Fleeting.ts';
import { Grove } from './Grove.ts';
import type { Seat } from './IslandRoom.ts';

const { wood, bowls, doubtful, bright } = FLEETING;
const HOUR = 3_600_000;
const isle = INSIDE_ROOMS.find(({ room }) => room.id === doubtful.room)?.sea ?? { x: 0, z: 0 };

interface Fish {
  id: string;
  fishId: string;
  favourite: boolean;
  shiny?: boolean;
}
interface Options {
  counted?: boolean;
  given?: string[];
  pay?: { coins: number; xp: number; bait?: { id: string; count: number } };
}

/** As much of a player as these parts of the room ask for. */
function player(id: string, bag: Fish[]) {
  const got = { coins: 0, xp: 0, bait: 0 };
  const seat = {
    id,
    placed: { x: 0, z: 0, facing: 0 },
    host: {
      busy: false,
      gainXp: (xp: number) => {
        got.xp += xp;
      },
    },
    bag: {
      get list() {
        return [...bag];
      },
      handOver: (ids: string[]) => {
        for (const gone of ids) {
          bag.splice(
            bag.findIndex((one) => one.id === gone),
            1,
          );
        }
      },
      refund: (coins: number) => {
        got.coins += coins;
      },
      keep: ({ bait }: { bait: { id: string; count: number } }) => {
        got.bait += bait.count;
        return { coins: 0, bait };
      },
    },
  } as unknown as Seat;
  const stand = (x: number, z: number) => Object.assign(seat.placed, { x, z });
  const busy = (is: boolean) => Object.assign(seat.host, { busy: is });
  return { seat, bag, got, stand, busy };
}

function room(fish: Fish[] = []) {
  const a = player('a', fish);
  const said: MidwayMessage[] = [];
  const writes: { record: QuestRecord; options: Options }[] = [];
  const did: string[] = [];
  const now = {
    ms: 0,
    seconds: 0,
    hour: 12,
    weather: 'clear' as Weather,
    day: 3,
    moonless: false,
    in: undefined as string | undefined,
  };
  const boats = new Map<string, { at: Pose }>();
  const store = {
    setQuest: (_: string, record: QuestRecord, options: Options) =>
      writes.push({ record, options }),
    caughtBait: () => undefined,
  };
  const around = {
    content: CONTENT,
    store: undefined,
    seats: () => [a.seat],
    isTrading: () => false,
    bagChanged: () => undefined,
    fleet: {
      of: (id: string) => boats.get(id),
      carry: (id: string, at: Pose) => boats.set(id, { at }),
    },
    send: (_: Seat, __: string, message: MidwayMessage) => said.push(message),
    write: (_: Seat, run: (to: typeof store, who: string) => void) => run(store, 'who'),
  } as unknown as Around;
  const grove = new Grove(around, wood, {
    now: () => now.ms,
    isIn: (x, z) => Math.hypot(x - wood.x, z - wood.z) < 28,
    hour: () => now.hour,
    gave: (_, count) => did.push(`let-go ${count}`),
    gotHat: () => did.push('hat'),
  });
  const fleeting = new Fleeting(around, FLEETING, {
    now: () => now.seconds,
    hour: () => now.hour,
    weather: () => now.weather,
    day: () => now.day,
    moonless: () => now.moonless,
    age: () => grove.age,
    roomOf: (seat) => (seat.aboard ? undefined : now.in),
    roomAt: (x, z) => (Math.hypot(x - isle.x, z - isle.z) < 30 ? doubtful.room : undefined),
    aboardOf: (id) => (a.seat.aboard?.ownerId === id ? [a.seat] : []),
    moved: () => did.push('moved'),
    board: (seat) => {
      did.push('boarded');
      seat.aboard = { ownerId: seat.id } as never;
    },
    putOut: () => {
      did.push('out');
      now.in = undefined;
    },
    did: (_, act) => did.push(act),
  });
  grove.arrived(a.seat);
  fleeting.arrived(a.seat);
  const last = (type: MidwayMessage['type']) => said.filter((one) => one.type === type).at(-1);
  return { a, grove, fleeting, now, boats, said, writes, did, last };
}

const fish = (fishId: string, n = 1, more: Partial<Fish> = {}): Fish[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${fishId}-${i}-${Object.keys(more)}`,
    fishId,
    favourite: false,
    ...more,
  }));

describe('the Overnight Wood in a room', () => {
  it('takes back its own fish, and none that are dear to anybody', () => {
    const { a, grove, writes, did, last } = room([
      ...fish('rootlet', 3),
      ...fish('ringcounter'),
      ...fish('next-year'),
      ...fish('barkfin', 1, { favourite: true }),
      ...fish('barkfin', 1, { shiny: true }),
      ...fish('perhapsling', 2),
    ]);
    expect(grove.letGo(a.seat)).toBe('away');
    a.stand(wood.root.x, wood.root.z + 2);
    expect(grove.letGo(a.seat)).toBeUndefined();
    // Three commons, and a rare one that is worth four.
    expect(a.bag.map(({ fishId }) => fishId).sort()).toEqual([
      'barkfin',
      'barkfin',
      'next-year',
      'perhapsling',
      'perhapsling',
    ]);
    expect(writes).toHaveLength(1);
    expect(writes[0]?.options).toMatchObject({ counted: true, pay: { xp: 7 * wood.xp } });
    expect(writes[0]?.options.given).toHaveLength(4);
    expect(last('given')).toMatchObject({ fish: 4, points: 7, mine: 7 });
    expect(did).toEqual(['let-go 4']);
    expect(grove.letGo(a.seat)).toBe('spare');
  });

  it('has somebody with a hat in it on a wicked night, and at no other time', () => {
    const { a, grove, now, did } = room();
    now.hour = 23;
    a.stand(wood.x, wood.z);
    grove.force(1);
    expect(grove.hat(a.seat)).toBe('away');
    grove.force(2);
    a.stand(wood.x + 60, wood.z);
    expect(grove.hat(a.seat)).toBe('away');
    a.stand(wood.x, wood.z);
    expect(grove.hat(a.seat)).toBeUndefined();
    now.hour = 12;
    expect(grove.hat(a.seat)).toBe('away');
    expect(did).toEqual(['hat']);
  });

  it('thanks each once for what they gave in all', () => {
    const { a, grove, writes, last } = room(fish('rootlet', 12));
    a.stand(wood.root.x, wood.root.z);
    grove.letGo(a.seat);
    expect(last('given')).toMatchObject({ mine: 12, thanks: 0 });
    expect(a.got.coins).toBe(wood.thanks[0]?.coins);
    a.bag.push(...fish('rootlet', 2));
    grove.letGo(a.seat);
    expect(a.got.coins).toBe(wood.thanks[0]?.coins);
    expect(writes.at(-1)?.record.count).toBe(14);
  });

  it('is in its next age once it has been given enough, and has stood for a while', async () => {
    const { a, grove, now } = room(fish('rootlet', wood.needs.least));
    now.ms = 1_000_000;
    grove.tick();
    a.stand(wood.root.x, wood.root.z);
    grove.letGo(a.seat);
    now.ms += 60_000;
    grove.tick();
    await Promise.resolve();
    expect(grove.age).toBe(0);
    now.ms += wood.lasts.least * HOUR;
    grove.tick();
    await Promise.resolve();
    expect(grove.age).toBe(1);
  });
});

describe('the rain bowls in a room', () => {
  it('fill while it rains, and stay full with the stopper in', () => {
    const { a, fleeting, now, did, last } = room();
    const [bowl] = bowls.bowls;
    a.stand(bowl?.x ?? 0, (bowl?.z ?? 0) + 2.5);
    const water = { area: bowls.area, habitat: bowls.habitat };
    const spot = { x: bowl?.x ?? 0, z: bowl?.z ?? 0 };
    fleeting.tick();
    expect(fleeting.stopper(a.seat)).toBe('dry');
    expect(fleeting.water(water, spot)).toBeUndefined();
    now.weather = 'rain';
    now.hour += bowls.fills;
    fleeting.tick();
    expect(fleeting.water(water, spot)).toEqual(water);
    expect(fleeting.stopper(a.seat)).toBeUndefined();
    expect(fleeting.stopper(a.seat)).toBe('stopped');
    expect(did).toEqual(['stopper']);
    now.weather = 'clear';
    for (let i = 0; i < 4; i++) {
      now.hour += 1;
      fleeting.tick();
    }
    const told = last('bowls');
    expect(told?.type === 'bowls' && told.bowls.map(({ level }) => level > 0)).toEqual([
      true,
      false,
      false,
    ]);
  });
});

describe('Doubtful Isle in a room', () => {
  const night = { hour: 22, weather: 'fog' as Weather };
  const spot = doubtfulSpot(doubtful, 3);

  it('takes a boat in and lets it out the way it sails, never with a fish on', () => {
    const { a, fleeting, now, boats, last } = room();
    a.seat.aboard = { ownerId: 'a' } as never;
    boats.set('a', { at: { ...spot, facing: 0 } });
    expect(fleeting.sailed(a.seat)).toBe(false);
    Object.assign(now, night);
    a.busy(true);
    expect(fleeting.sailed(a.seat)).toBe(false);
    a.busy(false);
    expect(fleeting.sailed(a.seat)).toBe(true);
    expect(last('doubtful')).toMatchObject({ did: 'in' });
    const at = boats.get('a')?.at;
    expect(at?.z).toBeCloseTo(isle.z + doubtful.arrives.z);
    // An old word of its page of where it was at sea is not listened to.
    expect(fleeting.isOld('a', { ...spot, facing: 0 })).toBe(true);
    expect(fleeting.sailed(a.seat)).toBe(false);
    boats.set('a', { at: { x: isle.x + doubtful.leaves + 1, z: isle.z, facing: Math.PI / 2 } });
    expect(fleeting.sailed(a.seat)).toBe(true);
    expect(boats.get('a')?.at.x).toBeCloseTo(spot.x + doubtful.outside);
    expect(fleeting.sailed(a.seat)).toBe(false);
  });

  it('warns before the morning, and then sets everybody down with their boat', () => {
    const { a, fleeting, now, boats, did, said } = room();
    Object.assign(now, night, { hour: 5.5, in: doubtful.room });
    boats.set('a', { at: { x: isle.x, z: isle.z + 15, facing: 0 } });
    fleeting.tick();
    fleeting.tick();
    expect(said.filter((one) => one.type === 'doubtful')).toEqual([
      { type: 'doubtful', did: 'warns' },
    ]);
    now.hour = 6;
    a.busy(true);
    fleeting.tick();
    expect(did).toEqual([]);
    a.busy(false);
    fleeting.tick();
    expect(did).toEqual(['boarded', 'moved']);
    expect(boats.get('a')?.at.z).toBeCloseTo(spot.z + doubtful.outside);
    expect(said.at(-1)).toEqual({ type: 'doubtful', did: 'gone' });
  });

  it('puts whoever has no boat out by the gate', () => {
    const { fleeting, now, did } = room();
    Object.assign(now, { in: doubtful.room });
    fleeting.tick();
    fleeting.tick();
    expect(did).toEqual(['out']);
  });

  it('answers a fish on the plate the next night, once', () => {
    const { a, fleeting, now, writes, last } = room([
      ...fish('rootlet'),
      ...fish('smudge'),
      ...fish('smudge', 1, { favourite: true }),
    ]);
    expect(fleeting.plate(a.seat)).toBe('away');
    a.stand(isle.x + doubtful.plate.x, isle.z + doubtful.plate.z + 1);
    expect(fleeting.plate(a.seat)).toBeUndefined();
    expect(last('plate')).toEqual({ type: 'plate', state: 'left', laid: 'smudge' });
    expect(fleeting.plate(a.seat)).toBe('full');
    now.day += 1;
    expect(fleeting.plate(a.seat)).toBeUndefined();
    expect(last('plate')).toEqual({ type: 'plate', state: 'empty', took: 0 });
    expect(a.got.coins).toBe(doubtful.answers[0]?.coins);
    // Every write counts more than the one before it, so that none is paid twice.
    expect(writes.map(({ record }) => record.count)).toEqual([1, 2]);
    expect(writes.every(({ options }) => options.counted)).toBe(true);
    fleeting.plate(a.seat);
    expect(a.bag.map(({ favourite }) => favourite)).toEqual([true]);
    expect(fleeting.plate(a.seat)).toBe('full');
  });
});

it('Brightfoot sets everybody down when the rainbow goes, once their fish is landed', () => {
  const { a, fleeting, now, did, said } = room();
  Object.assign(now, { in: bright.room, weather: 'rainbow' });
  fleeting.tick();
  now.weather = 'clear';
  a.busy(true);
  fleeting.tick();
  expect(did).toEqual([]);
  a.busy(false);
  fleeting.tick();
  expect(did).toEqual(['out']);
  expect(said.at(-1)).toEqual({ type: 'faded' });
});
