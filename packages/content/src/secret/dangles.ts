import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Dangles is caught. Server only, as for Lanternquay
 * (`secret/lanternquay.ts`). What falls from a higher isle is mixed in by the room, so
 * a fish names only the ponds it lives in, and `met-waters` for where two of them meet.
 */
const PONDS = ['first-pond', 'wet-pond', 'askew-pond', 'sunny-pond'] as const;

export const DANGLES_SECRETS: Readonly<Record<string, FishSecret>> = {
  plumpdrop: {
    habitats: ['dripping-sea', ...PONDS, 'met-waters'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  'eaves-dace': {
    habitats: ['dripping-sea', 'wet-pond', 'first-pond'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.26 },
  },
  'windsock-eel': {
    habitats: ['dripping-sea', 'wet-pond', 'askew-pond'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.54, stamina: 0.46 },
  },
  parasole: {
    habitats: ['sunny-pond', 'first-pond', 'met-waters'],
    share: 1,
    prefers: { weather: ['clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.54, stamina: 0.44 },
  },
  gadabout: {
    habitats: ['dripping-sea', ...PONDS],
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'circler'], tempo: 0.64, stamina: 0.68 },
  },
  betwixt: {
    habitats: ['met-waters'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.66, stamina: 0.68 },
  },
  fogling: {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter'], tempo: 0.34, stamina: 0.26 },
  },
  'long-overcast': {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'sulker'], tempo: 0.5, stamina: 0.88 },
  },
};
