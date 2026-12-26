import type { FishSecret } from '../types.ts';

/**
 * How and when each fish of Mistmere Fen is caught. Server only, as for
 * Lanternquay (`secret/lanternquay.ts`).
 *
 * Three waters: the lanes of the drowned village, the candlereeds round it,
 * and the black pool of the Green in its middle, which has no Uncommon fish
 * and so pays best. Each has a Common fish with no preferences. The three
 * with `only: 'bell'` bite while the Spirit Bell rings and at no other time,
 * and wish for nothing but a bait, so that nobody has to wait for the weather
 * as well.
 */
export const MISTMERE_FEN_SECRETS: Readonly<Record<string, FishSecret>> = {
  eavesdropper: {
    habitats: ['drowned-lanes', 'sunken-green'],
    share: 1.2,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.6, stamina: 0.3 },
  },
  'doormat-sole': {
    habitats: ['drowned-lanes'],
    share: 1,
    prefers: { weather: ['rain', 'fog', 'storm'], bait: ['lugworm'] },
    even: ['weather'],
    fight: { behaviours: ['diver', 'sulker'], tempo: 0.4, stamina: 0.35 },
  },
  thatchdrift: {
    habitats: ['candlereeds'],
    share: 1.2,
    prefers: { weather: ['wind', 'storm'], bait: ['shore-shrimp'] },
    even: ['weather'],
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.35, stamina: 0.3 },
  },
  'latchkey-tadpole': {
    habitats: ['drowned-lanes', 'candlereeds'],
    share: 1,
    prefers: { time: ['day'], bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.45, stamina: 0.3 },
  },
  potlid: {
    habitats: ['candlereeds', 'sunken-green'],
    share: 1,
    prefers: { bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'diver'], tempo: 0.4, stamina: 0.4 },
  },
  'rafter-catfish': {
    habitats: ['drowned-lanes'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.5, stamina: 0.45 },
  },
  chimneyclaw: {
    habitats: ['candlereeds'],
    share: 1,
    prefers: { weather: ['rain'], season: ['spring'], bait: ['peeler-crab'] },
    fight: { behaviours: ['sulker', 'darter'], tempo: 0.45, stamina: 0.5 },
  },
  sillwatcher: {
    habitats: ['candlereeds'],
    share: 1,
    prefers: { time: ['dawn', 'day'], weather: ['clear', 'wind'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter', 'drifter'], tempo: 0.6, stamina: 0.45 },
  },
  knockernose: {
    habitats: ['drowned-lanes', 'candlereeds'],
    share: 1,
    prefers: { time: ['night'], season: ['autumn'], bait: ['lugworm'] },
    fight: { behaviours: ['diver', 'darter'], tempo: 0.55, stamina: 0.45 },
  },
  lingerling: {
    habitats: ['drowned-lanes'],
    share: 5,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['drifter', 'sulker'], tempo: 0.4, stamina: 0.4 },
    only: 'bell',
  },
  hushabye: {
    habitats: ['drowned-lanes', 'sunken-green'],
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['eel-strip', 'peeler-crab'] },
    fight: { behaviours: ['sulker', 'thrasher'], tempo: 0.5, stamina: 0.6 },
  },
  'bellpull-gourami': {
    habitats: ['candlereeds', 'sunken-green'],
    share: 1,
    prefers: { time: ['dawn', 'day'], season: ['summer'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['circler', 'drifter'], tempo: 0.6, stamina: 0.55 },
  },
  staybehind: {
    habitats: ['candlereeds'],
    share: 4,
    prefers: { bait: ['glow-grub'] },
    fight: { behaviours: ['feinter', 'darter'], tempo: 0.55, stamina: 0.55 },
    only: 'bell',
  },
  'pilgrim-snail': {
    habitats: ['drowned-lanes', 'candlereeds', 'sunken-green'],
    share: 1,
    prefers: { weather: ['rain', 'fog'], bait: ['glow-grub'] },
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.85 },
  },
  'wedding-guest': {
    habitats: ['sunken-green'],
    share: 4,
    prefers: { bait: ['eel-strip'] },
    fight: { behaviours: ['leaper', 'circler', 'drifter'], tempo: 0.7, stamina: 0.7 },
    only: 'bell',
  },
  oarfather: {
    habitats: ['drowned-lanes', 'sunken-green'],
    share: 1,
    prefers: { weather: ['fog'], season: ['winter'], bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver', 'circler', 'darter'], tempo: 0.7, stamina: 0.85 },
  },
  bourdon: {
    habitats: ['sunken-green'],
    share: 1,
    prefers: { time: ['night'], weather: ['wind', 'storm'], bait: ['eel-strip'] },
    fight: {
      behaviours: ['circler', 'sulker', 'thrasher'],
      tempo: 0.65,
      stamina: 1,
      own: 'tolling',
    },
  },
  'somebody-home': {
    habitats: ['drowned-lanes'],
    share: 1,
    prefers: { time: ['dusk', 'night'], season: ['autumn', 'winter'], bait: ['glow-grub'] },
    fight: { behaviours: ['drifter', 'circler', 'feinter'], tempo: 0.6, stamina: 0.75 },
  },
};
