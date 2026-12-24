import type { PasserRules } from './passerTypes.ts';

/**
 * The fish one can see, in every water: outlines that swim about for a few minutes,
 * alone or in a school. A page may know all of this, for it is what one sees. An
 * outline is shared by several fish, and none is chosen for it before the cast. How
 * many there are and what a cast beside one is worth is in `secret/passers.ts`.
 *
 * Skyglass Flats has shadows of its own, by rules of their own (`shadows.ts`).
 */
export const PASSERS: PasserRules = {
  outlines: [
    {
      id: 'fry',
      name: 'one of a school of small fry',
      turns: 'One of the school turns to your bobber.',
      length: 0.62,
      speed: 0.85,
      roam: { least: 0.8, most: 3 },
      spread: 3,
      near: 3.2,
    },
    {
      id: 'fish',
      name: 'a fair-sized fish',
      turns: 'A fair-sized fish turns to your bobber.',
      length: 1.05,
      speed: 0.6,
      roam: { least: 0.9, most: 3.6 },
      spread: 3.8,
      near: 2.8,
    },
    {
      id: 'ribbon',
      name: 'a long, thin one',
      turns: 'Something long and thin turns to your bobber.',
      length: 1.7,
      speed: 0.55,
      roam: { least: 1, most: 3.2 },
      spread: 0,
      near: 2.8,
    },
    {
      id: 'round',
      name: 'a broad, round one',
      turns: 'Something broad and round turns to your bobber.',
      length: 1.2,
      speed: 0.35,
      roam: { least: 0.8, most: 2.4 },
      spread: 0,
      near: 2.8,
    },
    {
      id: 'great',
      name: 'a great dark shape',
      turns: 'The great dark shape turns to your bobber.',
      length: 3.8,
      speed: 0.6,
      roam: { least: 3, most: 6.5 },
      spread: 0,
      near: 4,
    },
    {
      id: 'skim',
      name: 'something quick with a wake behind it',
      // A bobber is nothing to it, so this is never said.
      turns: 'It goes by your bobber without a look.',
      length: 0.7,
      speed: 1.9,
      round: 0.62,
      roam: { least: 1.5, most: 5 },
      spread: 2.4,
      near: 1.5,
    },
  ],
};
