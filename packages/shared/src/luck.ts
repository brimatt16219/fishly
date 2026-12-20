import { RARITY_IDS, type RarityId } from '@fishly/content';
import type { CatchOdds, CatchRules } from '@fishly/content/secret';

/**
 * How many times likelier the rarer tiers are. A rod's luck is a percentage;
 * weather, offerings and events multiply on top, and together those may
 * never pass the limit in the rules (2 times).
 */
export function luckMultiplier(rodLuck: number, temporary: number, rules: CatchRules): number {
  const fromRod = Math.max(0, 1 + rodLuck / 100);
  const fromWorld = Math.min(Math.max(temporary, 1), rules.mostTemporaryLuck);
  return fromRod * fromWorld;
}

/**
 * The chance of each rarity under a luck multiplier. Every tier above Common
 * is multiplied by it and stopped at its ceiling; Common is what is left.
 * Luck changes only which fish bites, never its weight.
 */
export function tierChances(odds: CatchOdds, luck: number): Record<RarityId, number> {
  const chances = {} as Record<RarityId, number>;
  let rarer = 0;
  for (const id of RARITY_IDS) {
    if (id === 'common') continue;
    const tier = odds.tiers[id];
    chances[id] = Math.min(tier.most, tier.chance * luck);
    rarer += chances[id];
  }
  chances.common = Math.max(0, 1 - rarer);
  return chances;
}
