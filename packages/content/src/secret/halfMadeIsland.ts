import type { FishSecret } from '../types.ts';

/** How the fish of the Half-Made Island are caught: which end of it one casts from does the choosing. */
export const HALF_MADE_SECRETS: Readonly<Record<string, FishSecret>> = {
  'rough-draft': {
    habitats: ['drawn-end'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.28, stamina: 0.2 },
  },
  'dotted-line': {
    habitats: ['drawn-end'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.42, stamina: 0.44 },
  },
  'rubbed-out': {
    habitats: ['drawn-end'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.5, stamina: 0.56 },
  },
  'the-grand-design': {
    habitats: ['drawn-end'],
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler', 'diver'], tempo: 0.56, stamina: 0.72 },
  },
  'tenpenny-dace': {
    habitats: ['nailed-middle'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.28, stamina: 0.18 },
  },
  'spirit-level': {
    habitats: ['nailed-middle'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.42, stamina: 0.44 },
  },
  sawhorse: {
    habitats: ['nailed-middle'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.48, stamina: 0.56 },
  },
  'load-bearer': {
    habitats: ['nailed-middle'],
    share: 1,
    prefers: { time: ['night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.56, stamina: 0.76 },
  },
  'still-drying': {
    habitats: ['painted-end'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.28, stamina: 0.2 },
  },
  'masking-tape': {
    habitats: ['painted-end'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.43, stamina: 0.45 },
  },
  'still-life': {
    habitats: ['painted-end'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.48, stamina: 0.58 },
  },
  'finishing-touch': {
    habitats: ['painted-end'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'darter', 'diver'], tempo: 0.58, stamina: 0.84 },
  },
};
