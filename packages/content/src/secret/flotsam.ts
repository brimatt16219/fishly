import type { FlotsamOdds } from '../types.ts';

/**
 * How often things float by, what they hold and where chests are buried.
 * First-pass numbers. Server only.
 *
 * A find comes only while the boat is under way, so a parked boat earns
 * nothing. With the hourly limit in `FLOTSAM`, an hour of finds is worth
 * about a quarter of an hour of fishing in the channels.
 */
export const FLOTSAM_ODDS: FlotsamOdds = {
  every: { least: 22, most: 50 },
  ahead: { least: 26, most: 38 },
  aside: 9,
  lasts: 120,
  bottle: 0.15,
  crate: { coins: { least: 6, most: 24 }, baitWorth: 12 },
  chest: { coins: { least: 120, most: 320 }, baitWorth: 60 },
  mostBait: 10,
  // In bare sand or grass, where a player can stand and nothing is in the way.
  spots: {
    'brokenback-reef': [
      [0.6, 5.2],
      [-10.2, 2.8],
      [10, -0.8],
    ],
    'tidelight-knoll': [
      [-11.2, 4.2],
      [9.8, 5.2],
      [-1, -10.6],
    ],
    'gullwing-bar': [
      [-18.6, 2.2],
      [-8.6, -2.4],
      [13.4, -1.6],
      [24.8, 8.4],
    ],
  },
};
