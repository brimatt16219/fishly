import { AREAS, FISH, RARITIES } from '@fishly/content';
import { type BagFish, isSpecial } from '@fishly/shared';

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

const SPECIES = new Map(FISH.map((fish) => [fish.id, fish]));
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

/** Which fish of the bag are shown. All of it has to hold. */
export interface FishFilter {
  favourite: boolean;
  special: boolean;
  /** Come in since the bag was last looked into. */
  fresh: boolean;
  rarity?: string | undefined;
  area?: string | undefined;
}

export const NO_FILTER: FishFilter = { favourite: false, special: false, fresh: false };

export const isFiltered = ({ favourite, special, fresh, rarity, area }: FishFilter): boolean =>
  favourite || special || fresh || rarity !== undefined || area !== undefined;

/** The fish a filter lets through, in the order they came. */
export function filtered(
  fish: readonly BagFish[],
  filter: FishFilter,
  isFresh: (id: string) => boolean,
): BagFish[] {
  return fish.filter((one) => {
    const species = SPECIES.get(one.fishId);
    return (
      (!filter.favourite || one.favourite) &&
      (!filter.special || isSpecial(one)) &&
      (!filter.fresh || isFresh(one.id)) &&
      (filter.rarity === undefined || species?.rarity === filter.rarity) &&
      (filter.area === undefined || species?.area === filter.area)
    );
  });
}

/** One of the rarities or areas to choose from, and how many fish of the bag it has. */
export interface Kind {
  id: string;
  name: string;
  count: number;
}

const kindsOf = (
  all: readonly { id: string; name: string }[],
  ids: readonly (string | undefined)[],
): Kind[] =>
  all
    .map(({ id, name }) => ({ id, name, count: ids.filter((one) => one === id).length }))
    .filter(({ count }) => count > 0);

/** The rarities there are in the bag, the rarest first. */
export const raritiesIn = (fish: readonly BagFish[]): Kind[] =>
  kindsOf(
    [...RARITIES].reverse(),
    fish.map(({ fishId }) => SPECIES.get(fishId)?.rarity),
  );

/** The areas the fish in the bag live in. */
export const areasIn = (fish: readonly BagFish[]): Kind[] =>
  kindsOf(
    AREAS,
    fish.map(({ fishId }) => SPECIES.get(fishId)?.area),
  );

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
