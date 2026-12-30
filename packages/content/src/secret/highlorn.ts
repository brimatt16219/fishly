import type { FishSecret } from '../types.ts';

/** How the fish of Highlorn are caught: in the stream that comes down it, and in the old cloud. */
const stream = ['stair-water'] as const;
const cloud = ['old-cloud'] as const;

export const HIGHLORN_SECRETS: Readonly<Record<string, FishSecret>> = {
  'stair-char': {
    habitats: stream,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.44, stamina: 0.34 },
  },
  // It comes down the mountain with the rain.
  'fleece-dace': {
    habitats: [...cloud, ...stream],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.46, stamina: 0.42 },
  },
  'updraught-ray': {
    habitats: cloud,
    share: 1,
    prefers: { time: ['day', 'dawn'], weather: ['wind', 'clear'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.5, stamina: 0.66 },
  },
  'cold-front': {
    habitats: cloud,
    share: 1,
    prefers: { weather: ['wind', 'storm', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'sulker'], tempo: 0.64, stamina: 0.84 },
  },
  'the-long-answer': {
    habitats: cloud,
    share: 1,
    prefers: { time: ['dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler', 'diver'], tempo: 0.62, stamina: 0.98 },
  },
};
