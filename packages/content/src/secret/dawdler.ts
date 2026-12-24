import type { FishSecret } from '../types.ts';

/**
 * How and when each fish that goes about with the Dawdler is caught. Server
 * only. Two waters, which both go where it goes (`dawdler.ts`): the pond on
 * its shell, and the sea its feet have stirred up.
 */
export const DAWDLER_SECRETS: Readonly<Record<string, FishSecret>> = {
  crumbchaser: {
    habitats: ['stirred-water'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.2 },
  },
  'saucer-loach': {
    habitats: ['shell-pond'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.3, stamina: 0.28 },
  },
  'barnacle-porter': {
    habitats: ['stirred-water', 'shell-pond'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.45 },
  },
  'potted-newt': {
    habitats: ['shell-pond'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['rain', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.45, stamina: 0.45 },
  },
  'upstairs-lodger': {
    habitats: ['stirred-water', 'shell-pond'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'feinter', 'diver'], tempo: 0.5, stamina: 0.65 },
  },
};
