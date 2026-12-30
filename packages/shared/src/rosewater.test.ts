import { BOATS, LOW_BOATS, placeNamed, SEA } from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { ashoreFrom, type Pose, SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

/** The water city (task 5.137): canals run through all of it, and one goes along them by boat and on foot. */
const walk = new WalkMap(SEA_MAP);
const sea = new SeaMap(SEA_MAP, walk);
const city = placeNamed(SEA, 'rosewater');
if (!city) throw new Error('No Rosewater');
const at = (x: number, z: number) => ({ x: city.x + x, z: city.z + z });

type Way = readonly (readonly [number, number])[];
/** Where a boat is on its way along a canal, at every metre. */
const along = (way: Way): Pose[] =>
  way.slice(1).flatMap(([bx, bz], i) => {
    const [ax, az] = way[i] ?? [0, 0];
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az));
    return Array.from({ length: steps + 1 }, (_, k) => ({
      ...at(ax + ((bx - ax) * k) / steps, az + ((bz - az) * k) / steps),
      facing: Math.atan2(bx - ax, bz - az),
    }));
  });
/** The Grand Canal, from the sea in the south to the sea in the east. */
const GRAND: Way = [
  [2, 116],
  [2, 60],
  [2, 26],
  [3, 13],
  [8, 1],
  [17.6, -11],
  [30, -17.4],
  [48, -19],
  [116, -19],
];
const QUIET: Readonly<Record<string, Way>> = {
  'the Lily Canal, from the sea to the palaces': [
    [-23.75, 98],
    [-23.75, 8],
  ],
  'the canal behind the market': [
    [4, 24.6],
    [47, 24.6],
  ],
  'the canal by the Garden Islets': [
    [-44, -59.4],
    [16, -59.4],
  ],
  'the canal between two gardens': [
    [-2, -108],
    [-2, -62],
  ],
};
const under = (boat: (typeof BOATS)[number], way: Way) =>
  Math.min(...along(way).map((pose) => sea.clearance(boat, pose)));

describe('the canals of Rosewater', () => {
  it('let every boat through the Grand Canal, under the Halfmoon Bridge', () => {
    for (const boat of BOATS) expect(under(boat, GRAND), boat.id).toBeGreaterThan(0);
  });

  it.each(Object.entries(QUIET))('let small boats along %s, under its bridges', (_, way) => {
    for (const boat of BOATS) {
      if (!LOW_BOATS.includes(boat.id) || boat.beam > 2.3 || boat.length > 6.5) continue;
      expect(under(boat, way), boat.id).toBeGreaterThan(0);
    }
  });

  it('stop whatever has a mast at a low bridge', () => {
    for (const id of ['sailing-skiff', 'racing-cutter', 'ketch', 'old-galleon']) {
      const boat = BOATS.find((one) => one.id === id);
      expect(boat && sea.clearance(boat, { ...at(-23.75, 28.6), facing: 0 }), id).toBeLessThan(0);
    }
  });

  it('have bridges that are never stepped onto from a deck', () => {
    expect(walk.fits(at(2, 34.5).x, at(2, 34.5).z)).toBe(true);
    for (const [x, z] of [
      [2, 34.5],
      [-23.75, 28.6],
    ] as const) {
      expect(ashoreFrom({ ...at(x, z), facing: 0 }, { x: 0, z: 0 }, walk)).toBeUndefined();
    }
  });
});

describe('Rosewater on foot', () => {
  it.each([
    ['the Mirror Square', -13, -18],
    ['the doors of the hall', -13, -45],
    ['the Lily Banks', -30, 24],
    ['Long Legs', -74, 38],
    ['the Garden Islets', -46, -82],
    ['the farthest garden', 9, -84],
    ['The Lowering', 54, -34],
    ['the market', 24, 12],
    ['the Orange Quay', 24, 76],
    ['Ebb Street', 74, 32],
  ])('leads from its landing to %s', (_, x, z) => {
    const from = at(-13, 95);
    expect(walk.fits(from.x, from.z)).toBe(true);
    expect(walk.route(from, at(x, z), 0.5, 320)).toBeDefined();
  });

  it('has a walk along the water, with an edge that nobody falls off', () => {
    expect(walk.route(at(-7, 12), at(-7, 30), 0.5, 30)).toBeDefined();
    expect(walk.route(at(-28.4, 11), at(-28.4, 48), 0.5, 50)).toBeDefined();
    const crosses = (ax: number, bx: number, z: number) =>
      walk.crossesWall(at(ax, z).x, at(ax, z).z, at(bx, z).x, at(bx, z).z);
    expect(crosses(-7, -4.4, 28)).toBe(true);
    expect(crosses(-7, -4.4, 20)).toBe(false);
    // Down a stair one stands in the water to the knees.
    expect(walk.route(at(-7, 20), at(-4.4, 20), 0.25, 8)).toBeDefined();
  });
});
