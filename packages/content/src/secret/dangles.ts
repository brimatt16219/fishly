import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the Dangles is caught. Server only, as for Lanternquay
 * (`secret/lanternquay.ts`). What falls from a higher isle is mixed in by the room, so
 * a fish names only the ponds it lives in, `met-waters` for where two of them meet, and
 * `long-fall` for what comes down through all three isles that rise.
 */
const PONDS = ['first-pond', 'wet-pond', 'askew-pond', 'sunny-pond'] as const;

export const DANGLES_SECRETS: Readonly<Record<string, FishSecret>> = {
  plumpdrop: {
    habitats: ['dripping-sea', ...PONDS, 'met-waters', 'long-fall'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  'eaves-dace': {
    habitats: ['dripping-sea', 'wet-pond', 'first-pond'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.36, stamina: 0.26 },
  },
  'windsock-eel': {
    habitats: ['dripping-sea', 'wet-pond', 'askew-pond'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.54, stamina: 0.46 },
  },
  parasole: {
    habitats: ['sunny-pond', 'first-pond', 'met-waters', 'long-fall'],
    share: 1,
    prefers: { weather: ['clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.54, stamina: 0.44 },
  },
  gadabout: {
    habitats: ['dripping-sea', ...PONDS, 'loose-cloud'],
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'circler'], tempo: 0.64, stamina: 0.68 },
  },
  betwixt: {
    habitats: ['met-waters', 'long-fall'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.66, stamina: 0.68 },
  },
  fogling: {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['drifter'], tempo: 0.34, stamina: 0.26 },
  },
  'long-overcast': {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'sulker'], tempo: 0.5, stamina: 0.88 },
  },
  'glassfall-bream': {
    habitats: ['first-pond'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.52, stamina: 0.46 },
  },
  guttersnipe: {
    habitats: ['wet-pond', 'dripping-sea'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.56, stamina: 0.44 },
  },
  'anchor-snail': {
    habitats: ['wet-pond', 'dripping-sea'],
    share: 0.8,
    prefers: { weather: ['fog', 'storm'], bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'circler'], tempo: 0.5, stamina: 0.76 },
  },
  slantwise: {
    habitats: ['askew-pond'],
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.56, stamina: 0.46 },
  },
  'wrong-way-up': {
    habitats: ['askew-pond', 'wet-pond'],
    share: 1,
    prefers: { weather: ['wind', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'circler', 'diver'], tempo: 0.58, stamina: 0.84 },
  },
  'deckchair-ray': {
    habitats: ['sunny-pond'],
    share: 1,
    prefers: { weather: ['clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'sulker'], tempo: 0.54, stamina: 0.7 },
  },
  'both-ways': {
    habitats: ['met-waters', 'long-fall'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'darter'], tempo: 0.58, stamina: 0.46 },
  },
  'old-downpour': {
    habitats: ['first-pond', 'sunny-pond', 'met-waters', 'long-fall'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['lugworm'] },
    fight: { behaviours: ['thrasher', 'diver', 'circler'], tempo: 0.58, stamina: 0.86 },
  },
  'three-falls': {
    habitats: ['long-fall'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'thrasher', 'darter'], tempo: 0.68, stamina: 0.96 },
  },
  titbit: {
    habitats: ['long-fall', 'loose-cloud'],
    share: 1,
    prefers: { weather: ['clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'feinter', 'leaper'], tempo: 0.8, stamina: 1, own: 'going-up' },
  },
  'mares-tail': {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.54, stamina: 0.44 },
  },
  anvilhead: {
    habitats: ['loose-cloud'],
    share: 1,
    prefers: { weather: ['storm', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['thrasher', 'sulker', 'circler'], tempo: 0.56, stamina: 0.88 },
  },
  // The sea of clouds, from a punt.
  woolgatherer: {
    habitats: ['cloud-sea'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter'], tempo: 0.32, stamina: 0.28 },
  },
  'fair-weather-friend': {
    habitats: ['cloud-sea'],
    share: 1,
    prefers: { weather: ['clear'], time: ['day', 'dawn'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.5, stamina: 0.42 },
  },
  'silver-lining': {
    habitats: ['cloud-sea'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], time: ['dusk', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.56, stamina: 0.7 },
  },
  'cloud-nine': {
    habitats: ['cloud-sea'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], time: ['dusk', 'night'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'leaper', 'circler'], tempo: 0.56, stamina: 0.86 },
  },
};
