import type { Area, Rod } from '@fishly/content';
import type { CatchRules } from '@fishly/content/secret';
import { stream } from './random.ts';

/** What a bobber can lie in, as far as the rod minds: water takes any rod, and lava burns most. */
export type Liquid = 'water' | 'lava';

/** What a water of the game data is, by its area and its habitat. */
export function liquidOf(
  areas: readonly Area[],
  { area, habitat }: { area: string; habitat: string },
): Liquid {
  const waters = areas.find(({ id }) => id === area)?.habitats;
  return waters?.find(({ id }) => id === habitat)?.liquid ?? 'water';
}

/**
 * Whether a rod may be cast into a liquid. Lava takes only one that was born
 * heat-proof: nothing makes another rod so. The page asks before the throw
 * and the room decides by the same rule.
 */
export function mayCastInto(rod: Pick<Rod, 'heatproof'>, liquid: Liquid): boolean {
  return liquid === 'water' || rod.heatproof === true;
}

/** What a player reads whose rod would burn: before the throw on the page, and from the room if it comes to that. */
export const WOULD_BURN = 'Lava would burn this rod. Take one that is heat-proof.';

/**
 * The gold stuck to a fish out of lava, in coins, or 0: most have none. It is
 * worked out from the seed of the catch alone, so no rod, charm or luck of any
 * kind changes it, and water never has any.
 */
export function slagOf({ slag }: Pick<CatchRules, 'slag'>, liquid: Liquid, seed: number): number {
  if (liquid !== 'lava') return 0;
  const roll = stream(seed, 'gold in the slag');
  if (roll() >= slag.chance) return 0;
  const { least, most } = slag.coins;
  return least + Math.floor(roll() * (most - least + 1));
}
