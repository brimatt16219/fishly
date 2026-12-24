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
    {
      share: 14,
      words: "Somebody's packed lunch, as fresh as the day it was packed.",
      coins: { least: 200, most: 600 },
      bait: { id: 'hot-crumb', count: 8 },
    },
    {
      share: 10,
      words: 'A jar of marrow, with a label in very old handwriting: NOT YET.',
      coins: { least: 0, most: 0 },
      bait: { id: 'marrow-dab', count: 12 },
    },
    {
      share: 9,
      words: 'A splinter as long as your arm. Of his arm, that is.',
      coins: { least: 0, most: 0 },
      part: 'bone-splinter',
    },
    {
      share: 9,
      words: 'A lump of ice that was in no hurry to get here.',
      coins: { least: 0, most: 0 },
      part: 'old-ice',
    },
    {
      share: 2,
      words: 'A star of frost, whole, without a scratch.',
      coins: { least: 2000, most: 4000 },
      part: 'star-rime',
    },
    { share: 5, words: 'A snowman. He has enjoyed it.', coins: { least: 50, most: 50 } },
  ],
};
