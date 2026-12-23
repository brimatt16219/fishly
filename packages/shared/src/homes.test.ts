import { BELL, HOMES, SEA_MAP } from '@fishly/content';
import { HIGH_MOSS, MOSS_LAMPS, OLD_HOUSES } from '@fishly/content/lanternquay';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { drawStray, readHomeRequest } from './homes.ts';
import { ROOM_SLACK, WalkMap } from './walk.ts';

const still = new WalkMap(SEA_MAP);
const rung = still.with(
  (SEA_MAP.ways ?? []).filter(({ open }) => open.some(({ by }) => by === 'bell')).map((w) => w.id),
);
const speed = CONTENT.world.walkSpeed;
const FEN = { x: -316, z: -236 };

/** Somewhere to stand within reach of a spot. */
const beside = (map: WalkMap, { x, z }: { x: number; z: number }, reach: number) =>
  Array.from({ length: 60 }, (_, i) => ({
    x: x + Math.sin(i * 0.9) * reach * 0.94 * ((i % 10) / 10),
    z: z + Math.cos(i * 0.9) * reach * 0.94 * ((i % 10) / 10),
  })).find((spot) => map.fits(spot.x, spot.z));

const metres = (path: readonly { x: number; z: number }[], from: { x: number; z: number }) =>
  path.reduce(
    ({ sum, last }, at) => ({ sum: sum + Math.hypot(at.x - last.x, at.z - last.z), last: at }),
    { sum: 0, last: from },
  ).sum;

describe('seeing somebody home', () => {
  it('names houses that the island has, each with a lamp on the Moss', () => {
    const ids = HOMES.houses.map(({ house }) => house).sort();
    expect(OLD_HOUSES.map(({ id }) => id).sort()).toEqual(ids);
    expect(MOSS_LAMPS.map(({ house }) => house).sort()).toEqual(ids);
  });

  it('has everybody who is lost standing where one can walk to them with no bell', () => {
    for (const stray of HOMES.strays) {
      const spot = beside(still, stray, HOMES.reach.hand);
      expect(spot, stray.id).toBeDefined();
      if (spot) expect(still.route({ x: -278, z: -203.4 }, spot, 0.5, 120), stray.id).toBeDefined();
    }
  });

  it('has every door within a walk of everybody, with time for a wrong one on the way', () => {
    const doors = HOMES.houses.map((home) => ({
      home,
      spot: beside(rung, home, HOMES.reach.door),
    }));
    for (const { home, spot } of doors) expect(spot, home.house).toBeDefined();
    let longest = 0;
    for (const stray of HOMES.strays) {
      const from = beside(rung, stray, HOMES.reach.hand);
      if (!from) continue;
      for (const { home, spot } of doors) {
        if (!spot) continue;
        const path = rung.route(from, spot, 0.5, 120);
        expect(path, `${stray.id} to ${home.house}`).toBeDefined();
        if (path) longest = Math.max(longest, metres(path, from) / speed);
      }
    }
    expect(longest).toBeLessThan(BELL.rings / 2);
  }, 60_000);

  it('lets one cast into the light of every house from firm ground once the bell is still', () => {
    const { most } = CONTENT.cast.distance;
    for (const { house, light } of HOMES.houses) {
      const { within } = HOMES.lit;
      const water = still.waterAt(light.x, light.z);
      expect(water?.area, house).toBe('mistmere-fen');
      const spots: { x: number; z: number }[] = [];
      for (let dx = -14; dx <= 14; dx += 0.5)
        for (let dz = -14; dz <= 14; dz += 0.5) {
          const away = Math.hypot(dx, dz);
          if (away < most + within - 1.2 && still.fits(light.x + dx, light.z + dz))
            spots.push({ x: light.x + dx, z: light.z + dz });
        }
      expect(spots.length, house).toBeGreaterThan(3);
    }
  });

  it('draws a dark house first, never the same again, and nobody at their own door', () => {
    const all = HOMES.houses.map(({ house }) => house);
    const known: string[] = [];
    let last: { stray?: string; house?: string } = {};
    let seed = 0.13;
    const random = () => {
      seed = (seed * 97.31) % 1;
      return seed;
    };
    for (let i = 0; i < all.length; i++) {
      const drawn = drawStray(HOMES, known, last, random);
      expect(drawn).toBeDefined();
      if (!drawn) return;
      expect(known).not.toContain(drawn.home.house);
      expect(
        Math.hypot(drawn.stray.x - drawn.home.x, drawn.stray.z - drawn.home.z),
      ).toBeGreaterThan(14);
      known.push(drawn.home.house);
      last = { stray: drawn.stray.id, house: drawn.home.house };
    }
    expect([...known].sort()).toEqual([...all].sort());
    // Once every house has its lamp, it goes on, but not to the same door twice running.
    for (let i = 0; i < 40; i++) {
      const drawn = drawStray(HOMES, known, last, random);
      expect(drawn?.home.house).not.toBe(last.house);
      expect(drawn?.stray.id).not.toBe(last.stray);
      last = { stray: drawn?.stray.id ?? '', house: drawn?.home.house ?? '' };
    }
  });

  it('is asked for in one form only', () => {
    expect(readHomeRequest({ type: 'hand' })).toEqual({ type: 'hand' });
    expect(readHomeRequest({ type: 'knock', house: 'potters' })).toBeDefined();
    expect(readHomeRequest({ type: 'knock' })).toBeUndefined();
    expect(readHomeRequest({ type: 'knock', house: 'x'.repeat(60) })).toBeUndefined();
    expect(readHomeRequest('hand')).toBeUndefined();
  });
});

describe('the High Moss', () => {
  const at = ({ x, z }: { x: number; z: number }) => ({ x: FEN.x + x, z: FEN.z + z });

  it('is climbed on foot from the pier to its top, and its pool is fished from there', () => {
    const [lamp] = MOSS_LAMPS;
    const top = lamp && beside(still, at(lamp), 2);
    expect(top).toBeDefined();
    if (!top) return;
    expect(still.route({ x: -278, z: -203.4 }, top, 0.5, 130)).toBeDefined();
    const outline = HIGH_MOSS.pools[0].outline;
    const middle = outline.reduce((sum, [x, z]) => ({ x: sum.x + x, z: sum.z + z }), {
      x: 0,
      z: 0,
    });
    const eye = at({ x: middle.x / outline.length, z: middle.z / outline.length });
    expect(still.waterAt(eye.x, eye.z)).toMatchObject({ habitat: 'high-water' });
    expect(still.castReaches(top.x, top.z, eye.x, eye.z)).toBe(true);
    // From the foot nobody throws a line up onto it.
    expect(still.castReaches(-278, -203.4, eye.x, eye.z)).toBe(false);
  });

  it('is climbed by its steps and nowhere else', () => {
    // Straight up any of its faces there is a wall.
    let walls = 0;
    for (const { outline } of HIGH_MOSS.terraces) {
      outline.forEach(([ax, az], i) => {
        const [bx, bz] = outline[(i + 1) % outline.length] ?? [ax, az];
        const [x, z] = [FEN.x + (ax + bx) / 2, FEN.z + (az + bz) / 2];
        if (!still.fits(x, z, ROOM_SLACK)) walls += 1;
      });
    }
    const edges = HIGH_MOSS.terraces.reduce((sum, { outline }) => sum + outline.length, 0);
    expect(walls).toBeGreaterThanOrEqual(edges - 3);
  });
});
