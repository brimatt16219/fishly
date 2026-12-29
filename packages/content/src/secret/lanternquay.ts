import type { FishSecret } from '../types.ts';

/**
 * How and when each Lanternquay fish is caught. Server only: the book reveals
 * this to a player as they master each fish, so it must not be in anything a
 * browser downloads.
 *
 * Every water has at least one Common fish with no preference for an hour or
 * weather, so a cast always has something to catch. Each fish likes a bait or
 * two, and each bait meant for fish is liked by three or more. Four have a
 * season, one for each.
 */
export const LANTERNQUAY_SECRETS: Readonly<Record<string, FishSecret>> = {
  'pier-darter': {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['darter'], tempo: 0.35, stamina: 0.2 },
  },
  'dock-sprat': {
    habitats: ['harbour'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.3, stamina: 0.1 },
  },
  'tide-gudgeon': {
    habitats: ['shallows'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker'], tempo: 0.2, stamina: 0.2 },
  },
  'pebble-perch': {
    habitats: ['rocks', 'shallows'],
    share: 1,
    prefers: { bait: ['shore-shrimp', 'peeler-crab'] },
    // Any weaker, and a steady rod lands it before its first dive, with nobody steering.
    fight: { behaviours: ['diver'], tempo: 0.3, stamina: 0.34 },
  },
  'bollard-crab': {
    habitats: ['rocks', 'harbour'],
    share: 0.8,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.25, stamina: 0.2 },
  },
  'lantern-bream': {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  'reed-lancer': {
    habitats: ['shallows'],
    share: 1,
    prefers: { time: ['dawn', 'day'], season: ['spring'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.5, stamina: 0.35 },
  },
  'kelp-wrasse': {
    habitats: ['rocks'],
    share: 1,
    prefers: { time: ['day'], season: ['summer'], bait: ['peeler-crab'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  'rain-mullet': {
    habitats: ['shallows', 'harbour'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.4 },
  },
  'lampshade-jelly': {
    habitats: ['harbour', 'rocks'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.4 },
  },
  'moonscale-gar': {
    habitats: ['harbour', 'rocks'],
    share: 1,
    prefers: { time: ['night'], season: ['winter'], bait: ['glow-grub', 'eel-strip'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.55, stamina: 0.5 },
  },
  'brass-gurnard': {
    habitats: ['rocks', 'shallows'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'], season: ['autumn'], bait: ['peeler-crab', 'eel-strip'] },
    fight: { behaviours: ['thrasher', 'diver'], tempo: 0.5, stamina: 0.6 },
  },
  'bellback-turtle': {
    habitats: ['shallows'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab', 'shore-shrimp'] },
    fight: { behaviours: ['circler', 'diver'], tempo: 0.45, stamina: 0.6 },
  },
  wickfish: {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'darter', 'drifter'], tempo: 0.6, stamina: 0.6 },
  },
  'vesper-nautilus': {
    habitats: ['rocks'],
    share: 1,
    prefers: { time: ['dusk'], bait: ['glow-grub', 'eel-strip'] },
    fight: { behaviours: ['feinter', 'drifter'], tempo: 0.55, stamina: 0.65 },
  },
  tidewarden: {
    habitats: ['rocks'],
    share: 1,
    prefers: { time: ['dawn', 'night'], bait: ['eel-strip'] },
    fight: { behaviours: ['circler', 'diver', 'sulker'], tempo: 0.72, stamina: 0.85 },
  },
  harbourlight: {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['night'], weather: ['fog'], bait: ['eel-strip'] },
    fight: {
      behaviours: ['leaper', 'diver', 'sulker'],
      tempo: 0.6,
      stamina: 0.95,
      own: 'lamp-round',
    },
  },
  // One in 10,000 casts of the harbour by night, with any rod.
  'last-ferry-home': {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'circler', 'sulker'], tempo: 0.55, stamina: 0.9 },
  },
};
