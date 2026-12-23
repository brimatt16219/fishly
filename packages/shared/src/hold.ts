import type { HoldRules } from '@fishly/content';
import { stream, streamSeed } from './random.ts';

/**
 * The Low Hold, inside the wreck at Brokenback Reef. It is a floor far off on
 * the sea's own map, like the hall and the grotto, but one with water to fish.
 */

/** What the page asks for down there: to climb out, or to light their lamp or put it out. */
export type HoldRequest = { type: 'climb' } | { type: 'lamp'; lit: boolean };

/**
 * Which of a player's buried chests the key lies in, the first being 1. It
 * follows from who they are, so nothing has to be saved, and whoever had dug up
 * enough of them before there was a hold has it already.
 */
export function chestWithKey(rules: HoldRules, playerId: string): number {
  return 1 + Math.floor(stream(streamSeed(0, playerId), 'hold key')() * rules.sure);
}

/** Which water the hold's is to somebody, by their own lamp. Any other stays what it is. */
export function holdWater<W extends { area: string; habitat: string }>(
  rules: HoldRules,
  water: W,
  lit: boolean,
): W {
  if (water.area !== rules.area || water.habitat !== rules.habitat) return water;
  return { ...water, habitat: lit ? rules.lit : rules.dark };
}
