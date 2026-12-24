import type { BagFish } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import {
  nextSort,
  REACHES,
  reachWords,
  readSort,
  SORTS,
  someOf,
  sorted,
  stepReach,
} from './bagList';

const fish = (id: string, fishId: string, grams: number, value: number): BagFish => ({
  id,
  fishId,
  grams,
  value,
  size: 'normal',
  favourite: false,
});

// Oldest first, as the room sends them.
const bag = [
  fish('a', 'wickfish', 1500, 90),
  fish('b', 'dock-sprat', 200, 2),
  fish('c', 'kelp-wrasse', 900, 26),
  fish('d', 'dock-sprat', 200, 100),
];
const ids = (list: readonly BagFish[]): string => list.map((entry) => entry.id).join('');

describe('the order of the bag', () => {
  it('puts the most first, and equal ones newest first', () => {
    expect(ids(sorted(bag, 'newest'))).toBe('dcba');
    expect(ids(sorted(bag, 'value'))).toBe('dacb');
    expect(ids(sorted(bag, 'weight'))).toBe('acdb');
    expect(ids(sorted(bag, 'rarity'))).toBe('acdb');
    expect(ids(bag)).toBe('abcd');
  });

  it('steps through every order, and reads back only one it knows', () => {
    let sort = readSort(null);
    const seen = SORTS.map(() => {
      const now = sort;
      sort = nextSort(sort);
      return now;
    });
    expect(seen).toEqual([...SORTS]);
    expect(sort).toBe('newest');
    expect(readSort('value')).toBe('value');
    expect(readSort('luck')).toBe('newest');
  });
});

describe('the fish a question names', () => {
  it('are the first three, and then a count', () => {
    expect(someOf(['Wickfish'])).toBe('Wickfish');
    expect(someOf(['A', 'B', 'C'])).toBe('A, B, C');
    expect(someOf(['A', 'B', 'C', 'D', 'E'])).toBe('A, B, C and 2 more');
  });
});

describe('how far Sell all reaches', () => {
  it('goes round from all fish through each rarity up to Mythic, and never to a wonder', () => {
    expect(REACHES.map(reachWords)).toEqual([
      'All but favourites',
      'Common only',
      'Up to Uncommon',
      'Up to Rare',
      'Up to Epic',
      'Up to Legendary',
      'Up to Mythic',
    ]);
    expect(stepReach(undefined, 1)).toBe('common');
    expect(stepReach(undefined, -1)).toBe('mythic');
    expect(stepReach('mythic', 1)).toBeUndefined();
  });
});
