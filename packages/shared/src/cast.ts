import type { CastRules, GearGives } from '@fishly/content';

/**
 * Casting: how a hold becomes a charge, and a charge a distance. The browser
 * uses these to draw the meter and the aim mark; the server uses them to
 * work out which water the bobber landed in.
 */

/** The charge after holding for some seconds, from 0 to 1. It fills steadily and then stays full. */
export function chargeAfter(seconds: number, rules: CastRules): number {
  return Math.min(1, Math.max(0, seconds / rules.chargeSeconds));
}

/** Metres from the player to where the bobber lands. A charge outside 0 to 1 is pulled inside. */
/** How a cast goes with this rod: some throw farther than others. */
export function castRulesWith(rules: CastRules, rod: { gives?: GearGives } | undefined): CastRules {
  const times = rod?.gives?.cast ?? 1;
  if (times === 1) return rules;
  const { least, most } = rules.distance;
  return { ...rules, distance: { least, most: most * times } };
}

export function castDistance(charge: number, rules: CastRules): number {
  const share = Number.isFinite(charge) ? Math.min(1, Math.max(0, charge)) : 0;
  return rules.distance.least + (rules.distance.most - rules.distance.least) * share;
}

/**
 * Where the bobber lands. `facing` is the way the player looks, in radians:
 * 0 is towards +z and a quarter turn is towards +x.
 */
export function castLanding(
  x: number,
  z: number,
  facing: number,
  charge: number,
  rules: CastRules,
): { x: number; z: number } {
  const distance = castDistance(charge, rules);
  return { x: x + Math.sin(facing) * distance, z: z + Math.cos(facing) * distance };
}

/** Whether a cast was let go at just the right moment. */
export const isPerfectCast = (power: number, { perfect }: CastRules): boolean =>
  power >= perfect.from && power <= perfect.to;
