import type { FishSpecies } from '@fishly/content';
import type { CatchRules } from '@fishly/content/secret';

export type FishSize = 'tiny' | 'normal' | 'giant';

export interface RolledWeight {
  /** Whole grams, so that sums and records are exact. */
  grams: number;
  size: FishSize;
}

/**
 * The weight of one fish from two rolls between 0 and 1.
 *
 * Most fish fall inside the species' range, more of them light than heavy.
 * A few are Tiny, lighter than the range, and a few are Giant, heavier than
 * it by up to the limit in the rules. Value follows weight, so a Giant is
 * worth more only because it weighs more.
 *
 * `giants` is how many times likelier the weather and the gear make a Giant. With
 * `heavier` over 1 more of them come near the top of their size, and none goes past it.
 * `tinies` is the same for the Tiny ones.
 */
export function rollWeight(
  species: FishSpecies,
  rules: CatchRules,
  sizeRoll: number,
  weightRoll: number,
  giants = 1,
  heavier = 1,
  tinies = 1,
): RolledWeight {
  const { min, max } = species.weight;
  const { skew, tinyChance, tinyLeast, giantChance, giantMost } = rules.weight;
  let kilograms: number;
  let size: FishSize;
  if (sizeRoll < tinyChance * tinies) {
    size = 'tiny';
    kilograms = min * (tinyLeast + (1 - tinyLeast) * weightRoll);
  } else if (sizeRoll >= 1 - giantChance * giants) {
    size = 'giant';
    // Squared, so most Giants are only a little over and a record is rare.
    kilograms = max * (1 + (giantMost - 1) * weightRoll ** (2 / heavier));
  } else {
    size = 'normal';
    kilograms = min + (max - min) * weightRoll ** (skew / heavier);
  }
  return { grams: Math.max(1, Math.round(kilograms * 1000)), size };
}

/** The average weight of a species in grams, worked out exactly. For balancing. */
export function averageGrams(species: FishSpecies, rules: CatchRules): number {
  const { min, max } = species.weight;
  const { skew, tinyChance, tinyLeast, giantChance, giantMost } = rules.weight;
  const tiny = (min * (tinyLeast + 1)) / 2;
  const giant = max * (1 + (giantMost - 1) / 3);
  const normal = min + (max - min) / (1 + skew);
  const kilograms =
    tinyChance * tiny + giantChance * giant + (1 - tinyChance - giantChance) * normal;
  return kilograms * 1000;
}

/**
 * Whether a rod can hook a species at all. A rod never hooks a species whose
 * lightest fish is heavier than its strength. A species it can hook may
 * still come up heavier than that, and is fought like any other.
 */
export function canHook(species: FishSpecies, strengthKg: number): boolean {
  return species.weight.min <= strengthKg;
}
