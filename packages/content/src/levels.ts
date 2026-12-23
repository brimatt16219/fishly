import type { Levels } from './types.ts';

/**
 * Level 300 is meant to arrive at roughly 650 hours of active play.
 *
 * `unlocks` will hold the first enchant at 30 and crafting recipes, each
 * added by the task that builds it. Rods,
 * baits and bags that need a level say so themselves, and the banner finds them there.
 */
export const LEVELS: Levels = {
  cap: 300,
  scale: 135,
  unlocks: [
    { level: 8, words: 'Your own aquarium hall' },
    { level: 10, words: 'Your first charm slot' },
    { level: 10, words: 'Joining a guild' },
    { level: 20, words: 'Trading with other players' },
    { level: 40, words: 'A second charm slot' },
    { level: 50, words: 'Founding a guild' },
    { level: 100, words: 'A third charm slot' },
  ],
  charmSlots: [10, 40, 100],
};
