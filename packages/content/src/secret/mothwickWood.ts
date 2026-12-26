import type { FishSecret } from '../types.ts';

/**
 * How the fish of Mothwick Wood are caught. All live in both pools. Each of
 * five likes one moth of the wood above all, which are caught there and sold
 * nowhere (`moths.ts`); the two rarest come for more than one.
 */
const habitats = ['lamplit-pools'] as const;

export const MOTHWICK_WOOD_SECRETS: Readonly<Record<string, FishSecret>> = {
  'birchbark-dace': {
    habitats,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.3 },
  },
  snuffling: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night', 'dawn'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.3 },
  },
  paperfin: {
    habitats,
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['paper-moth'] },
    even: ['weather'],
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.35 },
  },
  wickwhisker: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['candle-moth'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.5 },
  },
  fernfeather: {
    habitats,
    share: 1,
    prefers: { season: ['spring'], bait: ['fern-moth'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.55, stamina: 0.55 },
  },
  gloamwing: {
    habitats,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['dusk-moth'] },
    fight: { behaviours: ['leaper', 'drifter'], tempo: 0.55, stamina: 0.55 },
  },
  cinderowl: {
    habitats,
    share: 1,
    prefers: { time: ['night'], bait: ['cinder-moth'] },
    fight: { behaviours: ['feinter', 'sulker', 'darter'], tempo: 0.6, stamina: 0.7 },
  },
  lampeater: {
    habitats,
    share: 1,
    prefers: { time: ['night'], weather: ['fog', 'clear'], bait: ['candle-moth', 'dusk-moth'] },
    fight: { behaviours: ['sulker', 'thrasher', 'diver'], tempo: 0.55, stamina: 0.9 },
  },
  grandmoth: {
    habitats,
    share: 1,
    prefers: {
      time: ['night'],
      season: ['summer', 'autumn'],
      bait: ['paper-moth', 'fern-moth', 'cinder-moth'],
    },
    fight: {
      behaviours: ['circler', 'leaper', 'drifter'],
      tempo: 0.6,
      stamina: 0.95,
      own: 'wing-dust',
    },
  },
};
