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

/** The owner's rule of 2026-12-30: every way needs room to walk. */
describe('Room to walk in Burnishaw', () => {
  /** Where one steps off something, which way it goes on from there, and how wide the thing is to each side. */
  const ends: [name: string, x: number, z: number, wayX: number, wayZ: number, half: number][] = [
    ['the foot of the great stair', -72, 3, 0, 1, 3.5],
    ['the head of the great stair', -72, -12, 0, -1, 3.5],
    ['the foot of the stair in the yard', 45.9, -61.8, 0, 1, 1.9],
    ['the head of the stair in the yard', 44, -78.2, -1, 0, 1.8],
    ['the Courtesy, west', -4.3, 58, -1, 0, 2.6],
    ['the Courtesy, east', 12.3, 58, 1, 0, 2.6],
    ['the way to the Half-Made Island', -54.4, 36, 1, 0, 1.5],
    ['the Half-Made Island', -69.6, 36, -1, 0, 1.5],
    ['the way to the Ninepenny Line', 58.6, -37, -1, 0, 1.5],
    ['the Ninepenny Line', 73.8, -37, 1, 0, 1.5],
    ['the way to the Half-Pint', 59.4, 33, -1, 0, 1.5],
    ['the yard of the Half-Pint', 74.6, 33, 1, 0, 1.5],
    ['the landing', -30, 65.5, 0, -1, 1.3],
    ['the jetty in the Basin', 20, -20.5, 0, -1, 1.3],
    ['the door of the Glass Engine', 12, -69, 0, 1, 2],
    ...HARBOUR.lifts.each.map(({ id, x, z, low }): (typeof ends)[number] => {
      const far = Math.hypot(low.x - x, low.z - z);
      const [wayX, wayZ] = [(low.x - x) / far, (low.z - z) / far];
      return [
        `the lift ${id}`,
        x - harbour.x + wayX * 1.6,
        z - harbour.z + wayZ * 1.6,
        wayX,
        wayZ,
        1.1,
      ];
    }),
  ];
  it.each(ends)('has 2.5 m of free ground before %s', (_, x, z, wayX, wayZ, half) => {
    // A walker is 0.3 m to each side of their middle.
    for (let ahead = 0.4; ahead <= 2.2; ahead += 0.2)
      for (let aside = 0.3 - half; aside <= half - 0.29; aside += 0.2) {
        const spot = at(x + wayX * ahead - wayZ * aside, z + wayZ * ahead + wayX * aside);
        expect(walk.fits(spot.x, spot.z), `${ahead.toFixed(1)} on, ${aside.toFixed(1)} aside`).toBe(
          true,
        );
      }
  });

  it.each([
    ['the Long Quay', -38, -10, -38, 52],
    ['the walk from the landing', -44, 58, -4.8, 58],
    ['the walk past the bridge', 12.8, 58, 40, 58],
    ['Brass Row', 40, -12, 40, 58],
    ['Patience Quay', -40, -47.6, 58, -47.6],
    ['the terrace', -46, -62.6, 40, -62.6],
  ])('keeps 3 m free along %s', (_, fromX, fromZ, toX, toZ) => {
    const long = Math.hypot(toX - fromX, toZ - fromZ);
    const [wayX, wayZ] = [(toX - fromX) / long, (toZ - fromZ) / long];
    for (let along = 0; along <= long; along += 0.4)
      for (const aside of [-1.2, -0.6, 0, 0.6, 1.2]) {
        const [x, z] = [fromX + wayX * along - wayZ * aside, fromZ + wayZ * along + wayX * aside];
        const spot = at(x, z);
        expect(walk.fits(spot.x, spot.z), `${x.toFixed(1)}, ${z.toFixed(1)}`).toBe(true);
      }
  });
});
