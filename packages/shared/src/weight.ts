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
 */
export function rollWeight(
  species: FishSpecies,
  rules: CatchRules,
  sizeRoll: number,
  weightRoll: number,
): RolledWeight {
  const { min, max } = species.weight;
  const { skew, tinyChance, tinyLeast, giantChance, giantMost } = rules.weight;
  let kilograms: number;
  let size: FishSize;
  if (sizeRoll < tinyChance) {
    size = 'tiny';
    kilograms = min * (tinyLeast + (1 - tinyLeast) * weightRoll);
  } else if (sizeRoll >= 1 - giantChance) {
    size = 'giant';
    // Squared, so most Giants are only a little over and a record is rare.
    kilograms = max * (1 + (giantMost - 1) * weightRoll * weightRoll);
  } else {
    size = 'normal';
    kilograms = min + (max - min) * weightRoll ** skew;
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
 * How well the rod holds a fish: 1 when the fish is within the rod's
 * strength, less when it is heavier. The reel multiplies how fast progress
 * fills by this, so a fish far too heavy still bites and can be fought, but
 * landing it is next to impossible.
 */
export function strain(grams: number, strengthKg: number, rules: CatchRules): number {
  const limit = strengthKg * 1000;
  if (grams <= limit) return 1;
  return Math.max(rules.strain.least, (limit / grams) ** rules.strain.power);
}
