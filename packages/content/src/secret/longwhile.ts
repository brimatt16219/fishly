import type { FishSecret } from '../types.ts';

/**
 * How the fish of Longwhile are caught: in the oil bath of the Works, under the ice of the great
 * lake, in the four ponds while the lever has turned them, and in the Spare Hour. The rest of what
 * lives in these waters has always been on Quarterholm (`quarterholm.ts`).
 */
const bath = 'oil-bath';
const ice = 'under-the-ice';
const spare = 'spare-hour';

export const LONGWHILE_SECRETS: Readonly<Record<string, FishSecret>> = {
  cogtooth: {
    habitats: [bath, spare],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['circler'], tempo: 0.44, stamina: 0.34 },
  },
  minuteling: {
    habitats: [ice, bath],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp', 'lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.52, stamina: 0.36 },
  },
  frostdial: {
    habitats: [ice],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.7 },
  },
  // Only while the lever has sent the seasons on: then it is in all four ponds, and in the wrong coat.
  'turncoat-trout': {
    habitats: ['blossom-pond', 'midsummer-pool', 'leaffall-tarn', 'ice-hole'],
    only: 'turned',
    share: 1.4,
    prefers: { bait: ['peeler-crab', 'glow-grub'] },
    fight: { behaviours: ['feinter', 'leaper'], tempo: 0.6, stamina: 0.66 },
  },
  // Behind a door that is there for one hour of the day. It wishes for nothing more than that.
  'the-thirteenth-stroke': {
    habitats: [spare],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['eel-strip', 'glow-grub'] },
    fight: { behaviours: ['circler', 'sulker', 'feinter'], tempo: 0.6, stamina: 1 },
  },
};
