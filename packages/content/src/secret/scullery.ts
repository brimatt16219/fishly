import type { FishSecret } from '../types.ts';

/**
 * How the six fish of the Scullery are caught: in the great sink, and in the
 * water beside a floating cup, wherever that is. No sky is seen from the sink,
 * so only the hour means anything there, and only to those who wait for
 * everybody to have gone to bed.
 */
export const SCULLERY_SECRETS: Readonly<Record<string, FishSecret>> = {
  rinsefin: {
    habitats: ['sink', 'cup-wake'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.45, stamina: 0.28 },
  },
  lathersnout: {
    habitats: ['sink'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.45 },
  },
  'jughandle-eel': {
    habitats: ['sink'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.55, stamina: 0.55 },
  },
  cupshadow: {
    habitats: ['cup-wake'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.6, stamina: 0.4 },
  },
  mendseam: {
    habitats: ['sink', 'cup-wake'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.6, stamina: 0.65 },
  },
  'old-dregs': {
    habitats: ['sink'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.5, stamina: 1 },
  },
};
