import { CRATES } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { drawFrom, isSure, oddsOf } from './crates.ts';

const total = (odds: { share: number }[]): number =>
  odds.reduce((sum, { share }) => sum + share, 0);

describe.each(CRATES)('the $name', (crate) => {
  it('gives everything in it once, whatever is rolled, and then nothing', () => {
    for (const roll of [0, 0.3, 0.77, 0.999999, 1]) {
      const owned = new Set<string>();
      const has = (thing: string): boolean => owned.has(thing);
      for (let opened = 0; opened < crate.holds.length; opened++) {
        expect(total(oddsOf(crate, has, opened))).toBeCloseTo(1);
        const thing = drawFrom(crate, has, opened, roll) ?? '';
        expect(crate.holds.some((one) => one.thing === thing)).toBe(true);
        expect(has(thing)).toBe(false);
        owned.add(thing);
        // What is promised in words.
        if (opened + 1 >= crate.sure) expect(has(crate.best)).toBe(true);
      }
      expect(owned.size).toBe(crate.holds.length);
      expect(drawFrom(crate, has, 99, roll)).toBeUndefined();
      expect(oddsOf(crate, has, 99)).toEqual([]);
    }
  });

  it('is likelier for the rest once something of it was bought by itself', () => {
    const [first] = crate.holds;
    const ofBest = (has: (thing: string) => boolean): number =>
      oddsOf(crate, has, 0).find(({ thing }) => thing === crate.best)?.share ?? 0;
    expect(ofBest((one) => one === first?.thing)).toBeGreaterThan(ofBest(() => false));
    expect(isSure(crate, (one) => one === crate.best, 99)).toBe(false);
  });

  it('draws by the odds that are shown', () => {
    const count = new Map<string, number>();
    for (let i = 0; i < 10_000; i++) {
      const thing = drawFrom(crate, () => false, 0, i / 10_000) ?? '';
      count.set(thing, (count.get(thing) ?? 0) + 1);
    }
    for (const { thing, share } of oddsOf(crate, () => false, 0)) {
      expect((count.get(thing) ?? 0) / 10_000).toBeCloseTo(share, 2);
    }
  });
});
