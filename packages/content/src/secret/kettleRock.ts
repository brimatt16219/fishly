import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Kettle Rock is caught. Server only. Two live in
 * the kettle while it is quiet and two in the boil, which is a water of its
 * own for as long as it lasts (`isles.ts`). None has an hour: the kettle is
 * the clock.
 */
export const KETTLE_ROCK_SECRETS: Readonly<Record<string, FishSecret>> = {
  'furred-dace': {
    habitats: ['kettle'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.35, stamina: 0.25 },
  },
  'cosy-pout': {
    habitats: ['kettle'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab', 'lugworm'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.35, stamina: 0.35 },
  },
  whistlespout: {
    habitats: ['rolling-boil'],
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'diver'], tempo: 0.45, stamina: 0.25 },
  },
  copperbottom: {
    habitats: ['rolling-boil'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['eel-strip', 'peeler-crab'] },
    even: ['weather'],
    fight: { behaviours: ['thrasher', 'sulker'], tempo: 0.55, stamina: 0.65 },
  },
};
