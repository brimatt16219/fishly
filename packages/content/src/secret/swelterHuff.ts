import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Huff is caught. Server only. Nobody casts there
 * but with sweet-nod behind an ear (`hazards.ts`), which is to be had after dark
 * alone, so none of them is asked to like the day.
 */
export const SWELTER_HUFF_SECRETS: Readonly<Record<string, FishSecret>> = {
  pouter: {
    habitats: ['sulk-pool'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.38, stamina: 0.4 },
  },
  'cold-shoulder': {
    habitats: ['sulk-pool'],
    share: 1,
    prefers: {
      // The hour in which the garden has opened and the night has not begun.
      time: ['dusk'],
      weather: ['wind', 'fog', 'clear'],
      season: ['autumn', 'winter'],
      bait: ['eel-strip'],
    },
    fight: { behaviours: ['shoulderer', 'diver'], tempo: 0.5, stamina: 0.7 },
  },
  'the-last-word': {
    habitats: ['sulk-pool'],
    share: 1,
    prefers: { time: ['night'], weather: ['storm', 'wind', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['doubler', 'thrasher', 'darter'], tempo: 0.66, stamina: 0.8 },
  },
};
