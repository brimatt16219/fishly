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

/** The words for a water that takes one rod and no other (`Habitat.takes`), whoever holds it. */
export const ONLY_THAT_ROD = (name: string): string =>
  `Only a ${name} works here, for everybody alike.`;

/** Why a rod is not cast into a water that takes only one kind, or nothing where any will do. */
export function refusedHere(
  { areas, rods }: { areas: readonly Area[]; rods: readonly Pick<Rod, 'id' | 'name'>[] },
  rodId: string,
  { area, habitat }: { area: string; habitat: string },
): string | undefined {
  const waters = areas.find(({ id }) => id === area)?.habitats;
  const takes = waters?.find(({ id }) => id === habitat)?.takes;
  if (takes === undefined || takes === rodId) return undefined;
  return ONLY_THAT_ROD(rods.find(({ id }) => id === takes)?.name ?? 'first rod');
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
