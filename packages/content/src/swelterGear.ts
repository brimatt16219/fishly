import type { Bait, Rod } from './types.ts';

/**
 * The gear of Swelter (task 5.66.4). Calliope Rattan sells two rods: an umbrella that
 * gives slow hands time, and the Rainstick, the twin of the Slowfrost of Frostspire
 * Reach: it stands on the same rung of the climb, costs the same, asks for a deed of its
 * own, and nobody needs both. The third is a twig that the town gives at the end of its
 * tale. Names are placeholders.
 */
export const SWELTER_RODS: readonly Rod[] = [
  {
    id: 'brolly-rod',
    name: 'Brolly Rod',
    description: 'What comes in under it out of the wet is in no hurry to leave again.',
    path: 'sidegrade',
    soldIn: 'swelter',
    price: 380_000,
    level: 80,
    stats: { lure: 60, luck: 176, control: 24, calm: 28, strength: 14_000 },
    gives: { hook: 1.6 },
    effect: { kind: 'drip', colors: [0xffffff, 0xf08a80, 0xd8352c], rate: 1.4, burst: 11 },
  },
  {
    // It grows a leaf for each new kind landed in a row, and drops them all when one comes twice.
    id: 'sprig-rod',
    name: 'Sprig',
    description: 'A leaf for each new kind you land. It has seen that one before.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 600_000,
    level: 95,
    stats: { lure: 52, luck: 192, control: 24, calm: 24, strength: 30_000 },
    gives: { sprouts: { lure: 7, most: 6 } },
    effect: { kind: 'petals', colors: [0xf4ffd0, 0x9fd03c, 0x3fa848], rate: 1.2, burst: 12 },
  },
  {
    // Turn it over, and it rains where the bobber lies.
    id: 'rainstick-rod',
    name: 'Rainstick',
    description: 'Turn it over, and somewhere out there it rains. The fish cannot tell.',
    path: 'sidegrade',
    twin: 'slowfrost-rod',
    soldIn: 'swelter',
    price: 1_600_000,
    level: 126,
    needs: { by: 'page', area: 'swelter', share: 0.5 },
    stats: { lure: 84, luck: 226, control: 31, calm: 33, strength: 120_000 },
    coat: { id: 'pitcherlit', chance: 0.12 },
    // At home it does what its twin does in the cold. Everywhere else it lends its rain.
    gives: {
      plays: 'drum',
      lends: { weather: 'rain' },
      frost: {
        area: 'swelter',
        coat: 'pitcherlit',
        seconds: 5,
        melts: 1.2,
        quick: 0.4,
        of: 'light',
      },
      heavier: 1.35,
    },
    effect: {
      kind: 'drip',
      colors: [0xffffff, 0x8fe3cf, 0x4cc8c2, 0x3d62ee],
      rate: 2.8,
      burst: 16,
    },
  },
];

export const SWELTER_BAITS: readonly Bait[] = [
  {
    id: 'nectar-drop',
    name: 'Nectar Drop',
    description: 'It tastes of after dark. Fish of the night come up for it at noon.',
    soldIn: 'lanternquay',
    price: 26,
    level: 95,
    lends: { time: 'night' },
  },
];
