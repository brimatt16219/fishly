import type { FishSecret } from '../types.ts';

/**
 * How the fish of Upper Crust, the Lowering and the Rest of Winter are caught. None
 * of them keeps hours: a loaf has no weather, a quarry goes by how many have been
 * landed, and in the Rest of Winter it is always the same evening.
 */
export const RESTS_SECRETS: Readonly<Record<string, FishSecret>> = {
  crustling: {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['bread-crust'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.25 },
  },
  'butter-dab': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.3 },
  },
  'egg-soldier': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.4 },
  },
  'seeded-eel': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.55 },
  },
  'thick-cut': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['bread-crust'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.7 },
  },
  'old-leaven': {
    habitats: ['marmalade'],
    share: 1,
    prefers: { bait: ['bread-crust'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.4, stamina: 0.9 },
  },
  gritling: {
    habitats: ['brim-water', 'ledge-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.25 },
  },
  'plumb-bob': {
    habitats: ['brim-water', 'ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.35 },
  },
  ashlar: {
    habitats: ['brim-water', 'ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.5 },
  },
  'fuse-eel': {
    habitats: ['ledge-water', 'old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.55, stamina: 0.55 },
  },
  overseer: {
    habitats: ['old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.55, stamina: 0.7 },
  },
  hundredweight: {
    habitats: ['old-water', 'snap-hole'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.45, stamina: 0.95 },
  },
  slushling: {
    habitats: ['first-thaw', 'black-pool'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.3 },
  },
  'evening-smelt': {
    habitats: ['first-thaw', 'black-pool', 'under-lights'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.5, stamina: 0.3 },
  },
  'snowed-in': {
    habitats: ['first-thaw', 'black-pool', 'under-lights'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.45, stamina: 0.5 },
  },
  skateblade: {
    habitats: ['black-pool', 'under-lights'],
    share: 1,
    prefers: { bait: ['silver-minnow'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.6, stamina: 0.6 },
  },
  'curtain-ray': {
    habitats: ['black-pool', 'under-lights'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.55, stamina: 0.75 },
  },
  'nine-oclock': {
    habitats: ['under-lights'],
    share: 1,
    prefers: { bait: ['silver-minnow'] },
    fight: { behaviours: ['circler', 'thrasher'], tempo: 0.5, stamina: 0.95 },
  },
};
