import { CANDLE_LAMPS, type CandleLampId } from '../candlemouth.ts';
import type { FishSecret } from '../types.ts';

/**
 * How the fish of Candlemouth are caught. Each hall is four waters, one for every lamp
 * (`<hall>-<lamp>`, and the hall alone by tallow), and here is which fish comes to which.
 * The page is never told of it. By every lamp a hall has one Common, one Uncommon, one Rare
 * and one Epic fish, so that no lamp is better than another: it only calls others. The one
 * exception is the Long Taper, for whoever tries the last two halls by every light.
 *
 * No weather comes in, and the hours count a little, as people come in with them.
 * The Uncommon fish keep other hours than the rarer ones of their waters: with one fish of each
 * rarity to a water, it would not stay as likely over the day (`likings.test.ts`).
 */
const HALLS = ['drip', 'stubs', 'runs', 'burn'] as const;
type Hall = (typeof HALLS)[number];

const water = (hall: Hall, lamp: CandleLampId): string =>
  lamp === 'tallow' ? hall : `${hall}-${lamp}`;

/** The waters where this holds of the hall and the lamp, both by their places in the lists. */
const where = (holds: (hall: number, lamp: number) => boolean): string[] =>
  HALLS.flatMap((hall, h) =>
    CANDLE_LAMPS.flatMap((lamp, l) => (holds(h, l) ? [water(hall, lamp)] : [])),
  );

/** One lamp for each hall, and never the same in the next. */
const turning = (first: number) => where((h, l) => (l + h) % 4 === first);
const COMB = ['comb'];

export const CANDLEMOUTH_SECRETS: Readonly<Record<string, FishSecret>> = {
  tallowtail: {
    habitats: where((_, l) => l === 0),
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter'], tempo: 0.38, stamina: 0.32 },
  },
  'cold-drip': {
    habitats: where((_, l) => l === 1),
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['diver'], tempo: 0.4, stamina: 0.28 },
  },
  verdigrill: {
    habitats: where((_, l) => l === 2),
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['sulker', 'drifter'], tempo: 0.4, stamina: 0.36 },
  },
  'sealing-sprat': {
    habitats: where((_, l) => l === 3),
    share: 1,
    prefers: { bait: ['shore-shrimp'] },
    fight: { behaviours: ['darter'], tempo: 0.4, stamina: 0.26 },
  },
  'dipped-loach': {
    habitats: turning(0),
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['lugworm'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'drifter'], tempo: 0.46, stamina: 0.42 },
  },
  // In the last hall it comes by moss, and Brother Gutter says so.
  'trimwick-goby': {
    habitats: turning(1),
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'sulker'], tempo: 0.5, stamina: 0.4 },
  },
  'guttering-dab': {
    habitats: turning(2),
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'feinter'], tempo: 0.48, stamina: 0.42 },
  },
  'nightlight-gurnard': {
    habitats: turning(3),
    share: 1,
    prefers: { time: ['day', 'night'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'diver'], tempo: 0.5, stamina: 0.44 },
  },
  'spill-candlefish': {
    habitats: where((h, l) => (l + 2 * h + (h > 1 ? 1 : 0)) % 4 === 0),
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.6, stamina: 0.52 },
  },
  'chandelier-crab': {
    habitats: where((h, l) => (l + 2 * h + (h > 1 ? 1 : 0)) % 4 === 1),
    share: 1,
    prefers: { time: ['dusk', 'night'], bait: ['peeler-crab'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'circler'], tempo: 0.5, stamina: 0.62 },
  },
  'snuffer-ray': {
    habitats: where((h, l) => (l + 2 * h + (h > 1 ? 1 : 0)) % 4 > 1),
    share: 1,
    prefers: { time: ['night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'circler'], tempo: 0.54, stamina: 0.6 },
  },
  'both-ends': {
    habitats: where((h, l) => l % 2 === (h < 2 ? 0 : 1)),
    share: 1,
    prefers: { time: ['dawn', 'dusk'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'feinter', 'circler'], tempo: 0.62, stamina: 0.72 },
  },
  'thrice-poured': {
    habitats: where((h, l) => l % 2 === (h < 2 ? 1 : 0)),
    share: 1,
    prefers: { time: ['day', 'night'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'diver', 'circler'], tempo: 0.55, stamina: 0.8 },
  },
  'the-long-taper': {
    habitats: ['runs-brine', 'burn-madder'],
    share: 1,
    prefers: { time: ['night', 'dawn'], bait: ['eel-strip'] },
    even: ['time'],
    fight: { behaviours: ['diver', 'circler', 'feinter'], tempo: 0.62, stamina: 0.94 },
  },
  cellmate: {
    habitats: COMB,
    share: 1,
    prefers: { bait: ['lugworm'] },
    fight: { behaviours: ['drifter', 'darter'], tempo: 0.42, stamina: 0.34 },
  },
  'royal-jelly': {
    habitats: COMB,
    share: 1,
    prefers: { time: ['dawn', 'day'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['drifter', 'diver'], tempo: 0.44, stamina: 0.42 },
  },
  humbuck: {
    habitats: COMB,
    share: 1,
    prefers: { time: ['day', 'dusk'], bait: ['shore-shrimp'] },
    even: ['time'],
    fight: { behaviours: ['darter', 'circler'], tempo: 0.6, stamina: 0.56 },
  },
  'the-unfinished': {
    habitats: COMB,
    share: 1,
    prefers: { time: ['night'], bait: ['glow-grub'] },
    even: ['time'],
    fight: { behaviours: ['sulker', 'feinter', 'circler'], tempo: 0.6, stamina: 0.92 },
  },
};
