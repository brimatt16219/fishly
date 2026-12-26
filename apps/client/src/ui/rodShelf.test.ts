import { RODS, type Rod } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { readRodShelf, rodShelfText, shelved } from './rodShelf';

const rods = RODS.slice(0, 6);
const words = (rod: Rod): string => rod.name;
const none = (): number => 0;

describe('the rods in the bag', () => {
  it('are found by any part of what is said of them', () => {
    const one = rods[2] as Rod;
    const found = shelved(rods, readRodShelf(null), one.name.toUpperCase(), words, none);
    expect(found).toContain(one);
    expect(shelved(rods, readRodShelf(null), 'zzzz', words, none)).toEqual([]);
  });

  it('keep the starred on top, whatever the order', () => {
    const last = rods.at(-1) as Rod;
    for (const sort of ['usual', 'luck'] as const) {
      const shelf = { sort, stars: new Set([last.id]) };
      expect(shelved(rods, shelf, '', words, none)[0]).toBe(last);
    }
  });

  it('are put in order by a figure', () => {
    const luck = shelved(rods, { sort: 'luck', stars: new Set() }, '', words, none).map(
      (rod) => rod.stats.luck,
    );
    expect(luck).toEqual([...luck].sort((a, b) => b - a));
  });

  it('take nothing from a damaged store, and keep what was chosen', () => {
    expect(readRodShelf('null').sort).toBe('usual');
    expect(readRodShelf('nonsense').stars.size).toBe(0);
    const kept = readRodShelf(rodShelfText({ sort: 'calm', stars: new Set(['a']) }));
    expect([kept.sort, [...kept.stars]]).toEqual(['calm', ['a']]);
  });
});
