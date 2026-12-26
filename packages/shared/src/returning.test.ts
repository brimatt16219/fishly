import { UNLANDED } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { castAfter, castsUntil, comesBack, readReturning, writeReturning } from './returning.ts';
import type { LostFish } from './unlanded.ts';

const RULES = UNLANDED.back;
const lost = (id: string, at: number, habitat = 'harbour'): LostFish => ({
  ...{ id, at, habitat, fishId: `fish-${id}`, grams: 900, size: 'normal', rarity: 'epic' },
  ...{ splash: 2, area: 'lanternquay', how: 'slipped', said: [] },
});
const HARBOUR = { area: 'lanternquay', habitat: 'harbour' } as const;
const weighs = () => 500;

describe('a great one that got away', () => {
  it('comes back within thirty casts, and not at once', () => {
    expect(castsUntil(RULES, 0)).toBe(5);
    expect(castsUntil(RULES, 0.999_999)).toBe(30);
    expect(castsUntil(RULES, 1)).toBe(30);
    expect(comesBack(RULES, 'rare')).toBe(false);
    expect(comesBack(RULES, 'epic')).toBe(true);
    expect(comesBack(RULES, 'mythic')).toBe(true);
  });

  it('is a cast nearer for each cast into its own water, and for no other', () => {
    const before = new Map([['a', 2]]);
    const fish = [lost('a', 1)];
    const elsewhere = castAfter(before, fish, { ...HARBOUR, habitat: 'reef' }, 1000, weighs);
    expect(elsewhere.returning).toBe(before);
    const one = castAfter(before, fish, HARBOUR, 1000, weighs);
    expect(one).toEqual({ returning: new Map([['a', 1]]) });
    const two = castAfter(one.returning, fish, HARBOUR, 1000, weighs);
    expect(two.bites?.id).toBe('a');
    // Pulled in too soon, it is there for the next cast.
    expect(castAfter(two.returning, fish, HARBOUR, 1000, weighs).bites?.id).toBe('a');
  });

  it('waits for a rod that can hold it, and one after the other', () => {
    const due = new Map([
      ['a', 0],
      ['b', 0],
    ]);
    const fish = [lost('b', 2), lost('a', 1)];
    expect(castAfter(due, fish, HARBOUR, 1000, weighs).bites?.id).toBe('a');
    expect(castAfter(due, fish, HARBOUR, 499, weighs).bites).toBeUndefined();
    // A fish since taken out of the game does not bite.
    expect(castAfter(due, fish, HARBOUR, 1000, () => undefined).bites).toBeUndefined();
  });

  it('is kept as lines, and what no line can say is left out', () => {
    const returning = new Map([
      ['a', 0],
      ['b', 17],
    ]);
    expect(readReturning({ found: writeReturning(returning) })).toEqual(returning);
    expect(readReturning({ found: ['a', 'b:-1', 'c:x', ':3'] }).size).toBe(0);
  });
});
