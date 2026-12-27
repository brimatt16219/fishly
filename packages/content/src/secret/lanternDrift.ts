import type { FishSecret } from '../types.ts';

/** How the fish of the Lantern Drift are caught (`src/drift.ts`): it is what the bobber came down on that counts. */
export const DRIFT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'gutter-gurnard': {
    habitats: ['drift-dark', 'drift-lights', 'set-light'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.31, stamina: 0.33 },
  },
  'lamplit-sprat': {
    habitats: ['drift-lights', 'set-light'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.3, stamina: 0.31 },
  },
  'unlit-eel': {
    habitats: ['drift-dark'],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.46, stamina: 0.52 },
  },
  'night-shift-bream': {
    habitats: ['drift-lights', 'set-light'],
    share: 1,
    prefers: { weather: ['clear', 'rain'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.47, stamina: 0.5 },
  },
  'last-tram': {
    habitats: ['drift-lights', 'drift-dark'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.52, stamina: 0.84 },
  },
  'window-seat': {
    habitats: ['set-light', 'drift-lights'],
    share: 1,
    prefers: { weather: ['fog', 'wind'], bait: ['glow-grub'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.58, stamina: 0.9 },
  },
  'the-early-sun': {
    habitats: ['set-light'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'leaper'], tempo: 0.66, stamina: 0.98 },
  },
};
