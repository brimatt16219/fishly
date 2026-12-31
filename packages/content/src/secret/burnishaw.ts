import type { FishSecret } from '../types.ts';

/**
 * How the fish of Burnishaw are caught: in the Basin under the crane, and in the warm outflow
 * outside the quay. Three of them bite only while a machine is awake that anybody may wake.
 */
const basin = ['the-basin'] as const;
const warm = ['warm-outflow'] as const;

export const BURNISHAW_SECRETS: Readonly<Record<string, FishSecret>> = {
  'rivet-rudd': {
    habitats: [...basin, ...warm],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.32 },
  },
  'spring-tench': {
    habitats: [...basin, ...warm],
    only: 'fountains',
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.5, stamina: 0.45 },
  },
  'samovar-bream': {
    habitats: [...warm, ...basin],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.5, stamina: 0.65 },
  },
  'overwound-pike': {
    habitats: warm,
    only: 'outflow',
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'darter'], tempo: 0.68, stamina: 0.78 },
  },
  'the-night-express': {
    habitats: basin,
    only: 'lamps',
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'circler', 'feinter'], tempo: 0.72, stamina: 0.95 },
  },
};
