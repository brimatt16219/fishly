import type { RainClock } from './swelterTypes.ts';

/**
 * The rain of Swelter: an hour and a half of it, four times a day, as it has
 * been for nine hundred years. In a storm the three that follow each other
 * hardly leave it time to run off.
 */
export const SWELTER_RAIN: RainClock = {
  every: 6,
  from: 3,
  falls: 1.5,
  warns: 1 / 6,
  dries: 1,
  storm: 2,
  under: { rain: 0.35, storm: 0.5 },
  risen: 0.45,
};
