import { describe, expect, it } from 'vitest';
import { SHOPS, TOWNSFOLK } from './index.ts';

describe('The counters where fish are sold', () => {
  it('let one talk to whoever stands right behind them', () => {
    for (const { x, z, person } of SHOPS.merchants) {
      const behind = TOWNSFOLK.people.find((one) => Math.hypot(one.x - x, one.z - z) < 1.5);
      if (behind) expect(person, `${behind.name}, at ${x}, ${z}`).toBe(behind.id);
    }
  });
});
