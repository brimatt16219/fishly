import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Stopclock is caught. Server only. All live in the
 * water inside the clock's face. Where a player has set the hands, the hour is
 * lent to that water for them alone: a fish that wishes for it bites, though
 * less often than at the real hour (`borrowed` in `odds.ts`).
 */
export const STOPCLOCK_SECRETS: Readonly<Record<string, FishSecret>> = {
  tickfin: {
    habitats: ['still-hour'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.25 },
  },
  'second-hand': {
    habitats: ['still-hour'],
    share: 0.8,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    even: ['weather'],
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  cockcrow: {
    habitats: ['still-hour'],
    share: 1.2,
    prefers: { time: ['dawn'], bait: ['shore-shrimp', 'lugworm'] },
    fight: { behaviours: ['leaper', 'darter'], tempo: 0.55, stamina: 0.35 },
  },
  'gnomon-bream': {
    habitats: ['still-hour'],
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab', 'shore-shrimp'] },
    fight: { behaviours: ['diver', 'darter'], tempo: 0.5, stamina: 0.5 },
  },
  'dimmet-ray': {
    habitats: ['still-hour'],
    share: 1,
    prefers: { time: ['dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.55, stamina: 0.65 },
  },
  mainspring: {
    habitats: ['still-hour'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip', 'glow-grub'] },
    fight: { behaviours: ['circler', 'thrasher'], tempo: 0.7, stamina: 0.8 },
  },
};
