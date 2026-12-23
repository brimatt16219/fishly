import './proving.ts';

import { SEA, SEA_MAP } from '@fishly/content';
import { ISLETS } from '@fishly/content/lanternquay';
import { CONTENT, validate } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { placeAt, toPlace } from './chart.ts';
import { WalkMap } from './walk.ts';

/** Large places, tried on the proving ground, which only this file and a developer's own game have. */
const place = SEA.places.find(({ id }) => id === 'proving-ground');
if (!place) throw new Error('No proving ground');
const parts = ISLETS.filter(({ part }) => part?.of === place.id);
const walk = new WalkMap(SEA_MAP);
const at = (x: number, z: number) => ({ x: place.x + x, z: place.z + z });

describe('a large place', () => {
  it('keeps the rules of the game data', () => {
    expect(validate(CONTENT)).toEqual([]);
  });

  it('comes in parts that cover all of it, each with as much on it as a dense area has', () => {
    expect(parts).toHaveLength(10);
    const covered = parts.reduce((sum, { part }) => {
      const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] = part?.box ?? [];
      return sum + (maxX - minX) * (maxZ - minZ);
    }, 0);
    expect(covered).toBe(400 * 200);
    const things = parts.reduce((sum, { things, lamps }) => sum + things.length + lamps.length, 0);
    // Coral Steps has about 360 on 7,800 square metres.
    const coral = ISLETS.find(({ id }) => id === 'coral-steps');
    const dense = ((coral?.things.length ?? 0) + (coral?.lamps.length ?? 0)) / 7800;
    expect(things / covered).toBeGreaterThan(dense * 0.9);
  });

  it('is walked from its dock to its far corner, over every border between parts and up every step', () => {
    let from = at(0, 88);
    const way: [number, number][] = [
      [-12, 80],
      [-12, 55],
      [20, 40],
      [20, 15],
      [68, 0],
      [68, -25],
      [100, -40],
      [100, -65],
      [190, -80],
    ];
    for (const [x, z] of way) {
      const to = at(x, z);
      expect(walk.route(from, to, 0.5, 120), `${x}, ${z}`).toBeDefined();
      from = to;
    }
    // And along a band from one end to the other.
    expect(walk.route(at(-195, 0), at(195, 0), 0.5, 420)).toBeDefined();
  });

  it('has ground without a gap where two parts meet', () => {
    for (const x of [-120, -40, 40, 120]) {
      for (let z = -90; z <= 90; z += 0.5) {
        const spot = at(x, z);
        expect(walk.onLand(spot.x, spot.z), `${x}, ${z}`).toBe(true);
      }
    }
    for (let x = -199; x < 199; x += 0.5) expect(walk.onLand(at(x, 0).x, at(x, 0).z)).toBe(true);
  });

  it('is as near as its nearest side, long as it is', () => {
    expect(toPlace(place, place.x, place.z + 130)).toBe(30);
    expect(toPlace(place, place.x + 230, place.z)).toBe(30);
    expect(toPlace(place, place.x + 190, place.z)).toBe(-10);
    expect(placeAt(SEA, place.x, place.z + 90)?.id).toBe(place.id);
    expect(placeAt(SEA, place.x, place.z + 110)).toBeUndefined();
  });

  it('is no slower to walk on than a small one', () => {
    const time = (x: number, z: number): number => {
      const from = performance.now();
      for (let i = 0; i < 4000; i++) walk.step(x + (i % 40) * 0.1, z, x + (i % 40) * 0.1 + 0.2, z);
      return performance.now() - from;
    };
    time(place.x, place.z);
    const here = Math.min(...[0, 1, 2].map(() => time(place.x - 100, place.z + 40)));
    // A step is checked some 200 times a second in a full room: a fiftieth of a millisecond each is plenty.
    expect(here / 4000).toBeLessThan(0.05);
  });
});
