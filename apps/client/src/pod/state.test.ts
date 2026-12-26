import { POD } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { BREATHS, dipOf, lieOf } from './state';

describe('the travelling whales as drawn', () => {
  it('has each breathe in full, with her back out of the water', () => {
    POD.whales.forEach(({ size }, i) => {
      const seen = new Set<number>();
      for (let s = 0; s < 12; s += 1 / 8) {
        const { breath, y } = lieOf(s, i, size, true, 0);
        if (breath === undefined) continue;
        seen.add(breath);
        expect(y).toBeGreaterThan(-0.2);
      }
      expect(seen.size).toBe(BREATHS);
    });
  });

  it('has nothing of her above the water with a boat over her', () => {
    expect(dipOf(12)).toBe(0);
    expect(dipOf(1)).toBe(1);
    // Her ridge stands 1.16 m over her line.
    for (let s = 0; s < 12; s += 0.1) {
      expect(lieOf(s, 0, 1, true, dipOf(0)).y).toBeLessThan(-1.6);
      expect(lieOf(s, 0, 1, true, 1).breath).toBeUndefined();
    }
  });
});
