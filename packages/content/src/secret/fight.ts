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
    skater: {
      speed: { slow: 0.35, fast: 0.75 },
      reach: { slow: 0.14, fast: 0.3 },
      pause: { slow: 0.6, fast: 0.25 },
    },
    froster: {
      speed: { slow: 0.3, fast: 0.7 },
      reach: { slow: 0.14, fast: 0.3 },
      pause: { slow: 1.5, fast: 0.8 },
    },
    burrower: {
      speed: { slow: 0.25, fast: 0.6 },
      reach: { slow: 0.12, fast: 0.3 },
      pause: { slow: 0.7, fast: 0.3 },
    },
    bolter: {
      // It is there at once. Its speed is for the little that it swims before the blinks.
      speed: { slow: 0.12, fast: 0.35 },
      reach: { slow: 0.14, fast: 0.32 },
      pause: { slow: 1, fast: 0.4 },
    },
    rider: {
      speed: { slow: 0.14, fast: 0.42 },
      reach: { slow: 0.14, fast: 0.34 },
      pause: { slow: 0.4, fast: 0.15 },
    },
    pair: {
      speed: { slow: 0.11, fast: 0.36 },
      reach: { slow: 0.14, fast: 0.34 },
      pause: { slow: 0.5, fast: 0.2 },
    },
    swaller: {
      speed: { slow: 0.1, fast: 0.32 },
      reach: { slow: 0.14, fast: 0.32 },
      pause: { slow: 0.4, fast: 0.2 },
    },
    shoulderer: {
      speed: { slow: 0.14, fast: 0.4 },
      reach: { slow: 0.14, fast: 0.32 },
      pause: { slow: 0.9, fast: 0.5 },
    },
    doubler: {
      speed: { slow: 0.25, fast: 0.6 },
      reach: { slow: 0.12, fast: 0.28 },
      pause: { slow: 1, fast: 0.5 },
    },
    listener: {
      speed: { slow: 0.7, fast: 1.3 },
      reach: { slow: 0.09, fast: 0.24 },
      pause: { slow: 0.7, fast: 0.35 },
    },
    singer: {
      speed: { slow: 1, fast: 2 },
      reach: { slow: 0.1, fast: 0.26 },
      pause: { slow: 0, fast: 0 },
    },
    bower: {
      speed: { slow: 0.2, fast: 0.5 },
      reach: { slow: 0.15, fast: 0.34 },
      pause: { slow: 0.3, fast: 0.1 },
    },
    shier: {
      speed: { slow: 0.16, fast: 0.42 },
      reach: { slow: 0.12, fast: 0.3 },
      pause: { slow: 1, fast: 0.4 },
    },
    slipper: {
      speed: { slow: 0.12, fast: 0.36 },
      reach: { slow: 0.12, fast: 0.3 },
      pause: { slow: 1.2, fast: 0.6 },
    },
  },
  diverRest: { slow: 0.5, fast: 0.2 },
  feint: { share: 0.65, reach: 0.35 },
  circle: { quicken: 0.16, swings: 6 },
  leapSeconds: { slow: 0.7, fast: 0.45 },
  shake: { reach: { slow: 0.06, fast: 0.16 }, perSecond: 5 },
  ways: {
    skate: { over: 0.35, longer: 1.5 },
    frost: { after: 0.5, melts: 3, slow: 0.45 },
    burrow: { digs: 0.4, most: 0.8 },
    bolt: { blink: { slow: 0.45, fast: 0.32 } },
    gust: { warns: 0.7, speed: 0.35 },
    pair: { least: 0.03, most: 0.08 },
    swell: { big: 1.5, small: 0.9, turns: 0.5, least: 0.45 },
    shoulder: { edge: 0.72, speed: 0.5, rests: 1.2 },
    double: { share: 0.6 },
    listen: { deaf: { slow: 0.9, fast: 0.5 }, most: 1.4 },
    sing: { beat: { slow: 0.95, fast: 0.7 }, notes: 4 },
    bow: { every: 4.5, warns: 0.6, lasts: 2.2, times: 3, fill: 2 },
    shy: { quick: 0.38, jump: 0.18, seconds: 0.25, rests: 1.5, back: 0.12 },
    slip: { speed: 0.13 },
  },
  ownEvery: { first: 4, least: 8, most: 11 },
  own: {
    // Good for whoever is on it.
    'lamp-round': { way: 'sweep', warns: 0.9, lasts: 3.2, fill: 2 },
    sunbeam: { way: 'wander', warns: 0.8, lasts: 3, drain: 0 },
    'sun-out': { way: 'wander', warns: 0.8, lasts: 3, fill: 1.5, drain: 0.5 },
    heaving: { way: 'sweep', warns: 1, lasts: 3, toFish: 0.3 },
    // Something to do, and something for doing it.
    tolling: { way: 'still', warns: 0.9, lasts: 3, gift: { seconds: 0.8, parts: 3 } },
    'loose-thread': { way: 'wander', warns: 0.9, lasts: 3, fill: 2, holds: 0.5 },
    answering: { way: 'answer', warns: 0.9, lasts: 3.6, gift: { seconds: 2, parts: 1 } },
    'nodding-off': { way: 'still', warns: 0.9, lasts: 3, fill: 2, gentle: 0.25 },
    'candle-down': { way: 'still', warns: 0.9, lasts: 3, gift: { seconds: 2.5, parts: 1 } },
    'first-light': { way: 'sweep', warns: 1, lasts: 3.4, gift: { seconds: 1.2, parts: 2 } },
    downpour: { way: 'wander', warns: 1, lasts: 3, fill: 1.5, current: -0.2 },
    'settling-up': { way: 'wander', warns: 1, lasts: 3, fill: 2, drain: 2 },
    'fins-up': { way: 'still', warns: 1, lasts: 2.6, fill: 2, holds: 0.5 },
    'going-up': { way: 'sweep', warns: 1, lasts: 3, fill: 1.8, current: 0.16 },
    // Only to be got through.
    'cloud-over': { way: 'unseen', warns: 0.9, lasts: 2.4, drain: 0.5 },
    'wing-dust': { way: 'wander', warns: 0.9, lasts: 3, bar: 0.6, drain: 0.5 },
    'new-moon': { way: 'unseen', warns: 1, lasts: 1.8, fill: 1.5 },
  },
};
