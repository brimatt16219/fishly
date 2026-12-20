import type { FishSecret } from '../types.ts';

/**
 * How and when each Lanternquay fish is caught. Server only: the book reveals
 * this to a player as they master each fish, so it must not be in anything a
 * browser downloads.
 *
 * Every water has at least one Common fish with no preference, so a cast
 * always has something to catch.
 */
export const LANTERNQUAY_SECRETS: Readonly<Record<string, FishSecret>> = {
  'pier-darter': {
    habitats: ['harbour'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['darter'], tempo: 0.35, stamina: 0.2 },
  },
  'dock-sprat': {
    habitats: ['harbour'],
    share: 1.2,
    prefers: {},
    fight: { behaviours: ['drifter'], tempo: 0.3, stamina: 0.1 },
  },
  'tide-gudgeon': {
    habitats: ['shallows'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['sulker'], tempo: 0.2, stamina: 0.2 },
  },
  'pebble-perch': {
    habitats: ['rocks', 'shallows'],
    share: 1,
    prefers: {},
    fight: { behaviours: ['diver'], tempo: 0.3, stamina: 0.25 },
  },
  'lantern-bream': {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['dusk', 'night'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  'reed-lancer': {
    habitats: ['shallows'],
    share: 1,
    prefers: { time: ['dawn', 'day'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.5, stamina: 0.35 },
  },
  'kelp-wrasse': {
    habitats: ['rocks'],
    share: 1,
    prefers: { time: ['day'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  'rain-mullet': {
    habitats: ['shallows', 'harbour'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'] },
    fight: { behaviours: ['diver'], tempo: 0.45, stamina: 0.4 },
  },
  'moonscale-gar': {
    habitats: ['harbour', 'rocks'],
    share: 1,
    prefers: { time: ['night'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.6, stamina: 0.5 },
  },
  'brass-gurnard': {
    habitats: ['rocks', 'shallows'],
    share: 1,
    prefers: { time: ['dawn', 'dusk'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.5, stamina: 0.6 },
  },
  wickfish: {
    habitats: ['harbour'],
    share: 1,
    prefers: { time: ['dusk', 'night'] },
    fight: { behaviours: ['darter', 'sulker', 'drifter'], tempo: 0.7, stamina: 0.6 },
  },
  tidewarden: {
    habitats: ['rocks'],
    share: 1,
    prefers: { time: ['dawn', 'night'] },
    fight: { behaviours: ['diver', 'sulker', 'darter'], tempo: 0.75, stamina: 0.85 },
  },
};
