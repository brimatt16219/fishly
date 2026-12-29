import forts from '../fortPretend.json' with { type: 'json' };
import { FORTS_CHAIR, JETTIES, jettyBell, jettyLamp, LEVEL, RAFTS, SHRINE_Y, SPOTS } from './at.ts';
import type { Row } from './shape.ts';

/**
 * Three of the four places that Simmerdown grew out of, as they always were: two forts and a
 * kettle at the end of the handle, a shrine whose flame does not go out on the point of the
 * spout, and a river that is a good deal longer than the island, between the summit and the sea.
 */
const { lawn: Y, garden: G, knoll: K, sand: S } = LEVEL;

const at =
  ({ x: ox, z: oz }: { x: number; z: number }) =>
  (rows: readonly Row[]): Row[] =>
    rows.map(
      ([model, x, y, z, ...rest]): Row => [
        model,
        Math.round((x + ox) * 100) / 100,
        y,
        Math.round((z + oz) * 100) / 100,
        ...rest,
      ],
    );

// Fort Pretend. The ground of its ring lies a little over the lawn it has grown together with.
const onRing = at(SPOTS.forts);
export const FORT_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.forts),
  ...onRing([
    ['fort-lamp', -3.4, Y, 12.6],
    ['fort-lamp', -9.6, Y, -8.8],
    ['fort-lamp', 9.6, Y, -8.8],
  ]),
  ['simmer-lamp', -58.6, Y, 20, 0, 1],
  ['simmer-lamp', -89.4, Y, 28, 0, 1],
  ['simmer-lamp', -53.6, Y, -2.4, 0, 1],
];
export const FORTS_THINGS: readonly Row[] = [
  jettyBell(JETTIES.forts),
  ...onRing([
    ['fort-kettle', forts.kettle.x, 0, forts.kettle.z, 0],
    ['fort-west', -13.4, Y, -4.2, 90],
    ['fort-east', 13.4, Y, -4.2, -90],
    ...forts.cannons.map(
      ({ x, z }): Row => ['fort-carriage', x, Y, z, x < 0 ? 90 : -90, x < 0 ? 0 : 1],
    ),
    ['fort-buckets', -9.8, Y, -6.4, 20, 0],
    ['fort-buckets', 9.8, Y, -6.4, -30, 1],
    ['fort-table', -12.4, Y, 4.6, 65],
    ['fort-basket', 6.4, Y, 12, -20],
    ['fort-chair', FORTS_CHAIR.x, Y, FORTS_CHAIR.z, 0],
    ['fort-fence', -10.9, Y, 0.9, 80, 0],
    ['fort-fence', 10.9, Y, 1.2, -76, 1],
    ['fort-line', 13.2, Y, 5.8, 62],
  ]),
];

// Tidelight Knoll.
const onKnoll = at(SPOTS.knoll);
export const KNOLL_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.knoll),
  ...onKnoll([
    ['tide-shrine', 0, SHRINE_Y, -3.2],
    // The way down to the altar (`altar.ts`), in the side of the shrine's foot.
    ['shrine-way', 2.05, SHRINE_Y, -3.2, 90],
    // Across from it, the way into the Cloakroom (`insides/cloakroom.ts`).
    ['cloak-door', -2.05, SHRINE_Y, -3.2, -90],
  ]),
  ['simmer-gate', 79.2, K, -42, 90, 1],
  ['simmer-gate', 64, Y, -24, 0, 0],
  ['simmer-lamp', 84.4, K, -34.4, 0, 1],
  ['simmer-lamp', 91.4, K, -35.6, 0, 1],
  ['simmer-lamp', 60.8, G, -36.4, 0, 0],
  ['simmer-lamp', 83.4, S, -22, 0, 1],
];
export const KNOLL_THINGS: readonly Row[] = [
  jettyBell(JETTIES.knoll),
  ['bench', 84.4, K, -32.6, 200],
  ['simmer-maple', 80.4, K, -50.4, 0, 0],
  ['simmer-maple', 96.6, K, -41.4, 90, 1],
  ['simmer-maple', 87.6, K, -54.6, 40, 3],
  ['bench', 97, K, -45.6, -90],
];

// The Long Way Down: the spring under the spout, and the landing in the east.
export const RIVER_LAMPS: readonly Row[] = [
  ['simmer-lamp', 0.4, G, -1.8, 200, 1],
  ['simmer-lamp', -19.6, G, 3.4, 0, 1],
  ['simmer-lamp', 74.4, S, 16.4, 0, 1],
];
export const RIVER_THINGS: readonly Row[] = [
  ['lw-thicket', -46.6, G, -30.2, 0],
  ['lw-gap', 54.4, 0, -11, 90],
  ['lw-hut', -9.4, G, 5.4, -10],
  ['lw-rafts', -16.4, G, 6.4, 70],
  ['bit-coil', -5.4, G, 0.4, 0, 0],
  ['bit-stool', -12.6, G, 3.4, 0, 0],
  ['bit-bucket', -5.6, G, 4, 0, 0],
  ['bit-signpost', 3.2, G, -7.6, 20, 0],
  ['bit-coil', 74.2, S, 9.8, 40, 0],
];
export const RIVER_CLIFFS: readonly Row[] = [
  ['lw-landing', RAFTS.landing.x + 1, S, RAFTS.landing.z, 90],
];
