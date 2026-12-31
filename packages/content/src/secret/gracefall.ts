import type { FishSecret } from '../types.ts';

/** How the fish of Gracefall are caught: in its long pools, in the rain under the dome, and in the middle of the hedges. */
const still = 'still-waters';
const rain = 'ballroom-rain';
const prize = 'turnabout-pool';

export const GRACEFALL_SECRETS: Readonly<Record<string, FishSecret>> = {
  'curtsey-minnow': {
    habitats: [still, prize],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.44, stamina: 0.32 },
  },
  'dance-card': {
    habitats: [still, rain, prize],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.46, stamina: 0.36 },
  },
  'chandelier-koi': {
    habitats: [still, rain, prize],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.68 },
  },
  'footman-pike': {
    habitats: [still, rain],
    share: 1,
    prefers: { time: ['day', 'dawn'], weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.66, stamina: 0.84 },
  },
  // Only in the middle of the Turnabout: whoever wants it has to find the way there, each day anew.
  'the-last-guest': {
    habitats: [prize],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'feinter', 'sulker'], tempo: 0.62, stamina: 0.98 },
  },
};
