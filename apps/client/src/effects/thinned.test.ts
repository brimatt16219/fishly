import { describe, expect, it } from 'vitest';
import type { OthersSparks } from '../ui/settings';
import type { Spark, Sparks } from './Sparks';
import { thinned } from './thinned';

describe("other players' sparks", () => {
  it('are all, one in three or none, as chosen', () => {
    let much: OthersSparks = 'all';
    let flown = 0;
    const some = thinned({ add: () => flown++ } as unknown as Sparks, () => much);
    for (const [choice, expected] of [
      ['all', 9],
      ['few', 3],
      ['none', 0],
    ] as const) {
      much = choice;
      flown = 0;
      for (let i = 0; i < 9; i++) some.add({} as Spark);
      expect(flown).toBe(expected);
    }
  });
});
