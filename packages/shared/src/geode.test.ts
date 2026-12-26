import { GEMS, GEODE, HIDDEN_PLACES, QUESTS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  arrivesAfter,
  bareSeams,
  chip,
  chippedFound,
  crystalAt,
  geodeStage,
  geodeWater,
  lightLasts,
  readChipped,
  runLight,
  seamAt,
} from './geode.ts';

const pool = { area: GEODE.area, habitat: GEODE.habitat };
const fresh = GEODE.crystals.map(() => 0);

describe('the light in Dullstone', () => {
  it('ends at a point from every crystal, however they look', () => {
    for (let bits = 0; bits < 2 ** GEODE.crystals.length; bits++) {
      const ways = GEODE.crystals.map((_, i) => (bits >> i) & 1);
      for (const from of GEODE.crystals.keys()) {
        const run = runLight(GEODE, ways, from);
        expect(GEODE.points.map(({ id }) => id)).toContain(run.end);
        expect(new Set(run.path).size).toBe(run.path.length);
        // Just those it went by look the other way now.
        run.ways.forEach((way, i) => {
          expect(way !== ways[i]).toBe(run.path.includes(i));
        });
      }
    }
  });

  it('can be brought to each of the three in two taps at most', () => {
    const near = new Set<string>();
    for (const a of GEODE.crystals.keys()) {
      const one = runLight(GEODE, fresh, a);
      near.add(one.end);
      for (const b of GEODE.crystals.keys()) near.add(runLight(GEODE, one.ways, b).end);
    }
    expect(near.size).toBe(3);
  });

  it('lasts longer the farther it has come', () => {
    const far = runLight(GEODE, fresh, 0);
    const short = runLight(GEODE, fresh, 5);
    expect(far.path.length).toBeGreaterThan(short.path.length);
    expect(lightLasts(GEODE, far)).toBeGreaterThan(lightLasts(GEODE, short));
    const there = arrivesAfter(GEODE, far);
    expect(geodeStage(GEODE, far, there - 0.01)).toBe('runs');
    expect(geodeStage(GEODE, far, there)).toBe('lies');
    expect(geodeStage(GEODE, far, there + lightLasts(GEODE, far))).toBe('gone');
  });

  it('changes this pool alone', () => {
    for (const { id, habitat } of GEODE.points) {
      expect(geodeWater(GEODE, pool, id).habitat).toBe(habitat);
    }
    expect(geodeWater(GEODE, pool, undefined)).toBe(pool);
    const other = { area: GEODE.area, habitat: 'black-pool' };
    expect(geodeWater(GEODE, other, 'green')).toBe(other);
  });

  it('is sent by the nearest crystal within reach', () => {
    const [first] = GEODE.crystals;
    if (!first) throw new Error('No crystals');
    expect(crystalAt(GEODE, first.x + 0.5, first.z)).toBe(0);
    expect(crystalAt(GEODE, first.x + 60, first.z)).toBeUndefined();
  });
});

describe('the seams of gems', () => {
  it('each give one a day, and all of them again on the next', () => {
    const one = chip(readChipped(0, []), 'a', '2026-12-26');
    if (!one) throw new Error('A full seam gave nothing');
    expect(one).toEqual({ count: 1, day: '2026-12-26', seams: ['a'] });
    expect(chip(one, 'a', '2026-12-26')).toBeUndefined();
    // Nor by a clock that was set back.
    expect(chip(one, 'a', '2026-12-25')).toBeUndefined();
    expect(chip(one, 'b', '2026-12-26')?.seams).toEqual(['a', 'b']);
    expect(bareSeams(one, '2026-12-27')).toEqual([]);
    expect(chip(one, 'a', '2026-12-27')).toEqual({ count: 2, day: '2026-12-27', seams: ['a'] });
    expect(readChipped(1, chippedFound(one))).toEqual(one);
  });

  it('stand apart from each other and from what is hidden, and wait for an errand that there is', () => {
    expect(QUESTS.some(({ id }) => id === GEMS.quest)).toBe(true);
    for (const seam of GEMS.seams) {
      expect(seamAt(GEMS, seam.x, seam.z)?.id).toBe(seam.id);
      const near = ({ x, z }: { x: number; z: number }) =>
        Math.hypot(x - seam.x, z - seam.z) < GEMS.reach;
      expect(GEMS.seams.filter(near)).toHaveLength(1);
      expect(HIDDEN_PLACES.filter(near).map(({ id }) => id)).toEqual([]);
    }
  });
});
