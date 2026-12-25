import type { PoolStrength, WhirlRules } from './playtest.ts';

/**
 * How a whirlpool pulls. The rough test (`playtest.ts`) and the real ones round the
 * Spire of the Sunken Choir go by the same numbers, so that whatever is found right in
 * the one is right in the other: change them here, and here alone.
 */
export const WHIRL: WhirlRules = {
  strengths: {
    gentle: { curl: 58, pull: 38, black: 8, round: 0.4, inward: 0.5 },
    fair: { curl: 60, pull: 39, black: 11, round: 0.5, inward: 0.8 },
    wild: { curl: 64, pull: 42, black: 15, round: 0.65, inward: 0.93 },
  },
  heavy: 7,
  heaviest: 4.5,
  wheel: 80,
  gathers: 1.6,
  wanders: 1.2,
  roams: 45,
  stretch: 5,
  notice: 5,
  berth: 12,
  landing: 60,
  heard: 150,
  blinks: 90,
  idle: 12,
  silent: 2,
  sinks: 4,
  turns: 2.5,
  after: 9,
  holdOn: 0.5,
};

/** Which of the three the real ones are: the middle one, until the owner has played the test (Proposed). */
export const REAL_STRENGTH: PoolStrength = 'fair';
