import type { FishSecret } from '../types.ts';

/**
 * How the fish of Brushwork Cove are caught: some at any hour, some only where an animal swims
 * that is right, and some where it is wrong. Neither night is worth more than the other.
 */
const COVE = ['chalk-cove'] as const;
const RIGHT = ['right-beast'] as const;
const WRONG = ['wrong-beast'] as const;

export const BRUSHWORK_SECRETS: Readonly<Record<string, FishSecret>> = {
  'chalk-dab': {
    habitats: [...COVE, ...RIGHT, ...WRONG],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.36, stamina: 0.34 },
  },
  'dustpan-goby': {
    habitats: COVE,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.38, stamina: 0.32 },
  },
  'string-pipefish': {
    habitats: [...COVE, ...RIGHT],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.44, stamina: 0.42 },
  },
  'wrong-end-round': {
    habitats: WRONG,
    share: 1,
    prefers: { season: ['spring', 'autumn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.46, stamina: 0.42 },
  },
  footnote: {
    habitats: [...COVE, ...RIGHT],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.6, stamina: 0.5 },
  },
  'could-have-been': {
    habitats: WRONG,
    share: 1,
    prefers: { season: ['summer', 'winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'drifter'], tempo: 0.54, stamina: 0.6 },
  },
  'missing-link': {
    habitats: [...RIGHT, ...WRONG],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.54, stamina: 0.76 },
  },
  'last-of-the-first': {
    habitats: [...RIGHT, ...WRONG],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.55, stamina: 0.98 },
  },
};
