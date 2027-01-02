import { LEVELS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { levelAt, xpToNext, xpToReach } from './index.ts';

/** The climb as it was until January 2027, when its beginning was eased. Never change this. */
const asOnce = (level: number): number => Math.round(135 * (level + (level * level) / 100));
const levels = Array.from({ length: LEVELS.cap - 1 }, (_, i) => i + 1);

describe('the eased climb', () => {
  it('asks for no more than before at any level, so that nobody loses one', () => {
    let was = 0;
    for (const level of levels) {
      expect(xpToNext(level, LEVELS)).toBeLessThanOrEqual(asOnce(level));
      // Whoever had just come to a level, and whoever was just short of the next.
      expect(levelAt(was, LEVELS).level).toBeGreaterThanOrEqual(level);
      was += asOnce(level);
      expect(levelAt(was - 1, LEVELS).level).toBeGreaterThanOrEqual(level);
    }
    expect(xpToReach(LEVELS.cap, LEVELS)).toBeLessThanOrEqual(was);
  });

  it('rises at every level, and without a jump where the eased part ends', () => {
    for (const level of levels.slice(1)) {
      const here = xpToNext(level, LEVELS);
      expect(here).toBeGreaterThan(xpToNext(level - 1, LEVELS));
      if (level < 20) continue;
      expect(here / xpToNext(level - 1, LEVELS)).toBeLessThan(1.1);
    }
    for (const level of levels.slice(LEVELS.ease.until - 1)) {
      expect(xpToNext(level, LEVELS)).toBe(asOnce(level));
    }
  });
});
