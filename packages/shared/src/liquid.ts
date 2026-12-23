import type { Rod } from '@fishly/content';

/** What a bobber can lie in, as far as the rod minds: water takes any rod, and lava burns most. */
export type Liquid = 'water' | 'lava';

/**
 * Whether a rod may be cast into a liquid. Lava takes only one that was born
 * heat-proof: nothing makes another rod so. The page asks before the throw
 * and the room decides by the same rule.
 */
export function mayCastInto(rod: Pick<Rod, 'heatproof'>, liquid: Liquid): boolean {
  return liquid === 'water' || rod.heatproof === true;
}
