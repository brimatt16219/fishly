import { EBB } from '@fishly/content';
import type { MidwayMessage } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import { Ebb } from './Ebb.ts';
import type { Seat } from './IslandRoom.ts';

const tub = { area: EBB.area, habitat: EBB.tub };
const at = (i: number) => EBB.tubs[i] ?? { x: 0, z: 0 };

function room() {
  const said: { id: string; message: MidwayMessage }[] = [];
  const time = { hour: 8 };
  const seat = (id: string, playerId?: string) => ({ id, playerId }) as unknown as Seat;
  const seats = [seat('a', 'one'), seat('b')];
  const [a, b] = seats as [Seat, Seat];
  const around = {
    seats: () => seats,
    send: ({ id }: Seat, _: string, message: MidwayMessage) => said.push({ id, message }),
  };
  const ebb = new Ebb(around as unknown as Around, () => time.hour);
  ebb.tick();
  const land = (who: Seat, i: number) => {
    const water = ebb.water(who, tub, at(i));
    if (water) ebb.landed(who, water);
    return water !== undefined;
  };
  const go = (hour: number) => {
    time.hour = hour;
    ebb.tick();
  };
  const last = (id: string) => said.filter((one) => one.id === id).at(-1)?.message;
  return { ebb, a, b, time, land, go, last, seat };
}

describe('the tubs of Ebb Street', () => {
  it('give each player one fish a tide, whatever others have had', () => {
    const { a, b, land, last } = room();
    expect(land(a, 0)).toBe(true);
    expect(last('a')).toEqual({ type: 'tubs', taken: [0] });
    expect(land(a, 0)).toBe(false);
    expect(land(b, 0)).toBe(true);
    expect(land(a, 3)).toBe(true);
    expect(last('a')).toEqual({ type: 'tubs', taken: [0, 3] });
  });

  it('are left as they were by a fish that got away, or by one out of other water', () => {
    const { ebb, a, land } = room();
    ebb.water(a, tub, at(2));
    ebb.landed(a, { area: EBB.area, habitat: EBB.gate });
    expect(land(a, 2)).toBe(true);
  });

  it('are full again after the next tide, and not for coming back in', () => {
    const { ebb, a, land, go, last, seat } = room();
    land(a, 1);
    ebb.left(a);
    expect(land(seat('c', 'one'), 1)).toBe(false);
    go(11.9);
    expect(last('a')).toEqual({ type: 'tubs', taken: [] });
    go(20);
    expect(land(a, 1)).toBe(true);
  });

  it('set nobody down while it is out, and everybody in the street when it comes back', () => {
    const { ebb, time } = room();
    const street = { x: EBB.x, z: EBB.z };
    expect(ebb.ways()).toHaveLength(2);
    expect(ebb.carries(street)).toBeUndefined();
    time.hour = 11.7;
    expect(ebb.ways()).toEqual([]);
    expect(EBB.stairs.map(({ head }) => head)).toContainEqual(ebb.carries(street));
  });
});
