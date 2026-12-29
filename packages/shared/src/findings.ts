import {
  type FindingRules,
  type FishSpecies,
  pageOf,
  placeNamed,
  type Rod,
  type SeaRules,
} from '@fishly/content';

/**
 * XP for finding things: a place landed on, a rod come by and a page of the
 * book finished, once each. What a player has had it for is kept as words,
 * `place:coral-steps` and the like (`FINDINGS_RECORD`), so whoever found
 * something before there was any XP in it gets it at their next visit, and
 * nobody gets it twice.
 */

export const FINDING_KINDS = ['place', 'rod', 'page'] as const;
export type FindingKind = (typeof FINDING_KINDS)[number];

export interface Finding {
  kind: FindingKind;
  id: string;
  xp: number;
}

/** What a player has: the places on their chart, the rods they own and the species they have landed. */
export interface HasFound {
  visited: readonly string[];
  rods: Iterable<string>;
  caught: Iterable<string>;
}

interface FindingContent {
  levels: { found: FindingRules };
  sea: Pick<SeaRules, 'places' | 'districts'>;
  rods: readonly Rod[];
  areas: readonly { id: string; baseXp: number }[];
  fish: readonly FishSpecies[];
}

export const findingWord = ({ kind, id }: Pick<Finding, 'kind' | 'id'>): string => `${kind}:${id}`;

/** Everything there is XP in, of what a player has. Not home, nor the rod that everybody begins with. */
export function findingsOf(content: FindingContent, has: HasFound): Finding[] {
  const { place, rod, page } = content.levels.found;
  const [home] = content.sea.places;
  const places = has.visited
    // There is XP in the districts of an island, and none twice in the island itself.
    .filter((id) => id !== home?.id && !content.sea.districts.some(({ of }) => of === id))
    .map((id): Finding => {
      const at = placeNamed(content.sea, id);
      // One that goes about is as far off as any other, on the whole.
      const away = at && home ? Math.hypot(at.x - home.x, at.z - home.z) : place.wanders;
      return { kind: 'place', id, xp: Math.round(place.least + place.perMetre * away) };
    });
  const owned = new Set(has.rods);
  const rods = content.rods
    .filter(({ id, path, price }) => owned.has(id) && !(path === 'main' && price === 0))
    .map(({ id, level }): Finding => ({ kind: 'rod', id, xp: rod.least + rod.perLevel * level }));
  const caught = new Set(has.caught);
  const pages = content.areas.flatMap(({ id, baseXp }): Finding[] => {
    const species = pageOf(content.fish, id);
    if (species.length === 0 || !species.every((fish) => caught.has(fish.id))) return [];
    return [{ kind: 'page', id, xp: Math.round(species.length * baseXp * page.perFish) }];
  });
  return [...places, ...rods, ...pages];
}

/** What of it they have not had XP for yet. */
export function findingsDue(
  content: FindingContent,
  has: HasFound,
  paid: ReadonlySet<string>,
): Finding[] {
  return findingsOf(content, has).filter((one) => !paid.has(findingWord(one)));
}
