import type { DailyRules } from './dailyTypes.ts';
import { at } from './maps/quayPlaces.ts';

/**
 * Something small for coming by (task 5.81): seven gifts that grow and begin again, one
 * for each day a player comes. A day they do not come counts for nothing at all: the next
 * gift waits. Then what a friend of a week may be given, and three benches for two.
 * None of it is ever needed. The room decides and pays (`apps/server/src/room/Daily.ts`).
 */
export const DAILY: DailyRules = {
  gifts: [
    { bait: { id: 'lugworm', count: 10 } },
    { coins: { least: 20, perLevel: 4 } },
    { bait: { id: 'shore-shrimp', count: 12 } },
    { parts: { 'tarred-twine': 2, 'lamp-glass': 1 } },
    { coins: { least: 30, perLevel: 6 } },
    { bait: { id: 'glow-grub', count: 12 } },
    { coins: { least: 60, perLevel: 12 }, parts: { 'star-iron': 1 } },
  ],
  topLevel: 150,
  gift: { friendDays: 7, mostBait: 10 },
  treats: {
    reach: 2.4,
    bait: { id: 'shore-shrimp', count: 5 },
    spots: [
      {
        id: 'cliff-bench',
        name: 'The bench on the cliff',
        place: 'lanternquay',
        ...at.lighthouse(-3.4, 8.6),
        says: 'Somebody left a flask here, and two cups. It was still warm.',
      },
      {
        id: 'mothwick-bench',
        name: 'The bench in Mothwick Wood',
        place: 'mothwick-wood',
        x: 5,
        z: 5.4,
        says: 'The moths went round you both, and left something on the arm.',
      },
      {
        id: 'orchard-bench',
        name: 'The bench in Windfall Orchard',
        place: 'windfall-orchard',
        x: 5.8,
        z: 15.4,
        says: 'One apple fell, exactly between you. There was a note on it.',
      },
    ],
  },
};
