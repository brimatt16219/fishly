import { DUSKQUILL_RULES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Duskquill } from './Duskquill.ts';
import type { Seat } from './IslandRoom.ts';

const { stairs } = DUSKQUILL_RULES;
const MIDDLE = { x: 1000, z: 3000 };

function castle() {
  const seat = { id: 'one', placed: { x: 0, z: 0 } } as unknown as Seat;
  const clock = { now: 5000 };
  const heard: object[] = [];
  const around = {
    seats: () => [seat],
    send: (_: Seat, __: string, message: object) => heard.push(message),
  } as unknown as Around;
  const school = new Duskquill(around, DUSKQUILL_RULES, {
    clock: () => clock.now,
    room: () => MIDDLE,
  });
  const run = (seconds: number) => {
    for (let gone = 0; gone < seconds; gone += 0.2) {
      clock.now += 0.2;
      school.tick();
    }
  };
  school.tick();
  return { seat, school, run, heard };
}
/** Halfway down a flight as it lies this way. */
const midway = (index: number, lie: 0 | 1) => {
  const flight = stairs.flights[index];
  if (!flight) throw new Error('no such flight');
  const { x, z, turn } = flight.lies[lie].head;
  const way = (turn * Math.PI) / 180;
  return {
    x: MIDDLE.x + x + (Math.sin(way) * flight.long) / 2,
    z: MIDDLE.z + z + (Math.cos(way) * flight.long) / 2,
  };
};
const wayOf = (index: number, lie: 0 | 1) => stairs.flights[index]?.lies[lie].way;

describe('the stairs that swing', () => {
  it('go from one landing to the other and back, and are no way while they do', () => {
    const { school, run, heard } = castle();
    expect(school.ways()).toEqual([wayOf(0, 0), wayOf(1, 0)]);
    const upper = stairs.flights[0];
    run((upper?.rests ?? 0) + 1);
    expect(school.isSwinging(0)).toBe(true);
    expect(school.ways()).not.toContain(wayOf(0, 0));
    expect(school.ways()).not.toContain(wayOf(0, 1));
    run(stairs.goes);
    expect(school.ways()).toContain(wayOf(0, 1));
    run((upper?.rests ?? 0) + stairs.goes + 1);
    expect(school.ways()).toContain(wayOf(0, 0));
    expect(heard.length).toBeGreaterThan(2);
  });

  it('never set out while somebody stands on them, and do once they are off', () => {
    const { seat, school, run } = castle();
    Object.assign(seat.placed, midway(0, 0));
    run(200);
    expect(school.ways()).toContain(wayOf(0, 0));
    Object.assign(seat.placed, MIDDLE);
    run(0.4);
    expect(school.isSwinging(0)).toBe(true);
  });

  it('keep nobody waiting for more than half a minute', () => {
    for (const { rests } of stairs.flights) expect(rests + stairs.goes * 2).toBeLessThan(30);
  });
});
