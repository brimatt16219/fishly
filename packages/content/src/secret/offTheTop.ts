import type { FishSecret } from '../types.ts';

/** Off the Top: which area each skims along, and when. None is ever on a line, so there is nothing to a fight. */
const NO_FIGHT = { behaviours: ['darter'], tempo: 0, stamina: 0 } as const;
const HARBOUR = 'top-of-the-harbour';
const NEAR = 'top-of-the-near-isles';
const MIDWAY = 'top-of-the-midway-isles';
const CORAL = 'top-of-the-lagoon';
const FEN = 'top-of-the-fen';
const FAR = 'top-of-the-far-isles';
const SEA = 'top-of-the-sea';

export const OFF_THE_TOP_SECRETS: Readonly<Record<string, FishSecret>> = {
  skimstone: { habitats: [HARBOUR, NEAR, MIDWAY], share: 1, prefers: {}, fight: NO_FIGHT },
  'signature-halfbeak': { habitats: [CORAL, FAR, SEA], share: 1, prefers: {}, fight: NO_FIGHT },
  'puddle-strider': { habitats: [FEN, MIDWAY], share: 1, prefers: {}, fight: NO_FIGHT },
  'needle-in-haste': {
    habitats: [HARBOUR, NEAR, MIDWAY, SEA],
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['clear', 'fog'] },
    even: ['weather'],
    fight: NO_FIGHT,
  },
  'hem-runner': {
    habitats: [CORAL, FEN, FAR],
    share: 1,
    prefers: { time: ['dawn', 'day'], season: ['spring', 'summer'] },
    even: ['time'],
    fight: NO_FIGHT,
  },
  'paper-dart': {
    habitats: [HARBOUR, NEAR, MIDWAY, SEA],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['wind', 'clear'] },
    even: ['time'],
    fight: NO_FIGHT,
  },
  'late-swallow': {
    habitats: [CORAL, FEN, FAR],
    share: 1,
    prefers: { time: ['dusk'], season: ['autumn'] },
    fight: NO_FIGHT,
  },
  'fast-colours': {
    habitats: [NEAR, CORAL, FAR],
    share: 1,
    prefers: { weather: ['rain', 'rainbow'], season: ['spring', 'summer'] },
    even: ['season'],
    fight: NO_FIGHT,
  },
  'regatta-sailfin': {
    habitats: [MIDWAY, FEN, SEA],
    share: 1,
    prefers: { weather: ['wind'], time: ['day', 'dusk'] },
    fight: NO_FIGHT,
  },
};
