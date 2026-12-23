import { DAWDLER, OFF_CHART, RAFTMARKET, SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { INSIDE_ROOMS } from '../../content/src/insides/index.ts';
import { BELLOWS_PLACE } from '../../content/src/places/bellows.ts';
import {
  DOUBTFUL_RADIUS,
  DOUBTFUL_SPOTS,
  DRIFT_HALF,
  DRIFT_WAY,
  PLANNED,
  PLANNED_BELOW,
  ROOMS_FROM,
} from '../../content/src/planned.ts';
import { DawdlerRound } from './dawdler.ts';
import { HALL_AT, isIndoors } from './hall.ts';

/**
 * The places of milestone 5, before they are built: the table of section 9 of
 * `docs/build-plan.md` is `packages/content/src/planned.ts`. A place that has
 * been built stays in it, and has to lie where it was planned.
 */

interface Round {
  id: string;
  x: number;
  z: number;
  radius: number;
}

const toCome = PLANNED.filter(({ id }) => !SEA.places.some((place) => place.id === id));
const built: readonly Round[] = SEA.places;
const every: readonly Round[] = [...built, ...toCome];
const between = (a: Round, b: Round): number =>
  Math.hypot(a.x - b.x, a.z - b.z) - a.radius - b.radius;
/** What a phone shows from the water, both ways of a boat: nobody sees a place from another. */
const APART = 60;

describe('the places still to be built', () => {
  it('lie clear of those there are, of each other and of the edge of the sea', () => {
    toCome.forEach((place, i) => {
      for (const other of [...built, ...toCome.slice(i + 1)]) {
        expect(between(place, other), `${place.id} ${other.id}`).toBeGreaterThanOrEqual(APART);
      }
      expect(Math.hypot(place.x, place.z) + place.radius, place.id).toBeLessThanOrEqual(
        SEA.reach - 40,
      );
    });
  });

  it('lie where they were planned once they are built', () => {
    for (const { id, x, z, radius } of PLANNED) {
      const place = SEA.places.find((one) => one.id === id);
      if (!place) continue;
      expect({ x: place.x, z: place.z }, id).toEqual({ x, z });
      expect(place.radius, id).toBeLessThanOrEqual(radius);
    }
  });

  it('keep clear of the Dawdler, of the berths of Raftmarket and of the mist', () => {
    const round = new DawdlerRound(DAWDLER);
    const steps = Array.from({ length: 1440 }, (_, i) => round.at((i * round.seconds) / 1440));
    for (const { id, x, z, radius } of toCome) {
      const from = (spot: { x: number; z: number }) => Math.hypot(spot.x - x, spot.z - z) - radius;
      expect(Math.min(...steps.map(from)), id).toBeGreaterThan(34);
      for (const berth of RAFTMARKET.berths) {
        // Its own reach, boats at their moorings, and a way between.
        expect(from(berth), `${id} ${berth.id}`).toBeGreaterThan(RAFTMARKET.radius + 25);
      }
      for (const mist of SEA.mists) {
        const place = SEA.places.find((one) => one.id === mist.place);
        if (place) expect(from(place), id).toBeGreaterThan(mist.edge + 40);
      }
    }
  });

  it('are never crowded: from nowhere are more than three near enough to be built', () => {
    for (let x = -SEA.reach; x <= SEA.reach; x += 20) {
      for (let z = -SEA.reach; z <= SEA.reach; z += 20) {
        const near = every.filter((one) => Math.hypot(one.x - x, one.z - z) - one.radius < 92);
        expect(near.length, `${x}, ${z}: ${near.map(({ id }) => id)}`).toBeLessThanOrEqual(3);
      }
    }
  });

  it('have somewhere for every level, and the first of them near home', () => {
    for (const { id, x, z, levels } of toCome) {
      const [from] = levels;
      const most =
        from < 10 ? 320 : from < 30 ? 500 : from < 60 ? 700 : from < 90 ? 800 : SEA.reach;
      expect(Math.hypot(x, z), id).toBeLessThan(most);
    }
    for (let level = 90; level <= 300; level += 5) {
      const open = PLANNED.filter(({ levels: [from, to] }) => level >= from && level <= to);
      expect(open.length, `level ${level}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('leave room for the isle that comes and goes, at each of its eight spots', () => {
    expect(DOUBTFUL_SPOTS).toHaveLength(8);
    DOUBTFUL_SPOTS.forEach(([x, z], i) => {
      const isle = { id: 'doubtful-isle', x, z, radius: DOUBTFUL_RADIUS };
      for (const place of every) {
        expect(between(isle, place), `${x}, ${z} ${place.id}`).toBeGreaterThanOrEqual(APART);
      }
      for (const [otherX, otherZ] of DOUBTFUL_SPOTS.slice(i + 1)) {
        expect(Math.hypot(otherX - x, otherZ - z)).toBeGreaterThan(200);
      }
    });
  });

  it('leave the Lantern Drift its way over the sea', () => {
    for (let i = 1; i < DRIFT_WAY.length; i++) {
      const [ax, az] = DRIFT_WAY[i - 1] ?? [0, 0];
      const [bx, bz] = DRIFT_WAY[i] ?? [0, 0];
      for (let t = 0; t <= 1; t += 0.05) {
        const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
        for (const place of every) {
          const away = Math.hypot(place.x - x, place.z - z) - place.radius - DRIFT_HALF;
          expect(away, `${x}, ${z} ${place.id}`).toBeGreaterThan(20);
        }
      }
    }
    for (const end of [DRIFT_WAY[0], DRIFT_WAY.at(-1)]) {
      expect(Math.hypot(...(end ?? [0, 0]))).toBeGreaterThan(SEA.reach - 60);
    }
  });
});

describe('what is on no chart', () => {
  it('lies out of sight of the sea, and each of it of the rest', () => {
    const below: readonly Round[] = [...OFF_CHART, ...PLANNED_BELOW];
    expect(OFF_CHART).toContain(BELLOWS_PLACE);
    below.forEach((one, i) => {
      expect(Math.hypot(one.x, one.z) - one.radius - SEA.reach, one.id).toBeGreaterThan(140);
      expect(isIndoors(one.z), one.id).toBe(false);
      // The rooms of insides begin there, and are as far out of sight.
      expect(ROOMS_FROM - one.z - one.radius, one.id).toBeGreaterThan(140);
      for (const other of below.slice(i + 1)) {
        expect(between(one, other), `${one.id} ${other.id}`).toBeGreaterThan(90);
      }
    });
    for (const { sea } of INSIDE_ROOMS) {
      expect(sea.z, sea.id).toBeGreaterThanOrEqual(ROOMS_FROM);
    }
    // The sea and all that is planned in it end long before the rooms.
    expect(ROOMS_FROM - SEA.reach).toBeGreaterThan(1000);
    // Halls lie the other way, and nowhere in the sea counts as indoors.
    expect(isIndoors(-SEA.reach)).toBe(false);
    expect(isIndoors(HALL_AT.z)).toBe(true);
  });
});
