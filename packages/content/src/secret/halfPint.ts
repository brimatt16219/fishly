import type { FishSecret } from '../types.ts';

const GREEN = 'the-green';
const SNOW = 'the-snow';

/**
 * How the twelve of the first two layers are caught. No weather gets down to
 * them, and of the hour only as much as makes a fish a little hungrier: what they
 * go by down there is a clock somebody has dropped.
 */
export const HALF_PINT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'napkin-goby': {
    habitats: [GREEN],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.46, stamina: 0.36 },
  },
  'kelp-footman': {
    habitats: [GREEN],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.46, stamina: 0.4 },
  },
  'gravy-boat': {
    habitats: [GREEN],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.5 },
  },
  undersider: {
    habitats: [GREEN],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.58, stamina: 0.64 },
  },
  candelabream: {
    habitats: [GREEN],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'darter', 'circler'], tempo: 0.62, stamina: 0.78 },
  },
  'ninth-guest': {
    habitats: [GREEN],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'feinter', 'circler'], tempo: 0.62, stamina: 0.96 },
  },
  'first-flake': {
    habitats: [SNOW],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.42 },
  },
  mothball: {
    habitats: [SNOW],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.5 },
  },
  tinselback: {
    habitats: [SNOW],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.56, stamina: 0.54 },
  },
  'counterpane-ray': {
    habitats: [SNOW],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.56, stamina: 0.72 },
  },
  'paperweight-puffer': {
    habitats: [SNOW],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler', 'feinter'], tempo: 0.62, stamina: 0.84 },
  },
  'old-wintering': {
    habitats: [SNOW],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler', 'sulker'], tempo: 0.68, stamina: 1 },
  },
};
