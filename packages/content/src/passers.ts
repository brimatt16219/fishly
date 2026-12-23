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
      turns: { one: 'A small fish turns to your bobber.', many: 'One of the school turns to it.' },
      length: 0.56,
      speed: 0.85,
      roam: { least: 0.8, most: 3 },
      spread: 1.9,
      near: 3,
    },
    {
      id: 'fish',
      name: 'a fair-sized fish',
      turns: { one: 'A fair-sized fish turns to it.', many: 'One of the school turns to it.' },
      length: 0.95,
      speed: 0.6,
      roam: { least: 0.9, most: 3.6 },
      spread: 2.5,
      near: 2.8,
    },
    {
      id: 'ribbon',
      name: 'a long, thin one',
      turns: { one: 'Something long and thin turns to it.', many: 'One of them turns to it.' },
      length: 1.7,
      speed: 0.55,
      roam: { least: 1, most: 3.2 },
      spread: 0,
      near: 2.8,
    },
    {
      id: 'round',
      name: 'a broad, round one',
      turns: { one: 'Something broad and round turns to it.', many: 'One of them turns to it.' },
      length: 1.15,
      speed: 0.35,
      roam: { least: 0.8, most: 2.4 },
      spread: 0,
      near: 2.8,
    },
    {
      id: 'great',
      name: 'a great dark shape',
      turns: { one: 'The great shape turns to your bobber.', many: 'One of them turns to it.' },
      length: 3.8,
      speed: 0.6,
      roam: { least: 3, most: 6.5 },
      spread: 0,
      near: 4,
    },
  ],
};
