import { LISTENERS, TURNABOUT } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { createRandom, type MidwayMessage, WalkMap } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Gracefall } from './Gracefall.ts';
import type { Seat } from './IslandRoom.ts';

const sea = new WalkMap(SEA_MAP);
const { x, z, count, cell, keeps } = TURNABOUT;
const half = (count * cell) / 2;

/** One room with these people in it, whose clocks go as the test says. */
function room(...people: { id: string; x: number; z: number }[]) {
  const seats = people.map(({ id, ...at }) => ({ id, placed: { ...at } }) as unknown as Seat);
  const heard: { to: string; message: MidwayMessage }[] = [];
  const clock = { now: 0, day: 8 };
  const around = {
    seats: () => seats,
    send: ({ id }: Seat, _: string, message: MidwayMessage) => heard.push({ to: id, message }),
  } as unknown as Around;
  const random = createRandom(11);
  const palace = new Gracefall(around, {
    now: () => clock.now,
    day: () => clock.day,
    roll: random,
  });
  const of = (type: MidwayMessage['type']) => heard.filter(({ message }) => message.type === type);
  return { palace, seats, clock, heard, of };
}

const walkTo = (seat: Seat | undefined, spot: { x: number; z: number }): void => {
  if (seat) Object.assign(seat.placed, spot);
};

describe('the Turnabout in a room', () => {
  it('lets whoever is in it keep their hedges at the change of the day, and nobody else', () => {
    const { palace, seats, clock, of } = room(
      { id: 'in', x, z: z + 3.8 },
      { id: 'out', x: x - half - keeps - 5, z },
    );
    const [inside, outside] = seats as [Seat, Seat];
    palace.tick();
    expect(of('maze').map(({ to, message }) => [to, message])).toEqual([
      ['in', { type: 'maze', day: 8 }],
      ['out', { type: 'maze', day: 8 }],
    ]);
    const before = palace.on(sea, inside);
    clock.day = 9;
    palace.tick();
    expect(palace.on(sea, inside)).toBe(before);
    expect(before.fits(inside.placed.x, inside.placed.z)).toBe(true);
    expect(palace.on(sea, outside)).not.toBe(before);
    expect(of('maze').at(-1)).toEqual({ to: 'out', message: { type: 'maze', day: 9 } });
    // Once out, and well away, they have the new one as well.
    walkTo(inside, { x: x - half - 3, z });
    expect(palace.dayOf(inside)).toBe(8);
    walkTo(inside, { x: x - half - keeps - 1, z });
    palace.tick();
    expect(palace.dayOf(inside)).toBe(9);
    expect(of('maze').at(-1)).toEqual({ to: 'in', message: { type: 'maze', day: 9 } });
  });

  it('is nothing to anybody far away', () => {
    const { palace, seats, heard } = room({ id: 'far', x: 0, z: 0 });
    palace.tick();
    expect(palace.on(sea, seats[0] as Seat)).toBe(sea);
    expect(heard).toEqual([]);
  });
});

describe('the Listeners in a room', () => {
  it('go only while nobody is near, and tell all who are on the island', () => {
    const middle = { x: TURNABOUT.x - 60, z: TURNABOUT.z };
    const { palace, seats, clock, of } = room({ id: 'one', ...middle });
    palace.tick();
    const first = of('listeners').at(-1)?.message;
    if (first?.type !== 'listeners') throw new Error('Nothing was said of them');
    const start = [...first.stands];
    for (let i = 0; i < 200; i++) {
      clock.now += 5;
      const before = LISTENERS.plinths.filter(({ id }) => palace.isBare(id)).map(({ id }) => id);
      // They walk about, from plinth to plinth.
      const by = LISTENERS.plinths[Math.floor(i / 20) % 10];
      if (by) walkTo(seats[0], by);
      palace.tick();
      const after = LISTENERS.plinths.filter(({ id }) => palace.isBare(id)).map(({ id }) => id);
      const changed = LISTENERS.plinths.filter(
        ({ id }) => before.includes(id) !== after.includes(id),
      );
      for (const plinth of changed) {
        const away = Math.hypot(plinth.x - (by?.x ?? 0), plinth.z - (by?.z ?? 0));
        expect(away).toBeGreaterThan(LISTENERS.unseen);
      }
    }
    const last = of('listeners').at(-1)?.message;
    if (last?.type !== 'listeners') throw new Error('Nothing was said of them');
    expect(last.stands).not.toEqual(start);
  });

  it('are never two on a plinth, whatever they are told', () => {
    const { palace } = room();
    palace.force([1, 1, 2, 3, 4, 5]);
    palace.force([0, 1, 2, 3, 4, 5]);
    expect(palace.isBare('listener-1')).toBe(false);
    expect(palace.isBare('listener-9')).toBe(true);
  });
});
