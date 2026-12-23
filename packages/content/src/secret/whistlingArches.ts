import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Whistling Arches is caught. Server only.
 *
 * Two waters: round the arches, and under whichever of them hums
 * (`arches.ts`), where all four are and two are only there.
 */
export const WHISTLING_ARCHES_SECRETS: Readonly<Record<string, FishSecret>> = {
  fippleback: {
    habitats: ['arch-water', 'humming-water'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.42, stamina: 0.25 },
  },
  'lintel-bream': {
    habitats: ['arch-water', 'humming-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.36, stamina: 0.42 },
  },
  'tuning-gar': {
    habitats: ['humming-water'],
    share: 1,
    prefers: { weather: ['wind', 'rain', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.6, stamina: 0.45 },
  },
  diapason: {
    habitats: ['humming-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'sulker', 'diver'], tempo: 0.55, stamina: 0.72 },
  },
};
