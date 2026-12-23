import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of the cloud under Kitehook Bluff is caught. Server
 * only. Every height has a Common one that is always about, and something it
 * is worth holding the string for.
 */
export const KITEHOOK_BLUFF_SECRETS: Readonly<Record<string, FishSecret>> = {
  'puffball-sprat': {
    habitats: ['low-cloud'],
    share: 1,
    prefers: { bait: ['paper-moth'] },
    fight: { behaviours: ['drifter'], tempo: 0.4, stamina: 0.2 },
  },
  'linen-ray': {
    habitats: ['low-cloud', 'open-air'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.45, stamina: 0.45 },
  },
  'mizzle-angler': {
    habitats: ['low-cloud'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['eel-strip', 'glow-grub'] },
    fight: { behaviours: ['sulker', 'feinter'], tempo: 0.5, stamina: 0.6 },
  },
  'swallowtail-dace': {
    habitats: ['open-air'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.55, stamina: 0.25 },
  },
  'bunting-eel': {
    habitats: ['open-air', 'high-air'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'darter'], tempo: 0.6, stamina: 0.5 },
  },
  'thistledown-jelly': {
    habitats: ['open-air'],
    share: 1,
    prefers: { weather: ['wind', 'clear'], time: ['dawn', 'dusk'], bait: ['fern-moth'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.5, stamina: 0.65 },
  },
  larkfin: {
    habitats: ['high-air'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'darter'], tempo: 0.5, stamina: 0.25 },
  },
  'marestail-seahorse': {
    habitats: ['high-air'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['dusk-moth', 'glow-grub'] },
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.62, stamina: 0.65 },
  },
  'cumulus-calf': {
    habitats: ['high-air'],
    share: 1,
    prefers: { time: ['day'], weather: ['clear', 'wind'], bait: ['eel-strip'] },
    fight: { behaviours: ['thrasher', 'diver', 'drifter'], tempo: 0.62, stamina: 0.9 },
  },
};
