import { DECK } from '../../maps/rows.ts';
import { JETTIES, jettyBell, jettyLamp, LEVEL } from './at.ts';
import type { Row } from './shape.ts';

/**
 * The low half of the island. Slipper Street, where shoes come off: the great bath house, a
 * shop and an inn. The Drying Green west of it, where eleven hundred towels are never all
 * dry. And the Sand Beds in the east, where one is buried to the chin and thanks them for it.
 */
const { sand: S, lawn: Y } = LEVEL;
const HOT = Y + 0.28;

/** Where the shop is, and the door of the bath house: people stand by both. */
export const SHOP_AT = { x: 13.4, z: 57 } as const;
export const BATHHOUSE_AT = { x: -17, z: 42 } as const;

const STREET_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.street),
  ['lantern-post', 4.3, DECK, 99.4],
  ['simmer-gate', 2, S, 86.2, 0, 0],
  ['simmer-gate', 2, Y, 44.2, 0, 0],
  ['simmer-bathhouse', BATHHOUSE_AT.x, Y, BATHHOUSE_AT.z],
  ['simmer-shop', SHOP_AT.x, Y, SHOP_AT.z],
  ['simmer-house', -8, Y, 76, 90, 2],
  ['simmer-house', 13.6, Y, 74.6, 0, 0],
  ['simmer-house', 26, Y, 54.6, 0, 1],
  ['simmer-house', 36.8, Y, 47.6, 24, 0],
  ['simmer-house', -36.4, Y, 74.4, 14, 1],
  ['simmer-house', -23.4, Y, 76.4, 30, 0],
  ['simmer-footbath', 26, Y, 69.4],
  ['simmer-lamp', 5, Y, 79, 180, 0],
  ['simmer-lamp', -1, Y, 69, 0, 0],
  ['simmer-lamp', 5, Y, 61.6, 180, 0],
  ['simmer-lamp', -1, Y, 53, 0, 2],
  ['simmer-lamp', -13.8, Y, 62.6, 0, 1],
  ['simmer-lamp', -21.6, Y, 62.8, 0, 1],
  ['simmer-lamp', -33.8, Y, 61.2, 0, 1],
  ['simmer-lamp', 33.4, Y, 64.6, 200, 0],
  ['simmer-lamp', 45.8, Y, 46.2, 60, 0],
];
const STREET: readonly Row[] = [
  jettyBell(JETTIES.street),
  ['simmer-slippers', -12.2, Y, 48.4, -20, 0],
  ['simmer-slippers', 5.8, S, 88.4, 90, 0],
  ['simmer-slippers', 2.4, Y, 48.6, 30, 1],
  ['simmer-tub', -23.4, Y, 47.8, 0, 2],
  ['simmer-tub', -21.4, Y, 52.6, 40, 0],
  ['simmer-tub', -35, Y, 51.4, 200, 0],
  ['simmer-tub', -10.4, Y, 50.4, 0, 1],
  ['simmer-bather', -30.2, HOT, 53.6, 60, 0],
  ['simmer-bather', -28.8, HOT, 56.8, 160, 3],
  ['simmer-bather', -25, HOT, 53.4, -60, 2],
  ['bit-duck', -26.8, HOT, 55.4, 30],
  ['towel-rack', -21.2, Y, 57.4, 80],
  ['bench', 19.6, Y, 61.2, 0],
  ['bench', -3, Y, 57.4, 90],
  ['simmer-deckchair', 32, Y, 75.6, 10, 0],
  ['simmer-deckchair', 34, Y, 75.2, -6, 1],
  ['simmer-deckchair', -37, S, 85.4, 20, 0],
  ['bit-signpost', 5.2, Y, 67.6, 20, 0],
  ['barrel', 17.6, Y, 53.8, 0],
  ['simmer-basket', -9.6, Y, 45.6, 0, 0],
  ['simmer-maple', -6.4, Y, 60, 40, 1],
  ['simmer-maple', 8.4, Y, 47.6, 200, 0],
  ['simmer-maple', 21.4, Y, 77.2, 90, 1],
  ['simmer-bamboo', -28, Y, 43.4, 0, 0],
  ['simmer-bamboo', -31, Y, 46.4, 80, 1],
  ['simmer-bamboo', -36.6, Y, 57, 30, 0],
  ['gull', 8, S, 87.4, 60],
];

const DRYING_LAMPS: readonly Row[] = [
  ['simmer-lamp', -57.8, Y, 54.2, 0, 0],
  ['simmer-lamp', -73.4, Y, 48, 0, 1],
  ['simmer-copper', -49.8, Y, 53.2, 20],
];
const DRYING: readonly Row[] = [
  ['simmer-robes', -57.4, Y, 65.2, 14, 0],
  ['simmer-robes', -56, Y, 68.6, 14, 1],
  ['simmer-robes', -54.6, Y, 72, 14, 2],
  ['simmer-robes', -49.6, Y, 63.8, 14, 1],
  ['simmer-robes', -59.6, Y, 45.8, 24, 0],
  ['simmer-robes', -57.8, Y, 42, 24, 2],
  ['simmer-robes', -72, Y, 40.6, 24, 1],
  ['simmer-robes', -74, Y, 36.6, 24, 0],
  ['simmer-robes', -76.4, Y, 57.4, 34, 1],
  ['simmer-basket', -51.8, Y, 49.4, 0, 0],
  ['simmer-basket', -53, Y, 51.4, 60, 0],
  ['simmer-basket', -61.4, Y, 62.4, 0, 1],
  ['simmer-basket', -69.4, Y, 43.6, 30, 0],
  ['simmer-tub', -47.2, Y, 51.2, 0, 0],
  ['bench', -66, Y, 57.4, 30],
  ['simmer-bamboo', -83.4, Y, 50.4, 0, 0],
  ['simmer-bamboo', -86.4, Y, 46.8, 90, 0],
  ['simmer-bamboo', -88, Y, 43.2, 0, 1],
];

const SANDS_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.landing),
  ['simmer-lamp', 63, Y, 31.4, 0, 0],
  ['simmer-lamp', 75.6, S, 51.6, 0, 1],
  ['simmer-lamp', 71.8, S, 66.8, 0, 1],
  ['simmer-lamp', 87.6, S, 49, 0, 1],
  ['simmer-lamp', 57.2, Y, 21.4, 0, 1],
];
const SANDS: readonly Row[] = [
  jettyBell(JETTIES.landing),
  ['simmer-buried', 64.2, S, 49, 20, 0],
  ['simmer-buried', 68.2, S, 50.6, 20, 1],
  ['simmer-buried', 83.6, S, 40.2, -10, 1],
  ['simmer-buried', 80.4, S, 60.2, 40, 2],
  ['simmer-buried', 82.6, S, 63, 40, 0],
  ['simmer-buried', 65.2, S, 69.4, 60, 1],
  ['simmer-rake', 71.4, S, 53.8, 0],
  ['simmer-rake', 86.4, S, 58, 30],
  ['simmer-egg-steamer', 71.6, S, 41.2, -10],
  ['simmer-deckchair', 86.6, S, 34.4, -60, 0],
  ['simmer-deckchair', 88, S, 55, -70, 1],
  ['simmer-deckchair', 87, S, 57.6, -70, 0],
  ['bench', 60, Y, 41.4, 90],
  ['bit-sack', 73.6, S, 39.6, 0, 0],
  ['towel-rack', 73.8, S, 43.8, 20],
  ['bit-signpost', 86.4, S, 47.6, 60, 0],
  ['simmer-tub', 61, Y, 38, 0, 2],
  ['simmer-slippers', 63.2, S, 53.4, 60, 1],
  ['gull', 91.4, S, 40, 90],
  ['gull', 76.6, S, 77, 20],
];

export const VILLAGE_LAMPS: readonly Row[] = [...STREET_LAMPS, ...DRYING_LAMPS, ...SANDS_LAMPS];
export const VILLAGE: readonly Row[] = [...STREET, ...DRYING, ...SANDS];
