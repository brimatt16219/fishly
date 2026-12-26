import type { FishSecret } from '../types.ts';

/**
 * How the fish of Upper Crust, the Lowering and the Rest of Winter are caught. The
 * weather is nothing to any of them, down there and in there, but they do know what
 * time it is, even where it looks like the same evening always.
 */
export const RESTS_SECRETS: Readonly<Record<string, FishSecret>> = {
  crustling: {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.28, stamina: 0.25 },
  },
  'butter-dab': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.28, stamina: 0.3 },
  },
  'egg-soldier': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.4 },
  },
  'seeded-eel': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.55 },
  },
  'thick-cut': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.7 },
  },
  'old-leaven': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { time: ['dawn'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.4, stamina: 0.9 },
  },
  gritling: {
    habitats: ['brim-water', 'ledge-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.32, stamina: 0.25 },
  },
  'plumb-bob': {
    habitats: ['brim-water', 'ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.28, stamina: 0.35 },
  },
  ashlar: {
    habitats: ['brim-water', 'ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { time: ['day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.5 },
  },
  'fuse-eel': {
    habitats: ['ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.55, stamina: 0.55 },
  },
  overseer: {
    habitats: ['old-water', 'snap-hole'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.55, stamina: 0.7 },
  },
  hundredweight: {
    habitats: ['old-water', 'snap-hole'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.45, stamina: 0.95 },
  },
  slushling: {
    habitats: ['first-thaw', 'black-pool'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.32, stamina: 0.3 },
  },
  'evening-smelt': {
    habitats: ['first-thaw', 'black-pool', 'under-lights'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.35, stamina: 0.3 },
  },
  'snowed-in': {
    habitats: ['first-thaw', 'black-pool', 'under-lights'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.45, stamina: 0.5 },
  },
  'outside-edge': {
    habitats: ['black-pool', 'under-lights'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.6, stamina: 0.6 },
  },
  'curtain-ray': {
    habitats: ['black-pool', 'under-lights'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.75 },
  },
  'nine-oclock': {
    habitats: ['under-lights'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'thrasher'], tempo: 0.5, stamina: 0.95 },
  },
};
