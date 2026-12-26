import type { FishSecret } from '../types.ts';

/**
 * How the fish of the Upturned Glass are caught. The sand runs somewhere at every hour, so
 * what swims in it minds the hour only a little, and no weather reaches it.
 */
const SAND = ['running-sand'] as const;
const BLUE = ['neck-pool', 'last-minute'] as const;

export const UPTURNED_GLASS_SECRETS: Readonly<Record<string, FishSecret>> = {
  grainling: {
    habitats: SAND,
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.38, stamina: 0.3 },
  },
  'dune-sole': {
    habitats: SAND,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker'], tempo: 0.32, stamina: 0.35 },
  },
  siftfin: {
    habitats: SAND,
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.45, stamina: 0.45 },
  },
  'sweeping-hand': {
    habitats: SAND,
    share: 1,
    prefers: { season: ['spring', 'summer'], bait: ['eel-strip'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.65, stamina: 0.5 },
  },
  'old-sinker': {
    habitats: SAND,
    share: 1,
    prefers: { weather: ['wind', 'clear'], bait: ['glow-grub'] },
    fight: { behaviours: ['diver', 'circler'], tempo: 0.55, stamina: 0.75 },
  },
  'narrow-blue': {
    habitats: BLUE,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.36, stamina: 0.3 },
  },
  'hour-tetra': {
    habitats: BLUE,
    share: 1,
    prefers: { season: ['spring', 'autumn'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['feinter'], tempo: 0.45, stamina: 0.4 },
  },
  bottleneck: {
    habitats: BLUE,
    share: 1,
    prefers: { weather: ['clear', 'fog'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.55, stamina: 0.6 },
  },
  'grandfather-grain': {
    habitats: ['last-minute'],
    share: 1,
    prefers: { season: ['autumn', 'winter'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.55, stamina: 0.9 },
  },
};

/** Only on the wild nights of Windfall Orchard, whatever has fallen: the hour is asked of the water already. */
const WILD = ['wild-stream'] as const;

export const WILD_STREAM_SECRETS: Readonly<Record<string, FishSecret>> = {
  hatsnatcher: {
    habitats: WILD,
    share: 2,
    prefers: { weather: ['wind', 'clear'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'feinter'], tempo: 0.55, stamina: 0.45 },
  },
  biteback: {
    habitats: WILD,
    share: 2,
    prefers: { weather: ['fog', 'clear'], bait: ['peeler-crab'] },
    fight: { behaviours: ['darter', 'circler'], tempo: 0.7, stamina: 0.55 },
  },
  'the-overripe': {
    habitats: WILD,
    share: 2,
    prefers: { season: ['summer', 'autumn'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.65, stamina: 0.75 },
  },
};
