import type { FishSecret } from '../types.ts';

const ANY = ['dull-pool', 'pool-by-violet', 'pool-by-amber', 'pool-by-green'] as const;
const LIT = ['pool-by-violet', 'pool-by-amber', 'pool-by-green'] as const;

/**
 * How the fish inside Dullstone are caught. The one thing that they mind is the light that
 * lies on the pool (`src/geode.ts`); no weather comes in, only a little of the hour.
 */
export const DULLSTONE_SECRETS: Readonly<Record<string, FishSecret>> = {
  'grey-matter': {
    habitats: ANY,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  hummet: {
    habitats: ANY,
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.35, stamina: 0.3 },
  },
  geodling: {
    habitats: ANY,
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.5 },
  },
  'prism-eel': {
    habitats: LIT,
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'darter'], tempo: 0.6, stamina: 0.6 },
  },
  'plum-lustre': {
    habitats: ['pool-by-violet'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.75 },
  },
  honeycut: {
    habitats: ['pool-by-amber'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.8 },
  },
  'the-flawless': {
    habitats: ['pool-by-green'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.95 },
  },
};
