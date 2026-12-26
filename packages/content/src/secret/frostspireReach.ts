import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Frostspire Reach is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`).
 *
 * The Rime Lake is four waters: what comes to a hole by itself (`rime-lake`),
 * and the three kinds of shadow that one may saw over. The bigger the shadow,
 * the rarer what is in it, and the fewer there are. The pool in the palm turns
 * from `melted-sky` to `lit-sky` while the lantern burns, and the Mythic bites
 * at no other time. Every water has a Common fish without preferences that the
 * lightest rod can hook.
 */
export const FROSTSPIRE_REACH_SECRETS: Readonly<Record<string, FishSecret>> = {
  'hobnail-herring': {
    habitats: ['floe-water'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.6, stamina: 0.35 },
  },
  'lone-mitten': {
    habitats: ['floe-water'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.45, stamina: 0.4 },
  },
  'frostbeard-cod': {
    habitats: ['floe-water'],
    share: 1,
    prefers: { time: ['dawn', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  'left-ski': {
    habitats: ['floe-water'],
    share: 1,
    // Whoever lost it was out in weather.
    prefers: { weather: ['wind', 'storm'], season: ['winter'], bait: ['marrow-dab'] },
    fight: { behaviours: ['skater', 'darter'], tempo: 0.7, stamina: 0.5 },
  },
  'muffler-shark': {
    habitats: ['floe-water'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['autumn', 'winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['burrower', 'circler', 'diver'], tempo: 0.62, stamina: 0.75 },
  },
  'splint-eel': {
    habitats: ['green-deep'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.5, stamina: 0.4 },
  },
  'longdrop-sculpin': {
    habitats: ['green-deep'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.55, stamina: 0.5 },
  },
  'crampon-ray': {
    habitats: ['green-deep'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['clear'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.5, stamina: 0.65 },
  },
  ropelength: {
    habitats: ['green-deep'],
    share: 1,
    // Noon and a quarter past.
    prefers: { time: ['day'], weather: ['wind', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter', 'circler'], tempo: 0.66, stamina: 0.8 },
  },
  'sliver-smelt': {
    habitats: ['rime-lake', 'sliver-pane'],
    share: 1.2,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.5, stamina: 0.3 },
  },
  skateblade: {
    habitats: ['rime-lake', 'sliver-pane'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.5, stamina: 0.45 },
  },
  'breath-char': {
    habitats: ['rime-lake', 'broad-pane'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.5 },
  },
  'snowglobe-puffer': {
    habitats: ['rime-lake', 'broad-pane', 'sliver-pane'],
    share: 1,
    prefers: { season: ['winter'], weather: ['clear', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.55, stamina: 0.55 },
  },
  'undersnow-burbot': {
    habitats: ['dark-pane'],
    share: 1,
    prefers: { bait: ['marrow-dab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.55 },
  },
  'icicle-pike': {
    habitats: ['broad-pane', 'dark-pane'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['marrow-dab'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.5, stamina: 0.55 },
  },
  slowthaw: {
    habitats: ['broad-pane', 'dark-pane'],
    share: 1,
    prefers: { time: ['night', 'dawn'], season: ['winter', 'spring'], bait: ['marrow-dab'] },
    fight: { behaviours: ['froster', 'thrasher'], tempo: 0.35, stamina: 0.7 },
  },
  'grandfather-rime': {
    habitats: ['dark-pane'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['clear', 'wind'], bait: ['marrow-dab'] },
    fight: { behaviours: ['froster', 'circler', 'sulker'], tempo: 0.5, stamina: 0.85 },
  },
  'old-midwinter': {
    habitats: ['dark-pane', 'rime-lake'],
    share: 1,
    prefers: { time: ['night'], season: ['winter'], bait: ['marrow-dab'] },
    fight: { behaviours: ['froster', 'circler', 'diver'], tempo: 0.6, stamina: 0.95 },
  },
  'marrowbone-goby': {
    habitats: ['warm-spring', 'black-well'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.55, stamina: 0.35 },
  },
  'honeycomb-shrimp': {
    habitats: ['warm-spring'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.66, stamina: 0.4 },
  },
  'bathhouse-newt': {
    habitats: ['warm-spring'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['skater', 'feinter'], tempo: 0.5, stamina: 0.55 },
  },
  tallowblind: {
    habitats: ['black-well'],
    share: 1.2,
    prefers: { time: ['night', 'dawn'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.5 },
  },
  'funny-bone': {
    habitats: ['black-well', 'warm-spring'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['storm', 'rain'], bait: ['marrow-dab'] },
    fight: { behaviours: ['leaper', 'feinter', 'darter'], tempo: 0.74, stamina: 0.6 },
  },
  skydrip: {
    habitats: ['melted-sky', 'lit-sky'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.5, stamina: 0.35 },
  },
  wishfall: {
    habitats: ['melted-sky', 'lit-sky'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['stars', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'diver'], tempo: 0.7, stamina: 0.55 },
  },
  'the-sky-he-meant': {
    habitats: ['lit-sky'],
    share: 1,
    prefers: {
      time: ['night', 'dusk'],
      weather: ['aurora', 'stars', 'clear'],
      bait: ['eel-strip'],
    },
    fight: {
      behaviours: ['circler', 'leaper', 'drifter'],
      tempo: 0.7,
      stamina: 1,
      own: 'cloud-over',
    },
  },
  sundog: {
    habitats: ['floe-water'],
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['clear'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'circler', 'drifter'], tempo: 0.66, stamina: 0.9 },
  },
  'undelivered-morning': {
    habitats: ['melted-sky', 'lit-sky'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter', 'diver'], tempo: 0.68, stamina: 1 },
  },
};
