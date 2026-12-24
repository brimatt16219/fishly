import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Swelter is caught. Server only, as for Lanternquay
 * (`secret/lanternquay.ts`). The river is two waters by the hour: while the rain
 * falls and until most of it has run off it is the risen one (`isles.ts`, `turns`),
 * where what comes down the gutters is caught with what is always there. The rain
 * of the clock is a borrowed one: a fish that wishes for rain does so a little less
 * under it than when it rains over the whole sea.
 */
export const SWELTER_SECRETS: Readonly<Record<string, FishSecret>> = {
  litterleaf: {
    habitats: ['steeped-river', 'risen-river'],
    share: 1.2,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.35 },
  },
  lampspitter: {
    habitats: ['steeped-river'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.6, stamina: 0.45 },
  },
  rootwhisker: {
    habitats: ['steeped-river', 'risen-river', 'pad-shade'],
    share: 1,
    prefers: { time: ['night', 'dawn'], weather: ['rain', 'fog'], bait: ['eel-strip'] },
    fight: { behaviours: ['sulker', 'circler', 'diver'], tempo: 0.42, stamina: 0.72 },
  },
  gutterling: {
    habitats: ['risen-river'],
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'diver'], tempo: 0.54, stamina: 0.36 },
  },
  'downspout-eel': {
    habitats: ['risen-river'],
    share: 1.2,
    prefers: { weather: ['rain', 'storm'], bait: ['lugworm'] },
    fight: { behaviours: ['feinter', 'diver'], tempo: 0.62, stamina: 0.6 },
  },
  'brolly-ray': {
    habitats: ['risen-river'],
    share: 1,
    prefers: { weather: ['rain', 'storm'], time: ['dawn', 'dusk'], bait: ['peeler-crab'] },
    fight: { behaviours: ['circler', 'leaper', 'drifter'], tempo: 0.6, stamina: 0.76 },
  },
  padling: {
    habitats: ['pad-shade'],
    share: 1.2,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.55, stamina: 0.3 },
  },
  'drip-tip-angel': {
    habitats: ['pad-shade'],
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.5 },
  },
};
