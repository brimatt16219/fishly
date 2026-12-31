import { type ParcelView, ROOM } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import type { Around } from './around.ts';
import type { Taken } from './Finds.ts';
import type { Seat } from './IslandRoom.ts';
import { PARCEL_FALLS, Parcels, spotNear } from './Parcels.ts';

const LAND = { fits: (x: number) => x > 0, straight: () => true };
function room() {
  const seat = { id: 'one', placed: { x: 5, z: 0 } } as unknown as Seat;
  const clock = { now: 100 };
  let last: ParcelView[] = [];
  const around = {
    walk: LAND,
    send: (_: Seat, name: string, message: { all: ParcelView[] }) => {
      expect(name).toBe(ROOM.rods);
      last = message.all;
    },
  } as unknown as Around;
  const drop = (x: number, z: number) =>
    parcels.drop(seat, { x, z, coins: 300 } as unknown as Taken, 60);
  const parcels = new Parcels(around, () => clock.now);
  return { parcels, seat, clock, drop, seen: () => last };
}

describe('a parcel on the shore', () => {
  it('comes down on land that is walked to in a straight line, or not at all', () => {
    for (let seed = 1; seed < 40; seed++) {
      const spot = spotNear(LAND, { x: 5, z: 0 }, seed);
      expect(spot?.x).toBeGreaterThan(0);
      const away = Math.hypot((spot?.x ?? 0) - 5, spot?.z ?? 0);
      expect(away).toBeGreaterThan(3.9);
      expect(away).toBeLessThan(10.1);
    }
    expect(spotNear({ ...LAND, straight: () => false }, { x: 5, z: 0 }, 1)).toBeUndefined();
  });

  it('is had once, by walking up to it, and not while it is in the air', () => {
    const { parcels, seat, clock, drop, seen } = room();
    drop(5.5, 0);
    expect(seen()).toHaveLength(1);
    expect(parcels.take(seat)).toEqual([]);
    clock.now += PARCEL_FALLS;
    expect(parcels.take(seat)).toHaveLength(1);
    expect(parcels.take(seat)).toEqual([]);
    expect(seen()).toEqual([]);
  });

  it('goes back when nobody fetches it, and does not lie there by the dozen', () => {
    const { parcels, seat, clock, drop, seen } = room();
    for (const z of [6, 7, 8]) drop(5, z);
    expect(parcels.spotFor(seat, 1)).toBeUndefined();
    clock.now += PARCEL_FALLS + 60;
    expect(parcels.take(seat)).toEqual([]);
    expect(seen()).toEqual([]);
    expect(parcels.spotFor(seat, 1)).toBeDefined();
  });
});
