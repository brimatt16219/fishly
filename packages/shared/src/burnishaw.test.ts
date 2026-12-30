import {
  BOATS,
  HARBOUR,
  HIDDEN_PLACES,
  LOW_BOATS,
  placeNamed,
  QUESTS,
  SEA,
  TOWNSFOLK,
} from '@fishly/content';
import { SEA_MAP } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { type Pose, SeaMap } from './sail.ts';
import { WalkMap } from './walk.ts';

/** The machine harbour (task 5.138): a town on two floors, with a basin in its middle and a bridge before that. */
const walk = new WalkMap(SEA_MAP, ['the-courtesy']);
const sea = new SeaMap(SEA_MAP, walk);
const harbour = placeNamed(SEA, 'burnishaw');
if (!harbour) throw new Error('No Burnishaw');
const at = (x: number, z: number) => ({ x: harbour.x + x, z: harbour.z + z });
const LANDING = at(-30, 63);

describe('Burnishaw on foot', () => {
  it.each([
    ['the Half-Made Island', -84, 36],
    ['the platform of the Ninepenny Line', 84, -37],
    ['the yard of the Half-Pint', 82, 33],
    ['the Long Quay', -40, 10],
    ['the foot of Grand Patience', 2, -25],
    ['Brass Row', 56, 14],
    ['the yard under the terrace', 57, -55],
    ['the fountain, up the stair', -62, -30],
    ['the Glass Engine', 12, -63],
    ['the other side of the bridge', 30, 58],
  ])('leads from its landing to %s', (_, x, z) => {
    expect(walk.fits(LANDING.x, LANDING.z)).toBe(true);
    expect(walk.route(LANDING, at(x, z), 0.5, 420)).toBeDefined();
  });

  it('leads to its people, to what one looks behind, and to whatever a quest sends one to', () => {
    const near = (x: number, z: number) => Math.hypot(x - harbour.x, z - harbour.z) < 118;
    const spots: { name: string; x: number; z: number; reach: number }[] = [
      ...TOWNSFOLK.people.filter(({ x, z }) => near(x, z)).map((one) => ({ ...one, name: one.id })),
      ...HIDDEN_PLACES.filter(({ x, z }) => near(x, z)).map((one) => ({ ...one, name: one.id })),
      ...QUESTS.flatMap(({ id, steps }) =>
        steps.flatMap(({ task }, i) =>
          'x' in task && near(task.x, task.z)
            ? [
                {
                  name: `${id}, step ${i + 1}`,
                  x: task.x,
                  z: task.z,
                  reach: 'reach' in task ? task.reach : 2,
                },
              ]
            : [],
        ),
      ),
    ];
    expect(spots.length).toBeGreaterThan(12);
    for (const { name, x, z, reach } of spots) {
      const ring = Array.from({ length: 48 }, (_, i) => {
        const far = (reach * 0.95 * ((i % 3) + 1)) / 3;
        const a = (i / 48) * Math.PI * 2;
        return { x: x + far * Math.sin(a), z: z + far * Math.cos(a) };
      }).filter((spot) => walk.fits(spot.x, spot.z));
      const reached = ring.some((spot) => walk.route(LANDING, spot, 0.5, 420));
      expect(reached, name).toBe(true);
    }
  }, 30_000);

  it('has a machine, a lift and a train that one can walk up to, and off again', () => {
    for (const { id, low, high } of HARBOUR.lifts.each) {
      expect(walk.fits(low.x, low.z), `${id} below`).toBe(true);
      expect(walk.route(LANDING, low, 0.5, 420), `${id} below`).toBeDefined();
      expect(walk.fits(high.x, high.z), `${id} above`).toBe(true);
    }
    for (const { id, platform } of HARBOUR.train.stops)
      expect(walk.fits(platform.x, platform.z), id).toBe(true);
    for (const { id, x, z, reach } of HARBOUR.machines) {
      const spot = Array.from({ length: 24 }, (_, i) => ({
        x: x + reach * 0.8 * Math.sin((i / 24) * Math.PI * 2),
        z: z + reach * 0.8 * Math.cos((i / 24) * Math.PI * 2),
      })).find((one) => walk.fits(one.x, one.z) && walk.route(LANDING, one, 0.5, 420));
      expect(spot, id).toBeDefined();
    }
  });
});

describe('Burnishaw by boat', () => {
  const along = (z: number): Pose => ({ ...at(4, z), facing: Math.PI });
  const way = Array.from({ length: 60 }, (_, i) => along(96 - i));
  const under = (boat: (typeof BOATS)[number], map: SeaMap) =>
    Math.min(...way.map((pose) => map.clearance(boat, pose)));

  it('lets small boats into the Basin under the Courtesy, and stops a mast', () => {
    for (const boat of BOATS)
      if (LOW_BOATS.includes(boat.id)) expect(under(boat, sea), boat.id).toBeGreaterThan(0);
      else expect(under(boat, sea), boat.id).toBeLessThan(0);
  });

  it('lets every boat in while the Courtesy is up', () => {
    const open = new SeaMap(SEA_MAP, walk);
    open.raised.add(HARBOUR.bridge.model);
    for (const boat of BOATS) expect(under(boat, open), boat.id).toBeGreaterThan(0);
  });
});
