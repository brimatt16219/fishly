import type { FrostOdds } from '../frostTypes.ts';

/** What is under the ice of the Rime Lake, and what the slide brings down. First-pass numbers. Server only. */
export const FROST_ODDS: FrostOdds = {
  shadows: {
    count: { least: 9, each: 1, most: 18 },
    back: { least: 3, most: 8 },
    shares: { dart: 5, leaf: 4, hulk: 2 },
    // Rubbing and sawing took some of the time already.
    wait: 0.55,
    blind: 1,
    told: 110,
  },
  draws: { every: 4, within: 10 },
  finds: [
    { share: 30, words: 'Coins, frozen into one lump.', coins: { least: 900, most: 2400 } },
    {
      share: 10,
      words: 'A purse with a name on it that nobody knows.',
      coins: { least: 3500, most: 6000 },
    },
    { share: 8, words: 'One ski. It is always the left one.', coins: { least: 10, most: 10 } },
  ],
};
