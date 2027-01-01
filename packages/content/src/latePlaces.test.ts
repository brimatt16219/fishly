import { describe, expect, it } from 'vitest';
import { HUNTS, LATE, placeNamed, SEA, STRAYS } from './index.ts';
import type { Corner } from './types.ts';

const IDS = ['hush', 'moon-basin', 'toll-rock', 'the-toe'];
/** The island that they stand on together since task 5.144. */
const mine = SEA.places.filter(({ id }) => id === 'nodaway');

/** How near a way comes to a spot, by its corners and all between them. */
function nearest(corners: readonly Corner[], x: number, z: number): number {
  let least = Number.POSITIVE_INFINITY;
  corners.forEach(([ax, az], i) => {
    const [bx, bz] = corners[(i + 1) % corners.length] ?? [ax, az];
    const [ex, ez] = [bx - ax, bz - az];
    const long = ex * ex + ez * ez;
    const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / long));
    least = Math.min(least, Math.hypot(ax + ex * t - x, az + ez * t - z));
  });
  return least;
}

describe('the four late places on the chart', () => {
  it('all stand', () => {
    expect(mine).toHaveLength(1);
    for (const id of IDS) expect(placeNamed(SEA, id), id).toBeDefined();
    for (const { place, x, z } of [LATE.hush, LATE.moon, LATE.toe]) {
      expect(placeNamed(SEA, place)).toMatchObject({ x, z });
    }
  });

  it('keep clear of every other place', () => {
    for (const place of mine) {
      for (const other of SEA.places) {
        if (other.id === place.id) continue;
        const apart = Math.hypot(place.x - other.x, place.z - other.z);
        expect(apart, `${place.id} and ${other.id}`).toBeGreaterThan(
          place.radius + other.radius + 20,
        );
      }
    }
  });

  it('keep clear of the stray weathers and of what the hunts do', () => {
    for (const { id, x, z, radius } of mine) {
      for (const stray of STRAYS.weathers) {
        expect(nearest(stray.way, x, z), `${id} and ${stray.id}`).toBeGreaterThan(
          radius + STRAYS.radius,
        );
      }
      for (const hunt of HUNTS.hunts) {
        expect(nearest(hunt.way.corners, x, z), `${id} and ${hunt.id}`).toBeGreaterThan(
          radius + 25,
        );
      }
    }
  });

  it('ask at the Toll Rock only for fish that are easily had', () => {
    for (const { asks } of LATE.toll.doors) expect(new Set(asks).size).toBe(5);
  });
});
