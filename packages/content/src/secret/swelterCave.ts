import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the cistern under Swelter's temple is caught. Server only.
 * What falls into it is what its player's wheel stands at (`temple.ts`): five waters, one
 * at a time, each with the Chipling and one of its own. No sky reaches down there, so
 * none of them minds the weather.
 */
export const SWELTER_CAVE_SECRETS: Readonly<Record<string, FishSecret>> = {
  chipling: {
    habitats: ['cistern', 'cistern-downpour', 'cistern-steam', 'cistern-dew', 'cistern-dry'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.46, stamina: 0.34 },
  },
  gulletspout: {
    habitats: ['cistern', 'cistern-downpour'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.52, stamina: 0.5 },
  },
  'misted-monocle': {
    habitats: ['cistern-steam'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.5, stamina: 0.58 },
  },
  'string-of-pearls': {
    habitats: ['cistern-dew'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.62, stamina: 0.56 },
  },
  'nothing-much': {
    habitats: ['cistern-dry'],
    share: 1,
    prefers: { time: ['day', 'night'], season: ['summer', 'winter'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'thrasher', 'drifter'], tempo: 0.6, stamina: 0.82 },
  },
};
