import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Raftmarket is caught. Server only. They live in the
 * shade of the rafts, which is wherever those are tied up (`raftmarket.ts`).
 */
export const RAFTMARKET_SECRETS: Readonly<Record<string, FishSecret>> = {
  fenderfish: {
    habitats: ['raft-shade'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.35, stamina: 0.3 },
  },
  awningfin: {
    habitats: ['raft-shade'],
    share: 1,
    prefers: { weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.45, stamina: 0.35 },
  },
  haggler: {
    habitats: ['raft-shade'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['feinter', 'sulker'], tempo: 0.5, stamina: 0.5 },
  },
  strungalong: {
    habitats: ['raft-shade'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'feinter', 'leaper'], tempo: 0.55, stamina: 0.6 },
  },
};
