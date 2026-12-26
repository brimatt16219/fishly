import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Sunken Choir is caught. Server only. The pools of the Nave and
 * the lanes of the Streets are there for one song and gone for the other (`choir.ts`).
 */
export const SUNKEN_CHOIR_SECRETS: Readonly<Record<string, FishSecret>> = {
  // ---- The whirling sea
  'roundabout-mackerel': {
    habitats: ['whirling-sea'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.38, stamina: 0.34 },
  },
  'compass-ray': {
    habitats: ['whirling-sea'],
    share: 1,
    prefers: { time: ['day', 'dawn'], bait: ['lugworm'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.48, stamina: 0.5 },
  },
  'postal-squid': {
    habitats: ['whirling-sea'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['wind', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['slipper', 'darter', 'feinter'], tempo: 0.62, stamina: 0.68 },
  },
  // ---- The Dry Dock
  'keel-hugger': {
    habitats: ['launching-pool'],
    share: 1.2,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.36, stamina: 0.42 },
  },
  'no-hurry-lump': {
    habitats: ['launching-pool'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.32, stamina: 0.48 },
  },
  'caulking-eel': {
    habitats: ['launching-pool'],
    share: 1,
    prefers: { time: ['night', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.55 },
  },
  'riveters-crab': {
    habitats: ['launching-pool'],
    share: 1,
    prefers: { time: ['day', 'dawn'], weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['burrower', 'sulker'], tempo: 0.44, stamina: 0.8 },
  },
  // ---- The Nave
  'treble-tetra': {
    habitats: ['treble-pool'],
    share: 1.1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'leaper'], tempo: 0.38, stamina: 0.28 },
  },
  'candle-shrimp': {
    habitats: ['treble-pool', 'alto-pool', 'tenor-pool', 'bass-pool', 'under-the-rose'],
    share: 1.1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.4, stamina: 0.35 },
  },
  'alto-bream': {
    habitats: ['alto-pool', 'treble-pool'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.46, stamina: 0.5 },
  },
  'tenor-drum': {
    habitats: ['tenor-pool', 'bass-pool'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.5, stamina: 0.58 },
  },
  'basso-grouper': {
    habitats: ['bass-pool'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['rain', 'fog', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['singer', 'sulker', 'diver'], tempo: 0.46, stamina: 0.86 },
  },
  'stopped-diapason': {
    habitats: ['tenor-pool', 'bass-pool', 'alto-pool'],
    share: 1,
    prefers: { time: ['day', 'dusk'], weather: ['wind', 'storm', 'rain'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['singer', 'sulker', 'thrasher'], tempo: 0.52, stamina: 0.9 },
  },
  'the-cantor': {
    habitats: ['treble-pool', 'alto-pool', 'tenor-pool', 'bass-pool'],
    share: 1,
    prefers: { time: ['dusk', 'dawn'], weather: ['fog', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['singer', 'circler', 'feinter'], tempo: 0.62, stamina: 0.96 },
  },
  // ---- The Streets
  'plaster-parrot': {
    habitats: ['drowned-streets'],
    share: 1.2,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.38, stamina: 0.38 },
  },
  'doorstep-flounder': {
    habitats: ['drowned-streets'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.34, stamina: 0.38 },
  },
  'washday-jelly': {
    habitats: ['drowned-streets'],
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.4, stamina: 0.5 },
  },
  'home-by-dark-shark': {
    habitats: ['drowned-streets'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['fog', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'circler', 'thrasher'], tempo: 0.62, stamina: 0.76 },
  },
  'number-eleven': {
    habitats: ['drowned-streets'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver', 'feinter'], tempo: 0.4, stamina: 0.92 },
  },
  // ---- The Bell Foundry
  'bell-metal-carp': {
    habitats: ['quench-pool'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.36, stamina: 0.44 },
  },
  'kettle-crab': {
    habitats: ['quench-pool'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['thrasher', 'sulker'], tempo: 0.48, stamina: 0.56 },
  },
  // ---- The Rose Room
  'leaded-angelfish': {
    habitats: ['under-the-rose'],
    share: 1.1,
    prefers: { time: ['day', 'dawn'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.52, stamina: 0.48 },
  },
  'lamplit-moth-ray': {
    habitats: ['under-the-rose'],
    share: 1,
    prefers: { time: ['night', 'dusk'], weather: ['clear', 'fog', 'wind'], bait: ['glow-grub'] },
    fight: { behaviours: ['shier', 'drifter', 'circler'], tempo: 0.6, stamina: 0.74 },
  },
  'the-answer': {
    habitats: ['under-the-rose', 'launching-pool'],
    share: 1,
    prefers: {
      time: ['night', 'dawn'],
      weather: ['clear', 'stars'],
      bait: ['shore-shrimp'],
    },
    fight: {
      behaviours: ['drifter', 'leaper', 'diver'],
      tempo: 0.72,
      stamina: 1,
      own: 'answering',
    },
  },
};
