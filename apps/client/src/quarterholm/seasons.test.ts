import { QUARTERS, type Season } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { SEASON_LOOKS } from '../weather/looks';
import { LIES, MIDDLE, seasonShares, tuftsAt, washAt } from './seasons';

const at = (x: number, z: number) => [MIDDLE.x + x, MIDDLE.z + z] as const;
const washed = (x: number, z: number) => washAt(SEASON_LOOKS, SEASON_LOOKS.spring, ...at(x, z));

describe('the seasons as they are seen', () => {
  it('lie a quarter turn apart, in the order of the year', () => {
    QUARTERS.order.forEach((season, i) => {
      const next = QUARTERS.order[(i + 1) % 4] as Season;
      const turn = LIES[season] - LIES[next];
      expect(((turn % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).toBeCloseTo(Math.PI / 2);
    });
  });

  it('wash the picture as each is elsewhere, in the middle of its quarter', () => {
    for (const season of QUARTERS.order) {
      const [x, z] = [Math.sin(LIES[season]) * 12, Math.cos(LIES[season]) * 12];
      expect(seasonShares(...at(x, z))[season]).toBeCloseTo(1);
      const look = washed(x, z);
      SEASON_LOOKS[season].tint.forEach((part, i) => {
        expect(look.tint[i]).toBeCloseTo(part);
      });
      expect(look.saturation).toBeCloseTo(SEASON_LOOKS[season].saturation);
    }
    // Out at sea it is the real one's, itself.
    expect(washed(0, 220)).toBe(SEASON_LOOKS.spring);
  });

  it('never jump as a player walks over a line, or sails in', () => {
    const paths = [
      (t: number) => washed(-8 + 16 * t, -9),
      (t: number) => washed(7, 8 - 16 * t),
      (t: number) => washed(-6 + 12 * t, -6 + 12 * t),
      (t: number) => washed(3, 50 - 40 * t),
    ];
    for (const path of paths) {
      // Steps of a tenth of a metre or less at a walk, and no more than that in a sail.
      for (let i = 0; i < 400; i++) {
        const [a, b] = [path(i / 400), path((i + 1) / 400)];
        a.tint.forEach((part, k) => {
          expect(Math.abs(part - (b.tint[k] ?? 0))).toBeLessThan(0.004);
        });
        expect(Math.abs(a.saturation - b.saturation)).toBeLessThan(0.006);
      }
    }
  });

  it('grow grass of their own, and none in the snow or on the paving', () => {
    expect(tuftsAt(...at(9, 9))).not.toEqual(tuftsAt(...at(9, -9)));
    expect(tuftsAt(...at(-9, -9))).toBeUndefined();
    expect(tuftsAt(...at(2, 3))).toBeUndefined();
  });
});
