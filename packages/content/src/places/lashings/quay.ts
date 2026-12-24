import { innThings } from '../../maps/innThings.ts';
import { postThings } from '../../maps/postThings.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { LEVEL, onShip, polar, QUAY, RING } from './at.ts';

/**
 * What joins the wrecks: the quay round the berth of the ship that is not in
 * it, two ramps up to the ring, ten bridges, and the Low Row, a street of
 * planks at the height of the sea along the sawn sterns.
 */

/** The planks of the kit lie a hand over their origin. */
const PLANKS = LEVEL.quay - 0.11;
const { middle: MIDDLE, step: STEP, berth: BERTH } = RING;

const tile = (x: number, z: number, turn = 0, variant = 2): Row => [
  'rig-planks',
  x,
  PLANKS,
  z,
  turn,
  variant,
];

const quayWalk: Row[] = [
  // At the lagoon, down both sides of her berth, and across before the pier.
  ...[-4, 0, 4].map((x) => tile(x, 19.5)),
  ...[23.5, 27.5, 31.5, 35.5, 39.5].flatMap((z) => [tile(-6, z), tile(6, z)]),
  ...[-6, -2, 2, 6].map((x) => tile(x, 43.5)),
  ['dock-straight', 0, 0, 47],
  ['dock-straight', 0, 0, 50],
  ['dock-end', 0, 0, 53.3],
  // To the feet of the ramps.
  tile(9, 28.5, 0, 0),
  tile(-9, 28.5, 0, 0),
];

/** From the gate of the ship on either side down to the quay, its foot at the edge of the planks. */
const ramp = (angle: number, side: -1 | 1): Row => {
  // On the side of a ship towards the quay: to her +u for the one at 75 degrees.
  const [x, z] = onShip(angle).at(side * 3.3, 0);
  return ['rig-ramp', x, LEVEL.quay, z, angle + 180 + side * 90, 0];
};

/** The ten bridges, each across the middle of a gap: which of the three kinds follows no order anybody knows. */
const KINDS = [0, 2, 1, 0, 1, 2, 0, 2, 1, 0] as const;
export const BRIDGES: readonly Row[] = KINDS.map((kind, i): Row => {
  const angle = BERTH + STEP * 1.5 + STEP * i;
  const [x, z] = polar(angle, MIDDLE * Math.cos((STEP / 2) * (Math.PI / 180)));
  return ['lash-bridge', x, LEVEL.deck + 0.03, z, angle, kind];
});

/** The Low Row: boards 4 m long end to end, from the quay to both sides. */
const ROW_OUT = 44.6;
const ROW_STEP = 5.12;
const rowBoard = (off: number): Row => {
  const [x, z] = polar(BERTH + off, ROW_OUT);
  return ['rig-planks', x, PLANKS, z, BERTH + off, 1];
};
const steps = (from: number, count: number, way: -1 | 1): number[] =>
  Array.from({ length: count }, (_, i) => way * (from + ROW_STEP * i));
export const lowRow = {
  right: steps(12.4, 11, 1).map(rowBoard),
  left: steps(12.4, 14, -1).map(rowBoard),
} as const;

/** At the end of the right one: a raft to fish from, under an umbrella. */
const RAFT = polar(BERTH + 12.4 + ROW_STEP * 10.92, ROW_OUT + 0.6);
export const raft = onRow(BERTH + 12.4 + ROW_STEP * 10.92, ROW_OUT + 0.6);
function onRow(angle: number, out: number) {
  const [x, z] = polar(angle, out);
  const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
  /** u along the street, clockwise as seen from above, and v out towards the sea. */
  return (u: number, v: number): Corner => [x + u * cos + v * sin, z + v * cos - u * sin];
}
const beside =
  (angle: number, out: number) =>
  (rows: readonly Row[]): Row[] => {
    const at = onRow(angle, out);
    return rows.map(([model, u, y, v, own = 0, ...rest]): Row => {
      const [x, z] = at(u, v);
      return [model, x, y, z, own + angle, ...rest];
    });
  };
const row = (off: number) => beside(BERTH + off, ROW_OUT);
const Q = LEVEL.quay;

export const quayWalkways: Row[] = [
  ...QUAY.rows(quayWalk),
  ramp(75, 1),
  ramp(15, -1),
  ...BRIDGES,
  ...lowRow.right,
  ...lowRow.left,
  ['rig-planks', RAFT[0], PLANKS + 0.02, RAFT[1], BERTH + 12.4 + ROW_STEP * 10.92, 2],
];

export const quayLamps: Row[] = [
  ...QUAY.rows([
    ['bit-lamp-post', -7.6, Q, 41.9, 0, 0],
    ['bit-lamp-post', 7.6, Q, 41.9, 180, 0],
    ['bit-lamp-post', -7.7, Q, 33.4, 0, 0],
    ['bit-lamp-post', 7.7, Q, 33.4, 180, 1],
    ['bit-lamp-post', -5.7, Q, 20.9, 0, 0],
    ['bit-lamp-post', 5.7, Q, 20.9, 180, 0],
    ['bit-lamp-hand', 4.4, Q, 44.9, 0],
    ['rig-lights', 0, 4.4, 45.2, 0, 2, 1, 0, 'mustard'],
  ]),
  ...row(22)([['bit-lamp-post', 0, Q, 0.8, 90, 0]]),
  ...row(40)([['bit-lamp-post', 0, Q, 0.8, 90, 1]]),
  ...row(-22)([['bit-lamp-post', 0, Q, 0.8, 90, 1]]),
  ...row(-45)([['bit-lamp-post', 0, Q, 0.8, 90, 0]]),
  ...row(-66)([['bit-lamp-post', 0, Q, 0.8, 90, 0]]),
  ...beside(
    BERTH + 12.4 + ROW_STEP * 10.92,
    ROW_OUT + 0.6,
  )([['bit-lamp-jar', 1.6, Q, 1.5, 0, 0, 1.4]]),
];

export const quayThings: Row[] = [
  ...QUAY.rows([
    ...postThings('lashings'),
    ...innThings('lashings'),
    // Where she lay: a board that says so, and the ropes, which nobody has untied.
    ['lash-berth-board', 0, Q, 42.2, 0],
    ['lash-stay', -4.9, Q, 19.4, 12, 0, 1.12],
    ['lash-stay', 4.9, Q, 19.4, 6, 0],
    ['lash-stay', -4.5, Q, 25.4, 10, 0, 1.35],
    ['lash-stay', 4.5, Q, 25.4, 4, 0, 1.3],
    ['landing-bell', -2.6, Q, 45, 0],
    ['bit-signpost', 3.0, Q, 45, 10, 0],
    // Underfoot: what the planks have been mended with, a mat, and a game that has been going on for years.
    ['lash-mat', 0, Q, 45.2, 90, 1],
    ['lash-patch', -6.2, Q, 27.2, 0, 0],
    ['lash-patch', 6.3, Q, 34.6, 90, 1],
    ['lash-patch', 5.6, Q, 21.6, 0, 2],
    ['lash-chalk', -5.6, Q, 34.2, 0, 0],
    ['lash-chalk', 2.4, Q, 19.8, 0, 1],
    // Freight, and what has become of it.
    ['lash-freight', 7.1, Q, 31.2, 90, 0, 1, 0, 'brine'],
    ['lash-freight', -7.1, Q, 30.9, 90, 1, 1, 0, 'mustard'],
    ['bit-crate', 4.6, Q, 42.2, 10, 0, 1, 0, 'mustard'],
    ['bit-crate', 5.5, Q, 42.1, 30, 1, 1, 0, 'brine'],
    ['bit-crate', 5.4, Q, 45.0, 0, 2, 0.9],
    ['bit-keg', -5.6, Q, 45.0, 0, 0],
    ['bit-keg', -4.9, Q, 45.1, 0, 0, 1, 0, 'mustard'],
    ['bit-keg', -4.8, Q, 42.1, 0, 1, 1, 0, 'brine'],
    ['bit-sack', -4.2, Q, 45.0, 0, 0],
    ['bit-lobster-pot', 7.5, Q, 38.8, 90, 0],
    ['bit-lobster-pot', 7.5, Q, 37.9, 80, 1, 1, 0, 'mustard'],
    ['bit-net-heap', 7.3, Q, 36.6, 0],
    ['rig-net', 7.7, Q, 24.0, 90, 1, 0.9],
    ['bit-coil', 4.6, Q, 37, 0, 0, 1.2],
    ['bit-coil', -4.6, Q, 30.6, 0, 0, 1.2],
    ['stall-cart', -7.2, Q, 37.4, 90, 0, 1, 0, 'mustard'],
    ['bit-cheese', -7.2, Q + 0.92, 37.0, 0],
    ['bit-bottles', -7.2, Q + 0.92, 37.9, 90, 0],
    ['bit-chair', -6.0, Q, 38.9, 200, 1, 1, 0, 'mustard'],
    ['bit-float', -7.6, Q, 24.2, 0, 2],
    ['bit-float', -7.5, Q, 23.4, 0, 1, 1, 0, 'mustard'],
    ['bit-float', -7.0, Q, 22.6, 0, 0, 1, 0, 'brine'],
    ['bit-case', 2.2, Q, 44.7, 20, 0, 1, 0, 'plum'],
    ['bit-hatbox', 1.8, Q, 45, 0, 0, 1, 0, 'plum'],
    ['bit-pot-plant', -3.7, Q, 41.9, 0, 0, 1, 0, 'mustard'],
    ['bit-pot-plant', 3.7, Q, 41.9, 0, 0, 1, 0, 'brine'],
    ['bit-chair', -1.2, Q, 18.0, 160, 0],
    ['bit-chair', 1.0, Q, 18.0, 200, 1, 1, 0, 'mustard'],
    ['bit-lamp-bottle', -0.1, Q, 17.8, 0],
    ['rig-flags', -4.2, 5.0, 45.3, 0, 1, 1, 0, 'mustard'],
    ['rig-flags', 4.2, 5.0, 45.3, 0, 1, 1, 0, 'brine'],
    ['bit-flag', -7.7, Q, 45.2, 0, 1],
    ['bit-flag', 7.7, Q, 45.2, 0, 1, 1, 0, 'brine'],
  ]),
  // The Low Row: washing over one's head, doorsteps, somebody's boots.
  ...row(18)([
    ['bit-crate', 0, Q, 0.7, 5, 1, 0.8, 0, 'brine'],
    ['bit-pot-plant', 1.4, Q, -0.7, 0, 0, 1, 0, 'mustard'],
  ]),
  ...row(27)([
    ['bit-stool', 0.2, Q, -0.6, 0, 0, 1, 0, 'brine'],
    ['bit-bucket', -0.8, Q, -0.7, 0, 0],
    ['bit-boot', 0.9, Q, -0.7, 20],
  ]),
  ...row(33)([['bit-basket', 0, Q, 0.7, 0, 1, 1, 0, 'mustard']]),
  ...row(46)([
    ['bit-pot-plant', -1, Q, 0.75, 0, 1, 1, 0, 'plum'],
    ['bit-books', 0.4, Q, -0.7, 0, 0, 1, 0, 'plum'],
  ]),
  ...row(58)([
    ['bit-map', 0, Q + 0.02, 0.2, 30],
    ['bit-chest', 1.2, Q, 0.7, 180, 0, 0.8],
  ]),
  ...row(-18)([
    ['bit-bucket', 0.4, Q, 0.7, 0, 0, 1, 0, 'mustard'],
    ['bit-bucket', -0.4, Q, 0.75, 0, 1, 1, 0, 'brine'],
  ]),
  ...row(-28)([
    ['bit-stool', -0.4, Q, -0.65, 0, 0, 1, 0, 'mustard'],
    ['bit-lifebelt', 1.2, Q, 0.7, 0, 1, 1, 0, 'mustard'],
  ]),
  ...row(-36)([['bit-coil', 0, Q, 0.6, 0]]),
  ...row(-52)([
    ['bit-duck', 0, Q, -0.4, 60, 0, 1, 0, 'mustard'],
    ['bit-tub', 1.6, Q, 0.6, 0, 0, 0.8, 0, 'navy'],
  ]),
  ...row(-60)([
    ['bit-basket', 0.4, Q, 0.7, 0, 0, 1, 0, 'navy'],
    ['bit-pot-plant', -0.6, Q, -0.7, 0, 0, 1, 0, 'navy'],
  ]),
  ...row(-74)([
    ['bit-keg', 0, Q, 0.65, 0, 0, 1, 0, 'chalk'],
    ['bit-coil', 1.2, Q, -0.5, 0],
  ]),
  // Lines of washing from house to house, over the row and over nobody's roof.
  ...[24, 37, 51, -22, -36, -52, -68].map((off, i): Row => {
    const [x, z] = polar(BERTH + off, ROW_OUT + 0.4);
    return [
      'bit-washing',
      x,
      3.9,
      z,
      BERTH + off + 90,
      i % 2,
      1.1,
      0,
      (['brine', 'plum', 'mustard', 'navy'] as const)[i % 4],
    ];
  }),
  ...beside(
    BERTH + 12.4 + ROW_STEP * 10.92,
    ROW_OUT + 0.6,
  )([
    ['stall-umbrella', 0.6, Q, -0.8, 0, 0, 1, 0, 'plum'],
    ['bit-chair', -0.6, Q, 1.1, 0, 1, 1, 0, 'plum'],
    ['bit-bucket', -1.4, Q, 1.4, 0, 0, 1, 0, 'plum'],
    ['bit-mugs', 0.6, Q + 0.91, -0.6, 0],
    ['bit-spyglass', 1.5, Q, 0.4, 60],
  ]),
];

/** Beside the quay and the street, in the water: posts, and boats and planks that ran out of town. */
export const quayAfloat: Row[] = [
  ...QUAY.rows([
    ['rig-pile', -9, 0, 45.6, 0, 1],
    ['rig-pile', 9, 0, 45.6, 0, 2],
    ['rig-pile', -8.6, 0, 36.6, 0, 0],
    ['rig-pile', 8.6, 0, 40.6, 0, 1],
    ['rig-pile', -2.9, 0, 22.2, 0, 0],
    ['rig-pile', 2.9, 0, 22.2, 0, 0],
    ['rig-pile', -3.1, 0, 41, 0, 1],
    ['rig-pile', 3.1, 0, 41, 0, 1],
    ['lash-drop-lamp', 0, 0, 31, 0, 0],
  ]),
  ...[32, 48, 62, -24, -40, -57, -75].map((off, i): Row => {
    const [x, z] = polar(BERTH + off, ROW_OUT + 2);
    return ['rig-pile', x, 0, z, i * 50, i % 3];
  }),
];

/** The Drop: lamps let down into it, by nobody, or by anybody. Round the middle of the town. */
export const DROP_LAMPS: readonly (readonly [x: number, z: number, version: 0 | 1])[] = [
  [-9.5, 2.5, 0],
  [-3.4, 10.4, 1],
  [6.2, 9.4, 0],
  [11, 1.8, 1],
  [7.4, -7.8, 0],
  [-1.2, -11.6, 0],
  [-9, -7, 1],
  [1.6, 1.2, 0],
];
