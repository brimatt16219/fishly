import { describe, expect, it } from 'vitest';
import { GUST_FLOOR, GUST_SPACING, GUST_SPEED, gustAt } from './gust';

describe('gustAt', () => {
  it('stays between the floor and full strength everywhere', () => {
    for (let i = 0; i < 500; i++) {
      const gust = gustAt(i * 1.37 - 300, i * -0.91 + 120, i * 0.73, 0.8, 0.6);
      expect(gust).toBeGreaterThanOrEqual(GUST_FLOOR - 1e-9);
      expect(gust).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('gives the same answer for the same place and time', () => {
    expect(gustAt(3, 9, 12.5, 0.8, 0.6)).toBe(gustAt(3, 9, 12.5, 0.8, 0.6));
  });

  it('repeats one gust spacing further downwind', () => {
    const here = gustAt(5, 7, 20, 1, 0);
    const downwind = gustAt(5 + GUST_SPACING, 7, 20, 1, 0);
    expect(downwind).toBeCloseTo(here, 9);
  });

  it('reaches both a lull and a full gust along the wind', () => {
    let low = 1;
    let high = 0;
    for (let x = 0; x < GUST_SPACING; x += 0.1) {
      const gust = gustAt(x, 0, 0, 1, 0);
      low = Math.min(low, gust);
      high = Math.max(high, gust);
    }
    expect(low).toBeLessThan(GUST_FLOOR + 0.02);
    expect(high).toBeGreaterThan(0.98);
  });

  it('carries gusts downwind over time', () => {
    // With the wind along +X and no sideways change, a gust seen here now is
    // seen a little further on a moment later, apart from the slow wobble.
    const seconds = 0.2;
    const now = gustAt(4, 0, 10, 1, 0);
    const later = gustAt(4 + GUST_SPEED * seconds, 0, 10 + seconds, 1, 0);
    expect(later).toBeCloseTo(now, 1);
  });
});
