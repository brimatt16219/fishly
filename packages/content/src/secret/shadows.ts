import type { ShadowOdds } from '../farTypes.ts';

/**
 * How many shadows cruise Skyglass Flats and how often one comes. First-pass
 * numbers. Server only. A cast that a shadow turns to waits about four seconds
 * in place of twenty, which is what stalking it took; one that none turns to
 * waits longer than elsewhere.
 */
export const SHADOW_ODDS: ShadowOdds = {
  count: { least: 8, each: 1, most: 22 },
  back: { least: 4, most: 10 },
  shares: { dart: 5, leaf: 4, kite: 2 },
  wait: 0.24,
  blind: 1.3,
  told: 95,
};
