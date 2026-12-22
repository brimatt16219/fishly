import { CAST_RULES, LANTERNQUAY_MAP, LOOKS, NOTICES, SHOPS, TOWNSFOLK } from '@fishly/content';
import { BOAT_DOCK, ISLAND_PATHS, STAIRS } from '@fishly/content/lanternquay';
import { describe, expect, it } from 'vitest';
import { castLanding } from './cast.ts';
import { ROOM_SLACK, WalkMap } from './walk.ts';

const walk = new WalkMap(LANTERNQUAY_MAP);
/** Where a player arrives in the room. */
const SPAWN = { x: 2, z: 12 };
/** The size of a step when walking the whole island, in metres. */
const STEP = 0.5;

/**
 * Every spot a player can walk to from the spawn, on a grid a step apart,
 * going one step at a time as the page does.
 */
function reachable(): Set<string> {
  const key = (i: number, j: number) => `${i},${j}`;
  const seen = new Set([key(Math.round(SPAWN.x / STEP), Math.round(SPAWN.z / STEP))]);
  const queue: [number, number][] = [[Math.round(SPAWN.x / STEP), Math.round(SPAWN.z / STEP)]];
  while (queue.length > 0) {
    const [i, j] = queue.pop() as [number, number];
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const ni = i + di;
      const nj = j + dj;
      if (seen.has(key(ni, nj))) continue;
      const to = walk.step(i * STEP, j * STEP, ni * STEP, nj * STEP);
      if (to.x !== ni * STEP || to.z !== nj * STEP) continue;
      seen.add(key(ni, nj));
      queue.push([ni, nj]);
    }
  }
  return seen;
}

/** Walking the whole island takes a few seconds, so it is done once, when first needed. */
let walked: Set<string> | undefined;
const everywhere = () => {
  walked ??= reachable();
  return walked;
};
const canReach = (x: number, z: number, reach: number) =>
  [...everywhere()].some((spot) => {
    const [i = 0, j = 0] = spot.split(',').map(Number);
    return Math.hypot(i * STEP - x, j * STEP - z) <= reach - 0.3;
  });

describe('the walk map of Lanternquay', () => {
  it('lets a player stand where they arrive', () => {
    expect(walk.fits(SPAWN.x, SPAWN.z)).toBe(true);
  });

  it('can walk from the dock to the shops, the wardrobe, the notice board and the shut doors', {
    timeout: 30_000,
  }, () => {
    for (const place of [
      ...SHOPS.merchants,
      ...SHOPS.rodShops,
      ...NOTICES.boards,
      ...NOTICES.doors,
    ]) {
      expect(canReach(place.x, place.z, place.reach), `${place.x}, ${place.z}`).toBe(true);
    }
    for (const wardrobe of LOOKS.wardrobes) {
      expect(canReach(wardrobe.x, wardrobe.z, LOOKS.wardrobeReach)).toBe(true);
    }
  });

  it('can walk up onto the terrace by the steps', () => {
    // On the terrace, in front of the tackle shop's door.
    expect(walk.onLand(-3.9, -1.5)).toBe(true);
    expect(canReach(-3.9, -1.5, 0.6)).toBe(true);
  });

  it('keeps players out of deep water, off the edge of the dock and out of walls', () => {
    // Out at sea, and just off the side of the dock.
    expect(walk.fits(2, 40)).toBe(false);
    expect(walk.fits(0, -60)).toBe(false);
    expect(walk.fits(0.5, 16)).toBe(false);
    // Inside the tackle shop, and in the trunk of a tree.
    expect(walk.fits(-3.9, -4)).toBe(false);
    expect(walk.fits(7.0, 0.9)).toBe(false);
    // Nothing walked to is out at sea: the island is about 80 m across and 62 m deep,
    // and the docks reach 20 m out.
    for (const spot of everywhere()) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      expect(Math.abs(i * STEP)).toBeLessThan(44);
      expect(j * STEP).toBeGreaterThan(-54);
      expect(j * STEP).toBeLessThan(29);
    }
  });

  it('lets a player wade a little way into the shallows', () => {
    // The south beach ends near z = -52.6.
    expect(walk.onLand(0, -53.4)).toBe(false);
    expect(walk.fits(0, -53.4)).toBe(true);
    expect(walk.fits(0, -55)).toBe(false);
  });

  it('does not let anyone climb the terrace except by the steps', () => {
    // Straight up the bank east of the steps, where its edge runs at a slant.
    expect(walk.crossesWall(-1, 0, -1, -2)).toBe(true);
    expect(walk.step(-1, -0.5, -1, -0.8)).toEqual({ x: -1, z: -0.5 });
    // Up the steps.
    expect(walk.crossesWall(-3.4, 0.6, -3.4, -1.2)).toBe(false);
  });

  it('can walk all round the island: the market lane, the harbour, the wood, over the stream and up the cliff', () => {
    for (const [x, z] of [
      [10.4, -12], // The market lane.
      [17, -1], // The harbour road, by the harbourmaster's hut.
      [21.2, -18], // The lane past the houses.
      [0, -48], // The south beach.
      [-30, -20], // The wood.
      [-22, 2.8], // The footbridge over the stream.
      [-34, 0], // The grove by the west beach.
      [36, 5], // The top of the cliff, by the lighthouse.
    ] as const) {
      expect(canReach(x, z, 1.3), `${x}, ${z}`).toBe(true);
    }
  });

  it('does not let anyone climb the cliff except by its stairs', () => {
    // Straight up the cliff's west face, and then up its stairs.
    expect(walk.crossesWall(28, -3, 31.5, -3)).toBe(true);
    expect(walk.crossesWall(STAIRS.x, STAIRS.z, STAIRS.x + 4, STAIRS.z)).toBe(false);
  });

  it('keeps players out of the stream and the pond except on the footbridge, and nobody fishes in them', () => {
    expect(walk.fits(-22, -6)).toBe(false);
    expect(walk.waterAt(-22, -6)).toBeUndefined();
    // The pond in the middle of the island, at the stream's head.
    expect(walk.fits(-8, -16.6)).toBe(false);
    expect(walk.waterAt(-8, -16.6)).toBeUndefined();
    expect(walk.fits(-22, 2.8)).toBe(true);
  });

  it('slides a player along whatever blocks them', () => {
    // Walking into the front of the tackle shop at a slant keeps the sideways part.
    const to = walk.step(-3.9, -1.6, -3.6, -1.9);
    expect(to.x).toBeCloseTo(-3.6);
    expect(to.z).toBeCloseTo(-1.6);
  });

  it('gives the room a little more room than the page', () => {
    // Where the page stops a player, the room still accepts them.
    for (const spot of everywhere()) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      expect(walk.fits(i * STEP, j * STEP, ROOM_SLACK)).toBe(true);
    }
    expect(walk.fits(0.9, 12)).toBe(false);
    expect(walk.fits(0.9, 12, ROOM_SLACK)).toBe(true);
  });

  it('finds a way round what is in the way', () => {
    const path = walk.route(SPAWN, { x: -3.9, z: -1.5 });
    expect(path).toBeDefined();
    const corners = path ?? [];
    expect(corners.at(-1)).toEqual({ x: -3.9, z: -1.5 });
    let from = SPAWN;
    for (const corner of corners) {
      expect(walk.crossesWall(from.x, from.z, corner.x, corner.z)).toBe(false);
      from = corner;
    }
    expect(walk.route(SPAWN, { x: 2, z: 40 })).toBeUndefined();
  });

  it('glances off a post walked into head on', () => {
    // Walking straight along the dock's edge into a lantern post.
    const lamp = LANTERNQUAY_MAP.obstacles.find(
      (spot) => spot.model === 'lantern-post' && spot.z > 21 && spot.z < 22,
    );
    if (!lamp) throw new Error('No lantern post on the dock');
    let at = { x: lamp.x - 0.2, z: lamp.z + 1.5 };
    expect(walk.fits(at.x, at.z)).toBe(true);
    for (let i = 0; i < 60; i++) at = walk.step(at.x, at.z, at.x, at.z - 0.06);
    expect(at.z).toBeLessThan(lamp.z - 0.5);
  });

  it('lets a player out who is somewhere they should not be', () => {
    expect(walk.step(2, 40, 2, 39.5)).toEqual({ x: 2, z: 39.5 });
  });

  it('knows the waters by how they look', () => {
    expect(walk.waterAt(2, 30)).toBe('harbour');
    expect(walk.waterAt(-1, 18)).toBe('harbour');
    // Off the cliff and down the east coast, and the open sea round the rest.
    expect(walk.waterAt(36, 16)).toBe('rocks');
    expect(walk.waterAt(46, -20)).toBe('rocks');
    expect(walk.waterAt(0, -60)).toBe('shallows');
    expect(walk.waterAt(-60, 0)).toBe('shallows');
    // Land and the dock are not water.
    expect(walk.waterAt(0, 0)).toBeUndefined();
    expect(walk.waterAt(2, 16)).toBeUndefined();
  });

  it('lands a cast from the end of the dock in the harbour', () => {
    const spot = castLanding(2, 24.5, 0, 0.6, CAST_RULES);
    expect(walk.waterAt(spot.x, spot.z)).toBe('harbour');
  });
});

describe('the paths of Lanternquay', () => {
  /** The old quay's paving: quay to the well, on to the shop's steps, and to the hut's door. */
  const OLD_QUAY = [
    [
      [2, 5.3],
      [1.9, 2.5],
      [-0.9, 2.2],
      [-2.9, 1.1],
      [-3.4, 0.6],
    ],
    [
      [1.9, 2.5],
      [3.9, 0.3],
      [4.0, -1.0],
    ],
    // Over the footbridge, from the west road's east end to its west end.
    [
      [-16.8, 3],
      [-22, 2.8],
      [-27.2, 2.8],
    ],
  ] as const;

  it('can all be walked from end to end without stopping', () => {
    for (const path of [...ISLAND_PATHS, ...OLD_QUAY]) {
      const [first] = path;
      if (!first) continue;
      let at = { x: first[0], z: first[1] };
      expect(walk.fits(at.x, at.z), `${at.x}, ${at.z}`).toBe(true);
      for (const [x, z] of path.slice(1)) {
        const steps = Math.ceil(Math.hypot(x - at.x, z - at.z) / 0.1);
        const from = at;
        for (let k = 1; k <= steps; k++) {
          const to = {
            x: from.x + ((x - from.x) * k) / steps,
            z: from.z + ((z - from.z) * k) / steps,
          };
          at = walk.step(at.x, at.z, to.x, to.z);
          expect(
            Math.hypot(at.x - to.x, at.z - to.z),
            `stopped near ${to.x.toFixed(1)}, ${to.z.toFixed(1)}`,
          ).toBeLessThan(0.05);
        }
      }
    }
  });

  // One test for each, as the search for a way takes seconds on a busy computer.
  it.each(TOWNSFOLK.people)(
    'can walk up to $name, who stands in the way',
    { timeout: 30_000 },
    (person) => {
      expect(walk.fits(person.x, person.z)).toBe(false);
      // Some spot within talking reach can be walked to from the spawn.
      const near = Array.from({ length: 16 }, (_, i) => ({
        x: person.x + (person.reach - 0.6) * Math.sin((i * Math.PI) / 8),
        z: person.z + (person.reach - 0.6) * Math.cos((i * Math.PI) / 8),
      })).filter((spot) => walk.fits(spot.x, spot.z));
      expect(near.some((spot) => walk.route(SPAWN, spot) !== undefined)).toBe(true);
    },
  );

  it('can walk out along the boat dock to its end and both berths', { timeout: 30_000 }, () => {
    for (const goal of [
      { x: BOAT_DOCK.x, z: BOAT_DOCK.z + 10.6 },
      { x: 14.2, z: 11.6 },
      { x: 14.2, z: 16.2 },
    ]) {
      expect(walk.route(SPAWN, goal), `${goal.x}, ${goal.z}`).toBeDefined();
    }
  });
});
