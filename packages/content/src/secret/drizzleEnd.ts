import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Drizzle End is caught. Server only. All but one
 * wish for rain, which is always over this water (`sky` in `places/drizzleEnd.ts`):
 * lent rain counts for less than the real one (`borrowed` in `odds.ts`).
 */
export const DRIZZLE_END_SECRETS: Readonly<Record<string, FishSecret>> = {
  dripling: {
    habitats: ['drizzle-water'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['darter'], tempo: 0.3, stamina: 0.15 },
  },
  wellyfish: {
    habitats: ['drizzle-water'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker'], tempo: 0.3, stamina: 0.3 },
  },
  brollyfish: {
    habitats: ['drizzle-water'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.4, stamina: 0.35 },
  },
  croakwader: {
    habitats: ['drizzle-water'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], time: ['dusk', 'night'], bait: ['glow-grub', 'lugworm'] },
    fight: { behaviours: ['leaper', 'sulker'], tempo: 0.45, stamina: 0.5 },
  },
  cloudbelly: {
    habitats: ['drizzle-water'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['glow-grub'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.55, stamina: 0.6 },
  },
};
