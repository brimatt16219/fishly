import type { FishSecret } from '../types.ts';

/** How the fish of Copperwood are caught: in quiet pools, in the woken one, and in that one for whoever said which it would be. */
const QUIET = ['copper-pool'] as const;
const WOKEN = ['woken-pool'] as const;
const CALLED = ['called-pool'] as const;

export const COPPERWOOD_SECRETS: Readonly<Record<string, FishSecret>> = {
  'penny-roach': {
    habitats: [...QUIET, ...WOKEN, ...CALLED],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.38, stamina: 0.3 },
  },
  'verdigris-bream': {
    habitats: [...QUIET, ...WOKEN],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.34, stamina: 0.34 },
  },
  'wire-loach': {
    habitats: [...QUIET, ...WOKEN],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.46, stamina: 0.42 },
  },
  'static-tench': {
    habitats: [...WOKEN, ...CALLED],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.46, stamina: 0.46 },
  },
  'humming-trout': {
    habitats: QUIET,
    share: 1,
    prefers: { season: ['spring', 'autumn'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.54, stamina: 0.62 },
  },
  'live-wire': {
    habitats: WOKEN,
    share: 1,
    prefers: { weather: ['storm', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'thrasher'], tempo: 0.58, stamina: 0.58 },
  },
  'short-fuse': {
    habitats: CALLED,
    share: 1,
    prefers: { season: ['summer', 'winter'], bait: ['peeler-crab'] },
    fight: { behaviours: ['thrasher', 'circler'], tempo: 0.6, stamina: 0.56 },
  },
  'lampfruit-carp': {
    habitats: [...WOKEN, ...CALLED],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.56, stamina: 0.8 },
  },
  'foregone-conclusion': {
    habitats: CALLED,
    share: 1,
    prefers: { weather: ['storm', 'clear'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.6, stamina: 0.98 },
  },
};
