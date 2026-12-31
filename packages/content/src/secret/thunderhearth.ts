import type { FishSecret } from '../types.ts';

/**
 * How the fish of Thunderhearth are caught: in the lava of Old Flint, struck or not, in the cove
 * under the great rod while it is charged, and in the room that the tune opens. What else lives in
 * these waters is from the old places round them (`slagwaterCut.ts`, `glasswrack.ts`).
 */
const hearth = ['old-fire', 'woken-fire'] as const;

export const THUNDERHEARTH_SECRETS: Readonly<Record<string, FishSecret>> = {
  hearthling: {
    habitats: hearth,
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['lugworm', 'glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.5, stamina: 0.36 },
  },
  'slow-burner': {
    habitats: hearth,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip', 'peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.42, stamina: 0.9 },
  },
  // Only while the great rod has just been struck.
  'second-strike': {
    habitats: ['charged-cove'],
    share: 1.4,
    prefers: { weather: ['storm', 'rain'], bait: ['glow-grub'] },
    even: ['weather'],
    fight: { behaviours: ['bolter', 'leaper'], tempo: 0.72, stamina: 0.5 },
  },
  'glass-harp': {
    habitats: ['ringing-pool'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['paper-moth', 'shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.7 },
  },
  fulgurite: {
    habitats: ['woken-fire'],
    share: 1,
    prefers: { weather: ['storm', 'clear'], bait: ['glow-grub', 'eel-strip'] },
    even: ['weather'],
    fight: { behaviours: ['bolter', 'circler', 'thrasher'], tempo: 0.62, stamina: 1 },
  },
};
