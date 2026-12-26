import { type AreaId, RARITY_IDS, type RarityId, type ReturningRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import type { LostFish } from './unlanded.ts';

/**
 * The great one that got away and comes back (task 5.61). A fish of Epic or rarer that got
 * away bites again by itself, once, after so many casts into the very water where it was
 * lost: at the weight it had, for the plain XP it would have paid, and with no coat. If it
 * slips again, only the Unlanded have it still. The room counts, and tells nobody how many
 * casts are left or which fish it is.
 */

/** Kept as one more quest without an end: "id of the lost fish:casts left", one for each. */
export const RETURNING_RECORD = 'returning';

/** The casts that are left until each comes, by the id of the lost fish. */
export type Returning = ReadonlyMap<string, number>;

export function readReturning(record: Pick<QuestRecord, 'found'> | undefined): Map<string, number> {
  return new Map(
    (record?.found ?? []).flatMap((line): [string, number][] => {
      const [id = '', left] = line.split(':');
      const casts = Number(left);
      return id && left && Number.isInteger(casts) && casts >= 0 ? [[id, casts]] : [];
    }),
  );
}

export const writeReturning = (returning: Returning): string[] =>
  [...returning].map(([id, left]) => `${id}:${left}`);

/** Whether a fish that got away is great enough to come back. */
export const comesBack = (rules: ReturningRules, rarity: RarityId): boolean =>
  RARITY_IDS.indexOf(rarity) >= RARITY_IDS.indexOf(rules.least);

/** After how many casts it comes, by a chance from 0 to 1. */
export const castsUntil = ({ casts: [least, most] }: ReturningRules, chance: number): number =>
  least + Math.min(most - least, Math.floor(chance * (most - least + 1)));

/**
 * One cast into a water. All that were lost there are a cast nearer, and of those that are due
 * the one lost first bites. It stays due until it does: a line pulled in too soon does not
 * lose it, and neither does a rod too weak for it. The same map if none was lost there.
 */
export function castAfter(
  returning: Returning,
  lost: readonly LostFish[],
  { area, habitat }: { area: AreaId; habitat: string },
  strength: number,
  lightest: (fishId: string) => number | undefined,
): { returning: Returning; bites?: LostFish } {
  const here = lost.filter(
    (fish) => returning.has(fish.id) && fish.area === area && fish.habitat === habitat,
  );
  if (here.length === 0) return { returning };
  const after = new Map(returning);
  for (const { id } of here) after.set(id, Math.max(0, (returning.get(id) ?? 0) - 1));
  const [bites] = here
    .filter(({ id, fishId }) => {
      const weighs = lightest(fishId);
      return after.get(id) === 0 && weighs !== undefined && weighs <= strength;
    })
    .sort((a, b) => a.at - b.at);
  return { returning: after, ...(bites && { bites }) };
}
