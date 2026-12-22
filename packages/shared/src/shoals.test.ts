import { SEA_MAP } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import { describe, expect, it } from 'vitest';
import { type CatchConditions, rollCatch } from './catch.ts';
import { rollShoal, shoalAt } from './shoals.ts';
import { WalkMap } from './walk.ts';

const walk = new WalkMap(SEA_MAP);
const RULES = CONTENT.shoals;

describe('a shoal', () => {
  it('keeps to its own water and off every place, for as long as it lasts', () => {
    for (const habitat of new Set(RULES.waters)) {
      for (let seed = 0; seed < 150; seed++) {
        const shoal = rollShoal(CONTENT, walk, habitat, [], seed);
        expect(shoal, `${habitat} ${seed}`).toBeDefined();
        if (!shoal) continue;
        expect(shoal.lasts).toBeGreaterThanOrEqual(RULES.lasts.least);
        for (let part = 0; part <= 1; part += 0.05) {
          const { x, z } = shoalAt(shoal, shoal.lasts * part);
          expect(walk.waterAt(x, z)?.habitat).toBe(habitat);
          for (const place of CONTENT.sea.places) {
            // A little less than asked for, since only five points of the way are looked at.
            const apart = Math.hypot(x - place.x, z - place.z) - place.radius;
            expect(apart).toBeGreaterThan(RULES.fromPlaces - 5);
          }
        }
      }
    }
  });

  it('begins well away from the others', () => {
    const first = { x: 200, z: 100 };
    for (let seed = 0; seed < 200; seed++) {
      const shoal = rollShoal(CONTENT, walk, 'channels', [first], seed);
      if (shoal) expect(Math.hypot(shoal.x - 200, shoal.z - 100)).toBeGreaterThan(100);
    }
  });

  it('makes a bite come sooner, and changes nothing else', () => {
    const at: CatchConditions = {
      area: 'open-sea',
      habitat: 'channels',
      time: 'day',
      weather: 'clear',
      season: 'summer',
      rod: { lure: 20, luck: 25, control: 10, calm: 10, strength: 600 },
    };
    for (let seed = 0; seed < 300; seed++) {
      const plain = rollCatch(CONTENT, at, seed);
      const inShoal = rollCatch(CONTENT, { ...at, wait: RULES.wait }, seed);
      if (!plain || !inShoal) throw new Error('nothing bit');
      expect(inShoal).toEqual({ ...plain, waitMs: inShoal.waitMs });
      expect(inShoal.waitMs / plain.waitMs).toBeCloseTo(RULES.wait, 2);
    }
  });
});
