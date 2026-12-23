import type { BedFlower, BedRules, RarityId } from '@fishly/content';

/**
 * The bed of each player at Cinderbloom Beds. What is in it follows from the
 * fish whose scale was planted and from when, by the real clock, so it needs
 * nobody to look after it: it grows while its player is away, and once it is
 * in flower it stays so until its visitor is landed.
 */

const HOUR_MS = 3_600_000;

/** A scale in the bed, as it is saved. */
export interface Planted {
  /** The species the scale was from. */
  fishId: string;
  /** When, in milliseconds since 1970. */
  at: number;
}

/** The flower that a scale of a fish this rare grows into. */
export const flowerFor = (
  { flowers }: BedRules,
  rarity: RarityId | undefined,
): BedFlower | undefined =>
  rarity && flowers.find(({ scales }) => (scales as readonly string[]).includes(rarity));

/** Milliseconds until it is in flower: 0 from then on, for ever. A clock that runs behind adds nothing. */
export function untilFlower(flower: BedFlower, at: number, now: number): number {
  const whole = flower.hours * HOUR_MS;
  return Math.max(0, Math.min(whole, at + whole - now));
}

/** What there is to see: a scale in a mound, a sprout, a bud, or the flower. */
export type BedStage = 'scale' | 'sprout' | 'bud' | 'flower';
export function stageOf(flower: BedFlower, left: number): BedStage {
  if (left <= 0) return 'flower';
  const grown = 1 - left / (flower.hours * HOUR_MS);
  return grown < 0.25 ? 'scale' : grown < 0.65 ? 'sprout' : 'bud';
}

/** The pool's water to a player: while their own flower is out, that of its visitor. */
export function bedWater<W extends { area: string; habitat: string }>(
  rules: BedRules,
  water: W,
  flowering: BedFlower | undefined,
): W {
  if (!flowering || water.area !== rules.area || water.habitat !== rules.habitat) return water;
  return { ...water, habitat: flowering.habitat };
}
