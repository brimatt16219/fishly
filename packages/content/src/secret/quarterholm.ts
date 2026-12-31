import type { FishSecret } from '../types.ts';

/**
 * How the fish of Quarterholm are caught. Each season has two of its own that
 * stay in its pond and wish for it: under the lent season they bite less than
 * while it is the season of the world (`borrowed` in `odds.ts`), so one quarter
 * is always the best of the four. The Roach is in all of them.
 *
 * Three live only in the basin, which is open to whoever has been all round
 * (`quarterholm.ts`). Those wish for nothing but bait: the round was enough.
 */
export const QUARTERHOLM_SECRETS: Readonly<Record<string, FishSecret>> = {
  'workaday-roach': {
    habitats: ['blossom-pond', 'midsummer-pool', 'leaffall-tarn', 'ice-hole', 'under-the-ice'],
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.45, stamina: 0.35 },
  },
  'catkin-catfish': {
    habitats: ['blossom-pond'],
    share: 1,
    prefers: { season: ['spring'], bait: ['lugworm', 'glow-grub'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.45, stamina: 0.45 },
  },
  petalskirt: {
    habitats: ['blossom-pond'],
    share: 1,
    prefers: { season: ['spring'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.55, stamina: 0.55 },
  },
  'dogday-bream': {
    habitats: ['midsummer-pool'],
    share: 1,
    prefers: { season: ['summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['sulker'], tempo: 0.4, stamina: 0.55 },
  },
  haymaker: {
    habitats: ['midsummer-pool'],
    share: 1,
    prefers: { season: ['summer'], time: ['dawn', 'day'], bait: ['peeler-crab'] },
    fight: { behaviours: ['thrasher', 'darter'], tempo: 0.65, stamina: 0.65 },
  },
  conkerhead: {
    habitats: ['leaffall-tarn'],
    share: 1,
    prefers: { season: ['autumn'], bait: ['peeler-crab'] },
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.5, stamina: 0.45 },
  },
  stagleaf: {
    habitats: ['leaffall-tarn'],
    share: 1,
    prefers: { season: ['autumn'], bait: ['glow-grub'] },
    fight: { behaviours: ['leaper', 'diver'], tempo: 0.55, stamina: 0.6 },
  },
  'bobble-cod': {
    habitats: ['ice-hole', 'under-the-ice'],
    share: 1,
    prefers: { season: ['winter'], bait: ['lugworm', 'eel-strip'] },
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.45, stamina: 0.45 },
  },
  'solstice-pike': {
    habitats: ['ice-hole', 'under-the-ice'],
    share: 1,
    prefers: { season: ['winter'], time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter', 'sulker'], tempo: 0.65, stamina: 0.7 },
  },
  leapling: {
    habitats: ['odd-day'],
    share: 1,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter'], tempo: 0.48, stamina: 0.3 },
  },
  yesterfin: {
    habitats: ['odd-day', 'spare-hour'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['feinter', 'circler'], tempo: 0.6, stamina: 0.55 },
  },
  yearwheel: {
    habitats: ['odd-day'],
    share: 1,
    prefers: { season: ['winter', 'spring'], bait: ['glow-grub', 'eel-strip'] },
    even: ['season'],
    fight: { behaviours: ['circler', 'thrasher', 'drifter'], tempo: 0.7, stamina: 0.85 },
  },
};

/** What the wait for a bite is multiplied by in the basin: a day that short is in a hurry. */
export const ODD_DAY_WAIT = 0.85;
