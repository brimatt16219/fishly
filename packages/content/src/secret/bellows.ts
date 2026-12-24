import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Bellows is caught. Server only. The breath of
 * the giant is the clock down there (`bellows.ts`): one fish lies in the lava
 * while it is low, and two come up with it.
 */
export const BELLOWS_SECRETS: Readonly<Record<string, FishSecret>> = {
  perspirat: {
    habitats: ['breath-dew'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.5, stamina: 0.25 },
  },
  coughdrop: {
    habitats: ['breath-dew'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.55, stamina: 0.5 },
  },
  stokestoat: {
    habitats: ['banked-fire', 'risen-fire', 'heart-fire'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.55, stamina: 0.4 },
  },
  grateperch: {
    habitats: ['banked-fire'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  'leather-bellowsfish': {
    habitats: ['risen-fire', 'heart-fire'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'leaper'], tempo: 0.6, stamina: 0.75 },
  },
  kindleheart: {
    habitats: ['heart-fire'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub', 'eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'thrasher', 'drifter'], tempo: 0.65, stamina: 0.95 },
  },
};
