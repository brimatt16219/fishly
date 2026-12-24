import type { Levels } from './types.ts';

/**
 * Level 300 is meant to arrive at roughly 650 hours of active play.
 *
 * `unlocks` holds no more than two to a level. Rods, baits, bags and what a workbench makes
 * say themselves which level they need, and the banner finds them there.
 */
export const LEVELS: Levels = {
  cap: 300,
  scale: 135,
  unlocks: [
    { level: 8, words: 'Your own aquarium hall' },
    { level: 10, words: 'Your first charm slot' },
    { level: 10, words: 'The workbench and a first trap' },
    { level: 13, words: 'The Tide Table' },
    { level: 14, words: 'A second trap place' },
    { level: 15, words: 'Joining a guild' },
    { level: 20, words: 'Trading with other players' },
    { level: 22, words: 'The Hand Net and a third trap' },
    { level: 26, words: 'A fourth trap place' },
    { level: 30, words: 'The altar under Tidelight Knoll' },
    { level: 40, words: 'A second charm slot' },
    { level: 50, words: 'Founding a guild' },
    { level: 60, words: 'Silver Relics for sale' },
    { level: 100, words: 'A third charm slot' },
    { level: 100, words: 'A second slot on a rod' },
  ],
  charmSlots: [10, 40, 100],
  // A few minutes of fishing each. Sailing round every place there is brings about what
  // fishing for as long would at the levels where one does so, and no more.
  found: {
    place: { least: 100, perMetre: 0.3, wanders: 400 },
    rod: { least: 100, perLevel: 8 },
    page: { perFish: 3 },
  },
};
