import { CAST_RULES, LANTERNQUAY_MAP, LOOKS, SHOPS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { castLanding } from './cast.ts';
import { ROOM_SLACK, WalkMap } from './walk.ts';

const walk = new WalkMap(LANTERNQUAY_MAP);
/** Where a player arrives in the room. */
const SPAWN = { x: 2, z: 12 };
/** The size of a step when walking the whole island, in metres. */
const STEP = 0.25;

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

const walkable = reachable();
const canReach = (x: number, z: number, reach: number) =>
  [...walkable].some((spot) => {
    const [i = 0, j = 0] = spot.split(',').map(Number);
    return Math.hypot(i * STEP - x, j * STEP - z) <= reach - 0.3;
  });

describe('the walk map of Lanternquay', () => {
  it('lets a player stand where they arrive', () => {
    expect(walk.fits(SPAWN.x, SPAWN.z)).toBe(true);
  });

  it('can walk from the dock to the fish stall, the rod shop and the wardrobe', () => {
    for (const place of [...SHOPS.merchants, ...SHOPS.rodShops]) {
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
    expect(walk.fits(-20, 0)).toBe(false);
    expect(walk.fits(0.5, 16)).toBe(false);
    // Inside the tackle shop, and in the trunk of a tree.
    expect(walk.fits(-3.9, -4)).toBe(false);
    expect(walk.fits(7.0, 0.9)).toBe(false);
    // Nothing walked to is out at sea.
    for (const spot of walkable) {
      const [i = 0, j = 0] = spot.split(',').map(Number);
      expect(Math.hypot(i * STEP - 1, j * STEP - 6)).toBeLessThan(30);
    }
  });

  it('lets a player wade a little way into the shallows', () => {
    // The beach on the west side ends near x = -12.
    expect(walk.fits(-12.8, -3)).toBe(true);
    expect(walk.fits(-14, -3)).toBe(false);
  });

  it('does not let anyone climb the terrace except by the steps', () => {
    // Straight up the bank east of the steps, where its edge runs at a slant.
    expect(walk.crossesWall(-1, 0, -1, -2)).toBe(true);
    expect(walk.step(-1, -0.5, -1, -0.8)).toEqual({ x: -1, z: -0.5 });
    // Up the steps.
    expect(walk.crossesWall(-3.4, 0.6, -3.4, -1.2)).toBe(false);
  });

  it('slides a player along whatever blocks them', () => {
    // Walking into the front of the tackle shop at a slant keeps the sideways part.
    const to = walk.step(-3.9, -1.6, -3.6, -1.9);
    expect(to.x).toBeCloseTo(-3.6);
    expect(to.z).toBeCloseTo(-1.6);
  });

  it('gives the room a little more room than the page', () => {
    // Where the page stops a player, the room still accepts them.
    for (const spot of walkable) {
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
    expect(walk.waterAt(13, 0)).toBe('rocks');
    expect(walk.waterAt(-14, 0)).toBe('shallows');
    // Land and the dock are not water.
    expect(walk.waterAt(0, 0)).toBeUndefined();
    expect(walk.waterAt(2, 16)).toBeUndefined();
  });

  it('lands a cast from the end of the dock in the harbour', () => {
    const spot = castLanding(2, 24.5, 0, 0.6, CAST_RULES);
    expect(walk.waterAt(spot.x, spot.z)).toBe('harbour');
  });
});
