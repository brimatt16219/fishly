import { BEHAVIOURS } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import type { Tell } from './bite.ts';
import { TWO_GONE, twoInOne, twoOutOf } from './twoShadows.ts';

describe('two shadows in one number', () => {
  it('says what went in, for every size and way of moving', () => {
    const all = BEHAVIOURS.flatMap((motion) =>
      ([1, 2, 3] as const).map((splash): Tell => ({ splash, motion })),
    );
    const seen = new Set<number>();
    for (const left of all) {
      for (const right of all) {
        for (const chosen of [0, 1] as const) {
          const two = { tells: [left, right] as const, chosen };
          const n = twoInOne(two);
          expect(twoOutOf(n)).toEqual(two);
          seen.add(n);
        }
      }
    }
    expect(seen.size).toBe(all.length ** 2 * 2);
    expect(seen.has(TWO_GONE)).toBe(false);
  });

  it('says nothing for anything else', () => {
    for (const n of [TWO_GONE, -1, 1.5, 1e9, Number.NaN]) expect(twoOutOf(n)).toBeUndefined();
  });
});
