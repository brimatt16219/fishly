import type { FightRules } from '../types.ts';

/**
 * How each behaviour moves the fish marker along the reel track. Each pair
 * is the value for the slowest fish (tempo 0) and the fastest (tempo 1).
 * Speeds are track lengths a second, reaches are shares of the track, and
 * pauses are seconds. First-pass targets. Server only.
 *
 * A behaviour with no entry here is not built yet, and the checker refuses a
 * fish that uses it.
 */
export const FIGHT_RULES: FightRules = {
  calm: { perPoint: 0.005, least: 0.5, most: 1.2 },
  spell: { least: 2.5, most: 5 },
  moves: {
    drifter: {
      speed: { slow: 0.1, fast: 0.38 },
      reach: { slow: 0.14, fast: 0.4 },
      pause: { slow: 0, fast: 0 },
    },
    darter: {
      speed: { slow: 1.1, fast: 2 },
      reach: { slow: 0.1, fast: 0.32 },
      pause: { slow: 1.3, fast: 0.5 },
    },
    diver: {
      speed: { slow: 0.22, fast: 0.55 },
      reach: { slow: 0.15, fast: 0.3 },
      pause: { slow: 0.3, fast: 0.1 },
    },
    sulker: {
      speed: { slow: 1, fast: 2 },
      reach: { slow: 0.2, fast: 0.45 },
      pause: { slow: 3, fast: 1.4 },
    },
    feinter: {
      speed: { slow: 0.6, fast: 1.1 },
      reach: { slow: 0.14, fast: 0.32 },
      pause: { slow: 1.9, fast: 1 },
    },
    circler: {
      speed: { slow: 0.17, fast: 0.38 },
      reach: { slow: 0.2, fast: 0.42 },
      pause: { slow: 0.8, fast: 0.4 },
    },
    leaper: {
      // Its speed counts only in the water, where it glides a little before each leap.
      speed: { slow: 0.15, fast: 0.4 },
      reach: { slow: 0.3, fast: 0.6 },
      pause: { slow: 1.4, fast: 0.7 },
    },
    thrasher: {
      speed: { slow: 0.12, fast: 0.4 },
      reach: { slow: 0.14, fast: 0.36 },
      pause: { slow: 0, fast: 0 },
    },
  },
  diverRest: { slow: 0.5, fast: 0.2 },
  feint: { share: 0.65, reach: 0.35 },
  circle: { quicken: 0.16, swings: 6 },
  leapSeconds: { slow: 0.7, fast: 0.45 },
  shake: { reach: { slow: 0.06, fast: 0.16 }, perSecond: 5 },
};
