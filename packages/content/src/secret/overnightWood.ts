import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Overnight Wood are caught. Its ages do the choosing, so the hour and the
 * weather do not matter to them.
 */
const WICKED = ['wicked-summer', 'wicked-orchard', 'wicked-winter'];
const ALL = ['pond-seed', 'pond-spring', 'pond-summer', 'pond-orchard', 'pond-winter', ...WICKED];

export const WOOD_SECRETS: Readonly<Record<string, FishSecret>> = {
  rootlet: {
    habitats: ALL,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.28, stamina: 0.18 },
  },
  barkfin: {
    habitats: ALL,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.28, stamina: 0.18 },
  },
  'compost-carp': {
    habitats: ALL,
    share: 1,
    prefers: { time: ['day'], bait: ['lugworm'] },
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
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.48, stamina: 0.42 },
  },
  'first-leaf': {
    habitats: ['pond-spring'],
    share: 1,
    prefers: { time: ['day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.48, stamina: 0.54 },
  },
  shadeling: {
    habitats: ['pond-summer', 'wicked-summer'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.46, stamina: 0.46 },
  },
  'long-noon': {
    habitats: ['pond-summer', 'wicked-summer'],
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'drifter', 'darter'], tempo: 0.6, stamina: 0.7 },
  },
  'cider-perch': {
    habitats: ['pond-orchard', 'wicked-orchard'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.46, stamina: 0.46 },
  },
  'ripe-one': {
    habitats: ['pond-orchard', 'wicked-orchard'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler'], tempo: 0.58, stamina: 0.74 },
  },
  'bare-branch': {
    habitats: ['pond-winter', 'wicked-winter'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.5, stamina: 0.58 },
  },
  'next-year': {
    habitats: ['pond-winter', 'wicked-winter'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.58, stamina: 0.86 },
  },
  // Only on its wicked nights, from its summer on: the hour is asked of the water already.
  thumbnip: {
    habitats: WICKED,
    share: 2,
    prefers: { weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.55, stamina: 0.5 },
  },
  fingerthief: {
    habitats: WICKED,
    share: 2,
    prefers: { weather: ['fog', 'wind'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.6, stamina: 0.62 },
  },
  'what-hollis-heard': {
    habitats: WICKED,
    share: 2,
    prefers: { weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'darter', 'circler'], tempo: 0.62, stamina: 0.84 },
  },
};
