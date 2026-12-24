import { FISH, RARITIES } from '@fishly/content';
import type { BagFish } from '@fishly/shared';

/** The orders the bag can be shown in, first the one it starts with. */
export const SORTS = ['newest', 'value', 'weight', 'rarity'] as const;
export type Sort = (typeof SORTS)[number];

export const SORT_NAMES: Record<Sort, string> = {
  newest: 'Newest',
  value: 'Value',
  weight: 'Weight',
  rarity: 'Rarity',
};

/** The browser storage key for the order chosen. */
export const SORT_STORE = 'fishly.bagSort';

export function readSort(stored: string | null): Sort {
  return SORTS.find((sort) => sort === stored) ?? 'newest';
}

export function nextSort(sort: Sort): Sort {
  return SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length] ?? 'newest';
}

const RANK = new Map<string, number>(
  FISH.map((fish) => [fish.id, RARITIES.findIndex((rarity) => rarity.id === fish.rarity)]),
);
const rankOf = (fish: BagFish): number => RANK.get(fish.fishId) ?? -1;

/**
 * The fish in the order chosen, most first. The room sends them oldest first;
 * equal ones stay newest first, and equal rarities go by value.
 */
export function sorted(fish: readonly BagFish[], sort: Sort): BagFish[] {
  const list = [...fish].reverse();
  switch (sort) {
    case 'newest':
      return list;
    case 'value':
      return list.sort((a, b) => b.value - a.value);
    case 'weight':
      return list.sort((a, b) => b.grams - a.grams);
    case 'rarity':
      return list.sort((a, b) => rankOf(b) - rankOf(a) || b.value - a.value);
  }
}

/** How many fish a question names before it only counts them. */
const NAMED = 3;

/** Names for a question, the first few and then how many more: a full bag would fill the screen. */
export function someOf(names: readonly string[]): string {
  const more = names.length - NAMED;
  return more > 0 ? `${names.slice(0, NAMED).join(', ')} and ${more} more` : names.join(', ');
}

/**
 * How far Sell all may reach: a rarity and all below it, or nothing for every
 * fish. Up to Mythic is as far as it goes: the few past that are sold with everything, which
 * asks first, or one at a time.
 */
export const REACHES: readonly (string | undefined)[] = [
  undefined,
  ...RARITIES.filter(({ wonder }) => !wonder).map((rarity) => rarity.id),
];

export function reachWords(upTo: string | undefined): string {
  if (upTo === undefined) return 'All but favourites';
  const name = RARITIES.find((rarity) => rarity.id === upTo)?.name ?? upTo;
  return upTo === RARITIES[0]?.id ? `${name} only` : `Up to ${name}`;
}

/** The next reach up or down, going round at the ends. */
export function stepReach(upTo: string | undefined, by: 1 | -1): string | undefined {
  const at = REACHES.indexOf(upTo);
  return REACHES[(at + by + REACHES.length) % REACHES.length];
}
