import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Old Daylight is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`). The deep of the lake is cast into from
 * a beast's head or from the High Shelf alone. In the tar all of them are slow.
 * The hollows hold water only on a night after a full ring, so what lives there
 * wishes for nothing but a bait and a season.
 */
export const OLD_DAYLIGHT_SECRETS: Readonly<Record<string, FishSecret>> = {
  'pumice-dab': {
    habitats: ['rim-bay', 'rim-pools'],
    share: 1.1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  'stone-sprat': {
    habitats: ['rim-bay', 'rim-pools'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter'], tempo: 0.34, stamina: 0.24 },
  },
  'not-home-yet': {
    habitats: ['rim-bay', 'rim-pools'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.56, stamina: 0.44 },
  },
  hailjaw: {
    habitats: ['rim-bay', 'rim-pools'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.6, stamina: 0.74 },
  },
  'buckler-fry': {
    habitats: ['fern-pools'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.34, stamina: 0.28 },
  },
  quilltetch: {
    habitats: ['fern-pools'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.6, stamina: 0.46 },
  },
  regatta: {
    habitats: ['fern-pools'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['leaper', 'circler'], tempo: 0.62, stamina: 0.66 },
  },
  'caller-by': {
    habitats: ['fern-pools'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'sulker', 'thrasher'], tempo: 0.56, stamina: 0.8 },
  },
  wicklight: {
    habitats: ['daylight-lake', 'daylight-deep'],
    share: 1.2,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.34, stamina: 0.24 },
  },
  noonday: {
    habitats: ['daylight-lake', 'daylight-deep'],
    share: 1,
    prefers: { time: ['day'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.58, stamina: 0.44 },
  },
  'lychgate-gar': {
    habitats: ['daylight-lake', 'daylight-deep'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['eel-strip'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.66, stamina: 0.66 },
  },
  'slow-candle': {
    habitats: ['daylight-deep'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.5, stamina: 0.84 },
  },
  swanless: {
    habitats: ['daylight-deep'],
    share: 1,
    prefers: { time: ['dawn', 'night'], weather: ['fog', 'rain'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'diver', 'feinter'], tempo: 0.68, stamina: 0.92 },
  },
  'first-of-all': {
    habitats: ['daylight-deep'],
    share: 1,
    prefers: { time: ['dawn'], weather: ['clear'], bait: ['lugworm'] },
    fight: {
      behaviours: ['darter', 'feinter', 'leaper'],
      tempo: 0.8,
      stamina: 0.94,
      own: 'first-light',
    },
  },
  cobblet: {
    habitats: ['tar-pans'],
    share: 1.2,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.14, stamina: 0.24 },
  },
  'inkwell-curl': {
    habitats: ['tar-pans'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.18, stamina: 0.32 },
  },
  'never-hurried': {
    habitats: ['tar-pans'],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.24, stamina: 0.44 },
  },
  'latch-scorpion': {
    habitats: ['tar-pans'],
    share: 1,
    prefers: { time: ['dusk', 'night'], weather: ['wind', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.28, stamina: 0.54 },
  },
  tabletop: {
    habitats: ['tar-pans'],
    share: 0.8,
    prefers: { time: ['day'], weather: ['clear'], bait: ['lugworm'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.2, stamina: 0.6 },
  },
  greenwake: {
    habitats: ['ring-hollows'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.3 },
  },
  uncurl: {
    habitats: ['ring-hollows'],
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['lugworm'] },
    even: ['season'],
    fight: { behaviours: ['circler', 'feinter'], tempo: 0.58, stamina: 0.6 },
  },
  'held-breath': {
    habitats: ['ring-hollows'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['glow-grub'] },
    even: ['season'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.54, stamina: 0.78 },
  },
};
