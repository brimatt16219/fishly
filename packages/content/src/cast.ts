import type { CastRules } from './types.ts';

/** How far and how fast a cast goes. First-pass numbers. */
export const CAST_RULES: CastRules = {
  distance: { least: 2.5, most: 9 },
  chargeSeconds: 1,
  perfect: { from: 0.86, to: 0.96, wait: 0.9 },
  flightSeconds: 0.6,
  hookSeconds: 1.5,
};
