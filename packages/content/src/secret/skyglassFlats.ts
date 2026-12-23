import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Skyglass Flats is caught. Server only. Its waters
 * are the three kinds of shadow and the glass where none turned to the bobber.
 * Each shadow has a Common and an Uncommon fish and one rarer, so none is worth
 * more than another by the hour: which to go for is a matter of which is wanted.
 */
export const SKYGLASS_FLATS_SECRETS: Readonly<Record<string, FishSecret>> = {
  saltpin: {
    habitats: ['skyglass', 'dart-shadow'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.45, stamina: 0.15 },
  },
  'saltcrack-bream': {
    habitats: ['skyglass', 'leaf-shadow'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.35, stamina: 0.3 },
  },
  'saltcloth-ray': {
    habitats: ['kite-shadow'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.25, stamina: 0.45 },
  },
  saltcellar: {
    habitats: ['skyglass', 'dart-shadow'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  'cloudback-halibut': {
    habitats: ['leaf-shadow', 'kite-shadow'],
    share: 1,
    prefers: { time: ['day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.4, stamina: 0.5 },
  },
  'quicksilver-wisp': {
    habitats: ['dart-shadow'],
    share: 1,
    prefers: { weather: ['clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.7, stamina: 0.4 },
  },
  'topsy-perch': {
    habitats: ['leaf-shadow'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['peeler-crab', 'eel-strip'] },
    fight: { behaviours: ['leaper', 'diver'], tempo: 0.6, stamina: 0.65 },
  },
  cradlemoon: {
    habitats: ['kite-shadow'],
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'drifter', 'thrasher'], tempo: 0.6, stamina: 0.9 },
  },
};
