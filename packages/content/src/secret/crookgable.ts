import type { FishSecret } from '../types.ts';

/** How the fish of Crookgable are caught: in the harbour between its moles, and in the cistern on its roofs. */
const harbour = ['lookaway-harbour'] as const;
const cistern = ['roof-cistern'] as const;

export const CROOKGABLE_SECRETS: Readonly<Record<string, FishSecret>> = {
  turncoat: {
    habitats: harbour,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.4, stamina: 0.3 },
  },
  drainpiper: {
    habitats: cistern,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.45, stamina: 0.3 },
  },
  'false-bottom': {
    habitats: harbour,
    share: 1,
    prefers: { time: ['dusk', 'dawn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.45, stamina: 0.45 },
  },
  'watertight-alibi': {
    habitats: [...harbour, ...cistern],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.6, stamina: 0.65 },
  },
  'nobody-in-particular': {
    habitats: cistern,
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'feinter', 'diver'], tempo: 0.6, stamina: 0.85 },
  },
};
