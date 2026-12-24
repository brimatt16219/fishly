import type { Dye } from '../../maps/dyes.ts';
import { kitShip, type Third } from '../../maps/kits.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { KEEL, LEVEL, polar, SHAPE } from './at.ts';

/**
 * The Dregs: all that sank before it got as far as the town. On foot one comes
 * to them from the end of the Low Row: over a hull that is awash, along a plank
 * with nothing on either side, down the keel of the thirteenth ship, between her
 * ribs, to a bell that nobody rings. It is meant to be nearly bare.
 */
const PLANKS = LEVEL.quay - 0.11;
/** So deep has the hull sunk that one walks on: her deck is as high as the planks. */
const SUNK = LEVEL.quay - 2.42;

const WADING: readonly Third[] = [
  ['hull-mid', 3],
  ['hull-mid', 0],
];
const wade = kitShip({
  x: polar(322, 57)[0],
  z: polar(322, 57)[1],
  turn: 322,
  thirds: WADING,
  dye: 'drowned',
});

const { long: PIECE } = SHAPE.keelson;
const KEEL_PIECES = 8;
/** Where the plank leaves the hull and where the keel begins. */
const PLANK_FROM = polar(322, 64.8);
const PLANK_TO = KEEL.at(0, 0.2);

function plankWay([ax, az]: Corner, [bx, bz]: Corner): Row[] {
  const long = Math.hypot(bx - ax, bz - az);
  const count = Math.ceil(long / 3.9);
  const turn = (Math.atan2(bx - ax, bz - az) * 180) / Math.PI;
  return Array.from({ length: count }, (_, i): Row => {
    const t = (i + 0.5) / count;
    return [
      'rig-planks',
      ax + (bx - ax) * t,
      PLANKS + (i % 2) * 0.015,
      az + (bz - az) * t,
      turn + 90,
      1,
    ];
  });
}

const END = KEEL_PIECES * PIECE;
const RIBS = [
  [2.4, 2],
  [7.2, 0],
  [12, 1],
  [16.8, 0],
  [21.6, 0],
  [26.4, 1],
  [31, 2],
] as const;

export const dregsWalkways: Row[] = [
  // From the last board of the Low Row onto the hull.
  ['rig-planks', ...spot(polar(323, 47.3)), 322, 2],
  ...wade.walkways.map(([model, x, , z, ...rest]): Row => [model, x, SUNK, z, ...rest]),
  ...plankWay(PLANK_FROM, PLANK_TO),
  ...KEEL.rows([
    ...Array.from(
      { length: KEEL_PIECES },
      (_, i): Row => ['lash-keelson', 0, 0, (i + 0.5) * PIECE, 0, [0, 1, 0, 2, 1, 0, 2, 0][i]],
    ),
    ['rig-planks', 0, PLANKS, END + 1.9, 0, 2],
  ]),
];
function spot([x, z]: Corner): [number, number, number] {
  return [x, PLANKS, z];
}

export const dregsWalls: Corner[][] = wade.walls;

const DECK = SUNK + 2.4;
export const dregsLamps: Row[] = [
  ...wade.aboard([['bit-lamp-post', 2.6, DECK, 6.6, 180, 1]]),
  ...KEEL.rows([
    ['bit-lamp-hung', 0, 8.6, 7.2, 0, 1, 1.6],
    ['bit-lamp-hung', 0, 8.6, 21.6, 0, 1, 1.6],
    ['bit-lamp-hand', 1.4, LEVEL.quay, END + 0.7, 0],
  ]),
];
export const dregsThings: Row[] = [
  ...wade.aboard([
    ['bit-crate', -2.5, DECK, -5.8, 20, 2, 0.9, 0, 'drowned'],
    ['bit-bucket', -2.4, DECK, 2.0, 0, 1],
    ['bit-net-heap', 2.2, DECK, 2.4, 0],
    ['rig-mast', 0.9, DECK, 4.6, 0, 2],
    ['rig-weed', -3.4, DECK - 1.6, 0, 90, 1],
    ['rig-weed', 3.4, DECK - 1.6, 4, -90, 1],
    ['bit-chair', -2.5, DECK, 6.6, 160, 1],
  ]),
  ...KEEL.rows([
    ...RIBS.map(([v, kind]): Row => ['lash-rib', 0, 0, v, 0, kind]),
    // Beside the boards, and what is beyond them is low, so that neither hides whoever stands there.
    ['lash-bell', -3.6, 0, END + 1.9, 180],
    ['lash-stern-post', 0, 0, END + 8.6, 180],
    ['bit-boot', -0.8, LEVEL.keel, 24.6, 30],
  ]),
];

/** A piece of a wreck, sunk and leaning, for looks alone. */
const piece = (
  model: string,
  x: number,
  y: number,
  z: number,
  turn: number,
  variant = 0,
  scale = 1,
  lean = 0,
  dye: Dye = 'drowned',
): Row => [model, x, y, z, turn, variant, scale, lean, dye];

export const dregsAfloat: Row[] = [
  // The lane from the side one comes from: five masts, and the last of them at the pier.
  ['lash-lane-mast', 104, 0, -38, 30, 0],
  ['lash-lane-mast', 96.5, 0, -10, 200, 1],
  ['lash-lane-mast', 90, 0, 16, 60, 0],
  ['lash-lane-mast', 78, 0, 40, 120, 1],
  ['lash-lane-mast', 64, 0, 56, 20, 0],
  ['rig-hawser', 92, 0, -24, 70, 1],
  piece('hull-bow', 84, -1.5, -30, 250, 1, 1, 9),
  piece('hull-scrap', 76, 0, -6, 40, 2),
  piece('hull-ribs', 74, -0.8, 20, 100, 1),
  piece('hull-scrap', 92, 0, -44, 120, 1),
  piece('hull-scrap', 66, 0, 34, 10, 0),
  // Before the town: enough to go round, and never in the way of the pier.
  piece('hull-stern', 18, -2.0, 88, 210, 1, 1, 12),
  piece('hull-scrap', 26, 0, 78, 70, 1),
  piece('hull-scrap', 8, 0, 72, 20, 0),
  piece('hull-ribs', 44, -1.1, 88, 160, 0),
  ['rig-pile', 30, 0, 96, 0, 2],
  ['rig-pile', 12, 0, 98, 0, 1],
  // About the thirteenth ship.
  piece('hull-scrap', -14, 0, 74, 50, 2),
  piece('hull-scrap', -52, 0, 82, 100, 1),
  piece('hull-bow', -20, -1.8, 64, 130, 0, 1, -10),
  ['rig-pile', -45, 0, 60, 0, 0],
  ['rig-pile', -42.6, 0, 63.4, 0, 1],
  ['rig-pile', -50.4, 0, 58, 0, 0],
  // Behind the town, where only boats come.
  piece('hull-stern', -76, -1.7, 30, 300, 1, 1, 10),
  piece('hull-mid', -84, -2.2, 4, 40, 3, 1, 8),
  piece('hull-scrap', -70, 0, 12, 80, 2),
  piece('hull-ribs', -78, -0.9, -24, 20, 1),
  piece('hull-scrap', -92, 0, -14, 10, 1),
  ['lash-lane-mast', -88, 0, 26, 300, 1],
  piece('hull-bow', -30, -1.6, -78, 330, 1, 1, 9),
  piece('hull-scrap', -12, 0, -72, 30, 2),
  piece('hull-ribs', 10, -1.0, -84, 70, 1),
  piece('hull-mid', 34, -2.1, -76, 120, 3, 1, -9),
  piece('hull-scrap', 24, 0, -66, 100, 1),
  ['rig-hawser', -4, 0, -92, 20, 2],
  ['lash-lane-mast', 28, 0, -92, 80, 0],
];
