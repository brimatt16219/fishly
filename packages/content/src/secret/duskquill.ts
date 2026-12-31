import type { FishSecret } from '../types.ts';

/**
 * How the fish of Duskquill are caught: in the river of ink, in the dark lake under the castle, and
 * where the sea came into the lost wing. What else lives in these waters is from the old places round
 * them (`lendingRocks.ts`, `lodestoneRock.ts`, `carried.ts`).
 */
const ink = ['river-of-ink', 'the-inkwell'] as const;
const lake = ['unlit-lake'] as const;

export const DUSKQUILL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'second-draft': {
    habitats: ink,
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['paper-moth', 'lugworm'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.46, stamina: 0.42 },
  },
  wickerling: {
    habitats: lake,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub', 'shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.4, stamina: 0.34 },
  },
  'false-lamp': {
    habitats: lake,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.7 },
  },
  marginalia: {
    habitats: ['drowned-aisle'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['paper-moth', 'eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.56, stamina: 0.76 },
  },
  'the-long-overdue': {
    habitats: lake,
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.55, stamina: 1 },
  },
};
