import { BOATS, DAWDLER, OFF_CHART, RAFTMARKET, SEA } from '@fishly/content';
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
  SEA_MARK_RADIUS,
  SEA_MARKS,
  SWALLOW_RADIUS,
  SWALLOW_SECONDS,
  SWALLOW_SPOTS,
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
// Where what moves can be: the Dawdler on its round, and the Lantern Drift on its way.
const round = new DawdlerRound(DAWDLER);
const steps = Array.from({ length: 1440 }, (_, i) => round.at((i * round.seconds) / 1440));
const drift = DRIFT_WAY.slice(1).flatMap(([bx, bz], i) => {
  const [ax, az] = DRIFT_WAY[i] ?? [0, 0];
  return Array.from({ length: 21 }, (_, step) => ({
    x: ax + ((bx - ax) * step) / 20,
    z: az + ((bz - az) * step) / 20,
  }));
});
/** The room between a spot of the sea and the nearest thing that moves or comes and goes. */
const roomBeside = (x: number, z: number, radius: number): number => {
  const from = (spot: { x: number; z: number }) => Math.hypot(spot.x - x, spot.z - z) - radius;
  return Math.min(
    ...steps.map((spot) => from(spot) - DAWDLER.radius),
    ...RAFTMARKET.berths.map((spot) => from(spot) - RAFTMARKET.radius),
    ...DOUBTFUL_SPOTS.map(([sx, sz]) => from({ x: sx, z: sz }) - DOUBTFUL_RADIUS),
    ...drift.map((spot) => from(spot) - DRIFT_HALF),
    ...SEA.mists.map((mist) => {
      const place = SEA.places.find((one) => one.id === mist.place);
      return place ? from(place) - mist.edge : Number.POSITIVE_INFINITY;
    }),
  );
};
/** What a phone shows from the water, both ways of a boat: nobody sees a place from another. */
const APART = 60;
/** The last level there is. */
const LAST_LEVEL = 300;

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
      const [from, to] = levels;
      // What is for the whole of the game may lie farther out than its first visitors would like.
      const most =
        to >= LAST_LEVEL && from < 60
          ? 800
          : from < 10
            ? 320
            : from < 30
              ? 500
              : from < 60
                ? 700
                : from < 90
                  ? 800
                  : SEA.reach;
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

  it('leave the Swallow room to breathe, at each of her five places', () => {
    SWALLOW_SPOTS.forEach(([x, z], i) => {
      const whale = { id: 'swallow', x, z, radius: SWALLOW_RADIUS };
      expect(Math.hypot(x, z) + SWALLOW_RADIUS).toBeLessThanOrEqual(SEA.reach - 40);
      for (const place of every) {
        expect(between(whale, place), `${x}, ${z} ${place.id}`).toBeGreaterThanOrEqual(APART);
      }
      expect(roomBeside(x, z, SWALLOW_RADIUS), `${x}, ${z}`).toBeGreaterThan(20);
      for (const [otherX, otherZ] of SWALLOW_SPOTS.slice(i + 1)) {
        expect(Math.hypot(otherX - x, otherZ - z)).toBeGreaterThan(200);
      }
    });
  });

  it('have the Swallow slower than any boat, so that nobody travels by her', () => {
    // The sea is crossed by sailing only: even a Barrel Raft gets there first.
    const slowest = Math.min(...BOATS.map(({ speed }) => speed));
    SWALLOW_SPOTS.forEach(([x, z], i) => {
      const [nextX, nextZ] = SWALLOW_SPOTS[(i + 1) % SWALLOW_SPOTS.length] ?? [x, z];
      const pace = Math.hypot(nextX - x, nextZ - z) / SWALLOW_SECONDS.under;
      expect(pace, `${x}, ${z}`).toBeLessThan(slowest);
    });
  });

  it('leave room round the marks in the open sea', () => {
    expect(SEA_MARKS).toHaveLength(13);
    SEA_MARKS.forEach(([x, z], i) => {
      const mark = { id: 'mark', x, z, radius: SEA_MARK_RADIUS };
      for (const place of every) {
        expect(between(mark, place), `${x}, ${z} ${place.id}`).toBeGreaterThanOrEqual(APART);
      }
      expect(roomBeside(x, z, SEA_MARK_RADIUS), `${x}, ${z}`).toBeGreaterThan(20);
      for (const [otherX, otherZ] of [...SEA_MARKS.slice(i + 1), ...SWALLOW_SPOTS]) {
        expect(Math.hypot(otherX - x, otherZ - z)).toBeGreaterThan(80);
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
    const kept = PLANNED_BELOW.filter(({ id }) =>
      [
        'choir-below',
        'godsdeep-below',
        'dangles-above',
        'upright-fleet',
        'enough',
        'shut-till-june-shut',
      ].includes(id),
    );
    for (const { sea } of INSIDE_ROOMS) {
      // The drowned city and the ledges lie in the ground kept for them, and leave none of it.
      if (kept.some(({ x, z, radius }) => Math.hypot(sea.x - x, sea.z - z) < radius)) continue;
      expect(sea.z, sea.id).toBeGreaterThanOrEqual(ROOMS_FROM);
    }
    // The sea and all that is planned in it end long before the rooms.
    expect(ROOMS_FROM - SEA.reach).toBeGreaterThan(1000);
    // Halls lie the other way, and nowhere in the sea counts as indoors.
    expect(isIndoors(-SEA.reach)).toBe(false);
    expect(isIndoors(HALL_AT.z)).toBe(true);
  });
});
