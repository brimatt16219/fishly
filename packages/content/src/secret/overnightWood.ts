import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Overnight Wood are caught. Its ages do the choosing, so the hour and the
 * weather do not matter to them.
 */
const ALL = ['pond-seed', 'pond-spring', 'pond-summer', 'pond-orchard', 'pond-winter'];

export const WOOD_SECRETS: Readonly<Record<string, FishSecret>> = {
  rootlet: {
    habitats: ALL,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.3, stamina: 0.28 },
  },
  barkfin: {
    habitats: ALL,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.34, stamina: 0.3 },
  },
  'compost-carp': {
    habitats: ALL,
    share: 1,
    prefers: { time: ['day'], bait: ['bread-crust'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.42, stamina: 0.45 },
  },
  ringcounter: {
    habitats: ALL,
    share: 1,
    prefers: { time: ['dawn', 'dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'diver'], tempo: 0.5, stamina: 0.58 },
  },
  'dry-promise': {
    habitats: ['pond-seed'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.44, stamina: 0.44 },
  },
  greenhorn: {
    habitats: ['pond-spring'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['dancing-midge'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.48, stamina: 0.42 },
  },
  'first-leaf': {
    habitats: ['pond-spring'],
    share: 1,
    prefers: { time: ['day'], bait: ['sugared-fly'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.48, stamina: 0.54 },
  },
  shadeling: {
    habitats: ['pond-summer'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.46, stamina: 0.46 },
  },
  'long-noon': {
    habitats: ['pond-summer'],
    share: 1,
    prefers: { time: ['day'], bait: ['peppered-prawn'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter', 'darter'], tempo: 0.6, stamina: 0.7 },
  },
  'cider-perch': {
    habitats: ['pond-orchard'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['bread-crust'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.46, stamina: 0.46 },
  },
  'ripe-one': {
    habitats: ['pond-orchard'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['sugared-fly'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.58, stamina: 0.74 },
  },
  'bare-branch': {
    habitats: ['pond-winter'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.5, stamina: 0.58 },
  },
  'next-year': {
    habitats: ['pond-winter'],
    share: 1,
    prefers: { time: ['night'], bait: ['silver-minnow'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.58, stamina: 0.86 },
  },
};
