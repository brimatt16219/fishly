import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Emberjaw Caldera is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`).
 *
 * The Warm Shore is sea, takes any rod and has nothing rarer than Epic. The
 * Slowfire and the Throat are lava. The Throat has one Uncommon fish and the
 * Mythic, and so pays best. Each has a Common fish with no preferences that
 * the lightest rod can hook.
 */
export const EMBERJAW_CALDERA_SECRETS: Readonly<Record<string, FishSecret>> = {
  bathplug: {
    habitats: ['warm-shore'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.45, stamina: 0.35 },
  },
  footwarmer: {
    habitats: ['warm-shore'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  coalbiter: {
    habitats: ['slowfire'],
    share: 1.2,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.5, stamina: 0.4 },
  },
  toastfork: {
    habitats: ['slowfire', 'throat'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.55, stamina: 0.3 },
  },
  hiccup: {
    habitats: ['throat', 'slowfire'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.65, stamina: 0.3 },
  },
  'toothbrush-goby': {
    habitats: ['warm-shore'],
    share: 1,
    // Twice a day, as one should.
    prefers: { time: ['dawn', 'dusk'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.65, stamina: 0.4 },
  },
  kippertie: {
    habitats: ['warm-shore'],
    share: 1,
    prefers: { time: ['day'], season: ['summer'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.5, stamina: 0.45 },
  },
  'farrier-eel': {
    habitats: ['slowfire'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.5, stamina: 0.5 },
  },
  firedog: {
    habitats: ['slowfire'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['autumn'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.55, stamina: 0.5 },
  },
  wheezebox: {
    habitats: ['throat'],
    share: 1,
    prefers: { weather: ['fog', 'rain'], season: ['winter'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.6, stamina: 0.5 },
  },
  'bolster-bass': {
    habitats: ['warm-shore'],
    share: 1,
    prefers: { time: ['night'], bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.6 },
  },
  ladlejaw: {
    habitats: ['slowfire', 'throat'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['eel-strip'] },
    fight: { behaviours: ['diver', 'thrasher'], tempo: 0.55, stamina: 0.65 },
  },
  zizz: {
    habitats: ['throat'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.6, stamina: 0.6 },
  },
  reveille: {
    habitats: ['warm-shore', 'slowfire'],
    share: 1,
    prefers: { time: ['dawn'], season: ['spring'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['leaper', 'darter', 'circler'], tempo: 0.7, stamina: 0.7 },
  },
  'lost-wisdom': {
    habitats: ['slowfire', 'throat'],
    share: 1,
    prefers: { weather: ['wind', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver', 'thrasher'], tempo: 0.5, stamina: 0.9 },
  },
  'the-hundredth': {
    habitats: ['slowfire', 'throat'],
    share: 1,
    prefers: { time: ['night'], season: ['spring'], bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'circler', 'drifter'], tempo: 0.7, stamina: 0.9 },
  },
  threadbare: {
    habitats: ['throat'],
    share: 1,
    prefers: { time: ['night'], weather: ['clear', 'fog'], bait: ['eel-strip'] },
    fight: {
      behaviours: ['circler', 'diver', 'sulker'],
      tempo: 0.65,
      stamina: 1,
      own: 'loose-thread',
    },
  },
  blackdamp: {
    habitats: ['warm-shore', 'slowfire'],
    share: 1,
    // It goes to any light, and puts it out.
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'feinter', 'diver'], tempo: 0.66, stamina: 0.95 },
  },
};
