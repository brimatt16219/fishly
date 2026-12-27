import type { FishSecret } from '../types.ts';

/**
 * How the fish of the rain bowls, Doubtful Isle and Brightfoot are caught. The weather has let
 * the player in already, so none of them minds it again.
 */
export const FLEETING_SECRETS: Readonly<Record<string, FishSecret>> = {
  puddlewink: {
    habitats: ['rain-bowl'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.3, stamina: 0.26 },
  },
  'thimble-carp': {
    habitats: ['rain-bowl'],
    share: 1,
    prefers: { bait: ['bread-crust'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.3, stamina: 0.3 },
  },
  gutterstar: {
    habitats: ['rain-bowl'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.44, stamina: 0.42 },
  },
  rainmaker: {
    habitats: ['rain-bowl'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.52, stamina: 0.56 },
  },
  'old-dry': {
    habitats: ['rain-bowl'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'circler', 'diver'], tempo: 0.54, stamina: 0.74 },
  },
  perhapsling: {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.34, stamina: 0.28 },
  },
  smudge: {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.34, stamina: 0.32 },
  },
  'half-a-memory': {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.46, stamina: 0.44 },
  },
  'left-slipper': {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.48, stamina: 0.6 },
  },
  afterthought: {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'darter', 'circler'], tempo: 0.62, stamina: 0.68 },
  },
  'nobodys-pike': {
    habitats: ['doubtful-water'],
    share: 1,
    prefers: { bait: ['silver-minnow'] },
    fight: { behaviours: ['diver', 'darter', 'circler'], tempo: 0.6, stamina: 0.84 },
  },
  'tangerine-dart': {
    habitats: ['warm-light'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.38, stamina: 0.3 },
  },
  'first-red': {
    habitats: ['warm-light'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.5, stamina: 0.44 },
  },
  'greengage-minnow': {
    habitats: ['green-light'],
    share: 1,
    prefers: { bait: ['bread-crust'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.34, stamina: 0.3 },
  },
  'plumb-middle': {
    habitats: ['green-light'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.52, stamina: 0.58 },
  },
  'indigo-idler': {
    habitats: ['cold-light'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.44, stamina: 0.48 },
  },
  'violet-end': {
    habitats: ['cold-light'],
    share: 1,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'circler', 'feinter'], tempo: 0.62, stamina: 0.72 },
  },
  crock: {
    habitats: ['warm-light', 'green-light', 'cold-light'],
    share: 1,
    prefers: { bait: ['silver-minnow'] },
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.56, stamina: 0.88 },
  },
};
