import {
  BOAT_DOCKS,
  CAST_RULES,
  HIDDEN_PLACES,
  SEA,
  SEA_MAP,
  SHOPS,
  SWELTER,
  TOWNSFOLK,
} from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import shape from '../../content/src/places/swelter.json' with { type: 'json' };
import { castLanding } from './cast.ts';
import { WalkMap } from './walk.ts';

/** Swelter (task 5.66.1): everybody can walk everywhere they should, and nobody is shut in. */
const place = SEA.places.find(({ id }) => id === SWELTER.place);
if (!place) throw new Error('No Swelter');
const walk = new WalkMap(SEA_MAP);
const at = (x: number, z: number) => ({ x: place.x + x, z: place.z + z });
const STEP = 0.5;

const landing = BOAT_DOCKS.find(({ x, z }) => Math.hypot(x - place.x, z - place.z) < place.radius);
if (!landing) throw new Error('No landing');
/** Every spot that can be walked to from its landing, half a metre apart, in metres from its middle. */
const spots = (() => {
  const seen = new Map<string, { x: number; z: number }>();
  const from = [Math.round(landing.x / STEP), Math.round(landing.z / STEP)] as const;
  const queue: (readonly [number, number])[] = [from];
  seen.set(from.join(), { x: from[0] * STEP - place.x, z: from[1] * STEP - place.z });
  for (let next = queue.pop(); next; next = queue.pop()) {
    const [i, j] = next;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const [ni, nj] = [i + di, j + dj];
      if (seen.has(`${ni},${nj}`)) continue;
      const to = walk.step(i * STEP, j * STEP, ni * STEP, nj * STEP);
      if (to.x !== ni * STEP || to.z !== nj * STEP) continue;
      seen.set(`${ni},${nj}`, { x: ni * STEP - place.x, z: nj * STEP - place.z });
      queue.push([ni, nj]);
    }
  }
  return [...seen.values()];
})();
const reached = (x: number, z: number, within: number): boolean =>
  spots.some((spot) => Math.hypot(spot.x - x, spot.z - z) <= within);

describe('the ways of Swelter', () => {
  it('go from the landing to every part of it', () => {
    for (const [name, x, z] of [
      ['the square', -8, 80],
      ['the far bank', 44, 80],
      ['the table laid for four', -31, 37],
      ['the door with nothing beside it', -31, 5],
      ['the fallen giant', 36, 18],
      ['the first shelf', 4, -13],
      ['the second shelf', 0, -24],
      ['the third shelf', 0, -35],
      ['the fourth shelf', 4, -46],
      ['the court', -3, -58],
      ['the steps of the temple', 2, -90],
      ['the lookout', 54, -65],
      ['the Night Bed', -69, 23],
      ['the Dry Yard', 84, 10],
      ['the rim of the Basin', 6, 3],
      ['the bank of the pool in the Huff', -68, -36],
    ] as const) {
      expect(reached(x, z, 1), name).toBe(true);
    }
  });

  it('are free from end to end', () => {
    const stuck: string[] = [];
    for (const [part, ways] of Object.entries(shape.ways)) {
      for (const way of ways) {
        way.slice(1).forEach(([bx = 0, bz = 0], i) => {
          const [ax = 0, az = 0] = way[i] ?? [];
          for (let k = 0; k <= 10; k++) {
            const [x, z] = [ax + ((bx - ax) * k) / 10, az + ((bz - az) * k) / 10];
            if (!reached(x, z, 0.75)) stuck.push(`${part} ${x.toFixed(1)}, ${z.toFixed(1)}`);
          }
        });
      }
    }
    expect(stuck).toEqual([]);
  });

  it('shut nobody in: wherever one gets to, one gets back from', () => {
    const lost = spots.filter(({ x, z }, i) => {
      if (i % 1601 !== 0) return false;
      const from = at(x, z);
      return !walk.route(from, landing, 0.5, 420);
    });
    expect(lost).toEqual([]);
  });

  it('lead to everybody, every hidden place and every counter', () => {
    const near = ({ x, z }: { x: number; z: number }) =>
      Math.hypot(x - place.x, z - place.z) < place.radius;
    const people = TOWNSFOLK.people.filter(near);
    const hidden = HIDDEN_PLACES.filter(({ island }) => island === place.id).filter(near);
    const shops = SHOPS.merchants.filter(near);
    expect([people.length, hidden.length, shops.length]).toEqual([14, 4, 1]);
    for (const { x, z, reach } of [...people, ...hidden, ...shops]) {
      const [ox, oz] = [x - place.x, z - place.z];
      expect(reached(ox, oz, reach - 0.3), `${ox}, ${oz}`).toBe(true);
    }
    expect(reached(SWELTER.clock.x - place.x, SWELTER.clock.z - place.z, 2)).toBe(true);
  });

  it('stay out of the river, and climb only by its stairs', () => {
    // Over the fallen giant and on the stones of the pool one walks above the water.
    const onStones = (x: number, z: number) => Math.abs(x - 2) <= 1 && z > -83.4 && z < -69;
    const wet = spots.filter(({ x, z }) => {
      const spot = at(x, z);
      return walk.poolAt(spot.x, spot.z) && !walk.walkwayAt(spot.x, spot.z) && !onStones(x, z);
    });
    expect(wet).toEqual([]);
    for (const [name, x, z] of [
      ['the front of the first shelf', -20, -8],
      ['the front of the court', 14, -52],
      ['the wall over the town', -25, 48],
    ] as const) {
      const [below, above] = [at(x, z + 0.9), at(x, z - 0.9)];
      expect(walk.crossesWall(below.x, below.z, above.x, above.z), name).toBe(true);
    }
  });
});

describe('the waters of Swelter', () => {
  const pools = (SEA_MAP.pools ?? []).filter(
    ({ area, outline: [[x, z] = [0, 0]] }) =>
      area === 'swelter' && Math.hypot(x - place.x, z - place.z) < place.radius,
  );

  it('has the river fished in every reach of it, each from beside it', () => {
    // Seven of the river, the Basin, and the pool in the Huff.
    expect(pools.length).toBe(9);
    for (const pool of pools) {
      const xs = pool.outline.map(([x]) => x);
      const zs = pool.outline.map(([, z]) => z);
      const fished = spots.some(({ x, z }) => {
        const from = at(x, z);
        if (from.x < Math.min(...xs) - 6 || from.x > Math.max(...xs) + 6) return false;
        if (from.z < Math.min(...zs) - 6 || from.z > Math.max(...zs) + 6) return false;
        return Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some((facing) => {
          const to = castLanding(from.x, from.z, facing, 0.2, CAST_RULES);
          return walk.poolAt(to.x, to.z) === pool && walk.castReaches(from.x, from.z, to.x, to.z);
        });
      });
      expect(fished, `the reach ${pool.y} m up`).toBe(true);
    }
  });

  it('has the shade of the pads off the landing', () => {
    const { x, z } = at(-8, 119);
    const to = castLanding(x, z, 0, 0.3, CAST_RULES);
    expect(walk.waterAt(to.x, to.z)).toEqual({ area: 'swelter', habitat: 'pad-shade' });
  });
});

describe('what stands on Swelter', () => {
  it('leaves two views nearly bare: the yard of dust, and the floor before the temple', () => {
    const things = ISLETS.filter(({ part }) => part?.of === place.id).flatMap(({ things: all }) =>
      all.map((one) => ({ x: one.x - place.x, z: one.z - place.z })),
    );
    const within = (x: number, z: number, far: number) =>
      things.filter((one) => Math.hypot(one.x - x, one.z - z) < far).length;
    expect(things.length).toBeGreaterThan(900);
    expect(within(shape.yard.x, shape.yard.z, 11)).toBeLessThanOrEqual(4);
    expect(within(2, -88, 7)).toBeLessThanOrEqual(8);
  });
});
