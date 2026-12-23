import type { Content } from '@fishly/content/secret';
import type { FishVariant } from '@fishly/shared';

/**
 * How rare a landed fish is, for the statue of the rarest catch. For the
 * server only: the number is never sent, because it tells the odds.
 */

/**
 * The plain chance of every coat: its own in the rules, or that of the bait
 * or the rod that puts it on. Worked out once, when the server starts, so
 * that a coat which nothing gives stops it there and never a catch. Coats
 * that only an enchant or crafted gear gives are to be looked for here as
 * well, once there are those (tasks 3.9 and 3.10).
 */
export function coatOdds(content: Content): ReadonlyMap<string, number> {
  const given = [...content.baits, ...content.rods];
  const { coats } = content.rules.variants;
  return new Map(
    content.variants.coats.map(({ id }) => {
      const chance = coats[id]?.chance ?? given.find((one) => one.coat?.id === id)?.coat?.chance;
      if (!chance) throw new Error(`Nothing says how often a fish wears the coat ${id}`);
      return [id, chance];
    }),
  );
}

/** A thousand for every ten times rarer, by the plain odds and not by the cast's own. */
export function rarenessOf(
  fish: FishVariant & { fishId: string },
  content: Content,
  coats: ReadonlyMap<string, number>,
): number {
  const species = content.fish.find(({ id }) => id === fish.fishId);
  if (!species) return 0;
  const chance =
    content.odds.tiers[species.rarity].chance *
    (fish.shiny ? content.variants.shiny.chance : 1) *
    (fish.blessed ? content.rules.variants.blessed : 1) *
    (fish.coat ? (coats.get(fish.coat) ?? 1) : 1);
  return Math.round(-1000 * Math.log10(chance));
}
