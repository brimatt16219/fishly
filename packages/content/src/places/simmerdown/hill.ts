import { JETTIES, jettyBell, jettyLamp, KETTLE, LEVEL, SPOTS } from './at.ts';
import type { Row } from './shape.ts';

/**
 * The mountain: the Maple Walk on its first shelf, with a bath that anybody may walk into,
 * a bath under the summit, and the kettle on top, on its bed of embers. A smith who has
 * retired lives beside it, and a cold tub waits at the back for whoever thinks they are warm.
 */
const { sand: S, lawn: L, garden: G, upper: U, top: T } = LEVEL;
const { x: KX, z: KZ } = SPOTS.kettle;

/** What stood round the old rock's middle stands so far from here now (`SMITH_AT`). */
const smith = (rows: readonly Row[]): Row[] =>
  rows.map(([model, x, , z, ...rest]): Row => [model, x + 28, G, z - 15.4, ...rest]);

export const HILL_CLIFFS: readonly Row[] = [['isle-kettle-body', KX, KETTLE.foot, KZ]];

export const HILL_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.kettle),
  ...smith([['smith-hut', -9, 0, 0.4, 45]]),
  ['simmer-gate', 2, G, 34, 0, 0],
  ['simmer-lamp', -1.2, G, 28.4, 0, 0],
  ['simmer-lamp', 6.6, G, 15.6, 180, 0],
  ['simmer-lamp', 1.6, G, 2, 0, 2],
  ['simmer-lamp', 12.4, G, -11.4, 180, 1],
  ['simmer-lamp', -17, G, 22.4, 0, 1],
  ['simmer-lamp', -32, G, 21.4, 0, 0],
  ['simmer-lamp', 19.6, G, 6.4, 0, 1],
  ['simmer-lamp', 34.4, G, 7.8, 0, 0],
  ['simmer-lamp', 44.4, G, 5, 0, 1],
  ['simmer-lamp', 25.4, G, -30, 0, 0],
  ['simmer-lamp', 44.6, G, -27.4, 0, 1],
  ['simmer-lamp', -45, G, 19, 0, 0],
  ['simmer-lamp', 26.4, U, -48.4, 0, 0],
  ['simmer-lamp', 26, U, -65, 0, 1],
  ['simmer-lamp', 1.4, U, -69.6, 0, 1],
  ['simmer-lamp', -23.6, U, -61.6, 0, 0],
  ['simmer-lamp', -28.4, U, -34, 0, 1],
  ['simmer-lamp', 12.8, T, -52.4, 0, 0],
  ['simmer-lamp', -4.4, T, -49.6, 0, 1],
  ['simmer-lamp', -8, T, -26.6, 0, 1],
  ['simmer-lamp', -3, G, -86, 0, 0],
  ['simmer-lamp', -22, G, -81, 0, 1],
  ['simmer-lamp', -3.4, S, -101, 0, 1],
];

export const HILL: readonly Row[] = [
  jettyBell(JETTIES.kettle),
  // The spout turns down over the river, which begins under it. The page hangs the handle (`Kettle.ts`).
  ['kettle-spout', KX - 6.06, T - 3.2, KZ + 8.2, -36.5],
  ['kettle-lid', -13.6, T, -43.4, 60],
  ...smith([
    ['cold-forge', -11.4, 0, 2.9, 45],
    ['anvil-table', -8.6, 0, 5.2, 20],
    ['tea-crate', -10.4, 0, 5.4, -30],
    ['barrel', -7, 0, -2.2],
    ['log-pile', -11.4, 0, -2.8, 60],
    ['geranium-pot', -6.3, 0, 0.4, 0, 0],
    ['geranium-pot', -5.6, 0, 6.2, 0, 1],
    ['geranium-pot', -12.4, 0, 6, 0, 2],
    ['geranium-pot', -7.2, 0, 7.2, 0, 0],
  ]),
  ['black-stones', 21, T, -52, 0, 0],
  ['black-stones', -17.4, T, -31, 120, 1],
  ['black-stones', 11.4, T, -45.6, 40, 0],
  // The bath that anybody may walk into, and the one with plums over it.
  ['simmer-bather', 23.4, G + 0.28, 13, 100, 1],
  ['simmer-bather', 28.6, G + 0.28, 10, -40, 2],
  ['bit-duck', 25.4, G + 0.28, 9.6, 80],
  ['simmer-deckchair', 33.6, G, 13.4, -70, 0],
  ['simmer-deckchair', 33.8, G, 15.6, -80, 1],
  ['simmer-tub', 19, G, 14.6, 0, 0],
  ['simmer-tub', 17.6, G, 8.4, 0, 2],
  ['towel-rack', 22.6, G, 18.4, 0],
  ['simmer-bather', -26, G + 0.28, 19.4, 40, 0],
  ['simmer-bather', -22, G + 0.28, 16.2, -70, 3],
  ['simmer-tub', -17.4, G, 16, 40, 0],
  ['simmer-maple', -29.6, G, 12, 0, 1],
  ['simmer-maple', -20.4, G, 11.4, 90, 3],
  ['simmer-maple', -32.4, G, 16.6, 200, 0],
  ['simmer-maple', 9, G, 20.4, 0, 0],
  ['simmer-maple', -3.6, G, 14.4, 70, 1],
  ['simmer-maple', 12, G, 29, 140, 3],
  ['simmer-maple', -10, G, 31.4, 20, 2],
  ['simmer-maple', 38.4, G, 17, 0, 1],
  ['leaf-heap', 6.4, G, 24, 0, 0],
  ['leaf-heap', -14.6, G, 29.4, 60, 1],
  ['bench', -8, G, 23.4, 180],
  ['bench', 45.4, G, 12.4, -90],
  ['bench', 0.6, G, -10.6, 90],
  ['simmer-bather', 41.8, G + 0.28, -9.6, 200, 1],
  ['simmer-tub', 36.2, G, -5.6, 0, 0],
  ['simmer-stones', 44.8, G, -13.8, 0, 2],
  ['simmer-stones', 36.6, G, -13, 90, 0],
  ['simmer-bamboo', 47.6, G, -8, 0, 0],
  // The high bath, just under the summit, where the steam of the kettle comes down.
  ['simmer-bather', 32, U + 0.28, -61.6, -60, 3],
  ['simmer-tub', 26, U, -56.4, 0, 0],
  ['towel-rack', 34, U, -55.4, 20],
  ['simmer-bamboo', 34.4, U, -66, 0, 1],
  ['simmer-deckchair', 25.4, U, -61, 80, 0],
  ['bench', -33.8, U, -24.4, -90],
  ['bench', -24.6, U, -10.6, 200],
  ['bench', -18, T, -47.4, -120],
  ['bench', -14.6, T, -26.4, 200],
  // The bath of whoever works here, off the way that nobody shows.
  ['simmer-tub', -42.4, G, -59.4, 80, 0],
  ['simmer-slippers', -37, G, -58.4, 90, 1],
  ['simmer-bamboo', -42.4, G, -53, 0, 0],
  ['simmer-bamboo', -36.8, G, -61.6, 60, 1],
  // The Back Step.
  ['simmer-cold-tub', 8.6, L, -95],
  ['simmer-slippers', 4.6, L, -96.4, 20, 1],
  ['towel-rack', 12.6, L, -93.4, 10],
  ['simmer-stones', -8.4, S, -100.6, 0, 0],
  ['touch-far-post', -5.4, L, -96, 0],
  ['bench', -11, L, -93.6, 180],
];
