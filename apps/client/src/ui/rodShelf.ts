/**
 * Looking for a rod among many in the bag (task 5.62): a few typed letters, an order, and a star
 * that keeps a rod on top. The stars and the order are this device's own, like the way fish are
 * sorted.
 */

import type { Rod } from '@fishly/content';

export const ROD_SORTS = [
  'usual',
  'luck',
  'lure',
  'control',
  'calm',
  'strength',
  'landed',
] as const;
export type RodSort = (typeof ROD_SORTS)[number];

export const ROD_SORT_NAMES: Readonly<Record<RodSort, string>> = {
  usual: 'As found',
  luck: 'Most luck',
  lure: 'Most lure',
  control: 'Most control',
  calm: 'Most calm',
  strength: 'Strongest',
  landed: 'Most landed',
};

export interface RodShelf {
  sort: RodSort;
  stars: ReadonlySet<string>;
}

/** The browser storage key. */
export const ROD_SHELF_STORE = 'fishly.rodShelf';

export function readRodShelf(stored: string | null): RodShelf {
  let found: { sort?: unknown; stars?: unknown } = {};
  try {
    found = (stored ? JSON.parse(stored) : {}) ?? {};
  } catch {
    // Damaged: no stars, and the usual order.
  }
  const stars = Array.isArray(found.stars) ? found.stars : [];
  return {
    sort: ROD_SORTS.find((sort) => sort === found.sort) ?? 'usual',
    stars: new Set(stars.filter((id): id is string => typeof id === 'string')),
  };
}

export const rodShelfText = ({ sort, stars }: RodShelf): string =>
  JSON.stringify({ sort, stars: [...stars] });

/**
 * The rods that what is typed is found in, in the chosen order, the starred ones first. `words`
 * is everything said of a rod, so that "coat" or "lava" finds it as its name does.
 */
export function shelved(
  rods: readonly Rod[],
  shelf: RodShelf,
  typed: string,
  words: (rod: Rod) => string,
  landed: (rod: Rod) => number,
): Rod[] {
  const wanted = typed.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const { sort, stars } = shelf;
  const by = (rod: Rod): number =>
    sort === 'usual' ? 0 : sort === 'landed' ? landed(rod) : rod.stats[sort];
  return rods
    .filter((rod) => {
      const said = words(rod).toLowerCase();
      return wanted.every((word) => said.includes(word));
    })
    .sort((a, b) => Number(stars.has(b.id)) - Number(stars.has(a.id)) || by(b) - by(a));
}
