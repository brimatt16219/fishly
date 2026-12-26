import { CRATES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { crateState, lookOfThing, oddsWords } from './crateWords';

describe('what a crate says of itself', () => {
  it('knows every look in it, and gives odds that come to a hundred', () => {
    for (const crate of CRATES) {
      const { holds, left, sure } = crateState(crate, () => false, 0);
      expect(holds.every(({ thing }) => lookOfThing(thing))).toBe(true);
      expect(left).toBe(crate.holds.length);
      expect(holds.reduce((sum, { share = 0 }) => sum + share, 0)).toBeCloseTo(1);
      expect(sure).toContain(`${crate.sure}th`);
    }
  });
  it('leaves out what is theirs, and says when the best is certain', () => {
    const [crate] = CRATES;
    if (!crate) throw new Error('No crate');
    const first = crate.holds[0]?.thing;
    const some = crateState(crate, (thing) => thing === first, crate.sure - 2);
    expect(some.holds[0]?.share).toBeUndefined();
    expect(some.sure).toContain('2nd');
    const next = crateState(crate, () => false, crate.sure - 1);
    expect(next.holds.find(({ thing }) => thing === crate.best)?.share).toBe(1);
    expect(next.sure).toContain('for certain');
    expect(crateState(crate, () => true, 9)).toMatchObject({ left: 0 });
    expect(crateState(crate, () => true, 9).sure).toBeUndefined();
  });
  it('rounds no small chance away', () => {
    expect([0.02, 0.18, 1, 0].map(oddsWords)).toEqual(['2.0%', '18%', '100%', '0%']);
  });
});
