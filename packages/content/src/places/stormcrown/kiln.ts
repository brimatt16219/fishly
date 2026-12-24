import { edgeWalls } from '../../maps/edges.ts';
import type { PlacePart } from '../types.ts';
import { FOURTH_IN_KILN } from './market.ts';
import {
  barrier,
  bridge,
  LEVEL,
  line,
  pointsIn,
  type Row,
  SHAPE,
  STORM_BLOCKING,
  steps,
  stepsGap,
  stepsSides,
} from './shape.ts';

/**
 * The Kiln Isle: black sand, and in it a wood of glass, a tree for every time
 * that lightning has found the way down. In its middle lies a pool of rain on
 * glass, which wakes for a minute after each strike.
 */
const { kiln: Y, strand: LOW } = LEVEL;
const BRINK = -112;
const STAIR = SHAPE.stairs.kiln[0]?.[0] ?? 22;
const BOX = [-52, -188, 64, -90] as const;

/** The great trees that are struck in turn. The tallest first. */
export const GLASS_TREES: readonly (readonly [number, number])[] = [
  [-16, -140],
  [30, -138],
  [6, -163],
  [-28, -122],
  [34, -121],
];
/** Where a splinter of each strike comes down, on the strand below. */
export const SPLINTERS: readonly (readonly [number, number])[] = [
  [-14, -104],
  [8, -106],
  [30, -101],
  [40, -108],
  [-22, -98],
];
const SMALL: readonly (readonly [number, number, number])[] = [
  [-34, -140, 1],
  [-30, -154, 2],
  [-20, -164, 1],
  [-8, -152, 2],
  [18, -156, 1],
  [28, -160, 2],
  [38, -146, 1],
  [40, -130, 2],
  [24, -128, 2],
  [-8, -120, 1],
  [8, -120, 2],
  [-36, -110, 2],
  [-6, -168, 2],
  [-38, -128, 2],
];
/** The way of the last bridge, out of the storm. */
const LAST = bridge(4);
/** What of it lies over the Eye. */
export const LAST_IN_EYE = LAST.filter(([, , , z]) => z >= BOX[3]);

const POOL = line(SHAPE.glassPool.outline);
/** The high ground without its arm to the bridge, which needs no clogs. */
const WOOD = line(SHAPE.kiln.top.filter(([, z = 0]) => z <= BRINK));

export const KILN: PlacePart = {
  id: 'kiln',
  box: BOX,
  givesWay: true,
  shore: [['isle-stormcrown-kiln', 0, 0, 0]],
  walkways: [
    steps(STAIR, BRINK, LOW),
    ...FOURTH_IN_KILN,
    ...LAST.filter(([, , , z]) => z < BOX[3]),
  ],
  lamps: [
    ['storm-lamp', -38, Y, -103, 0],
    ['storm-lamp', 25.4, LOW, -108.6, 0],
    ['storm-lamp', -3, LOW, -96, 0],
    ['glass-kiln', -20.4, LOW, -107, 20],
  ],
  things: [
    ...GLASS_TREES.map(([x, z], i): Row => ['glass-tree', x, Y, z, i * 70, 0, 1.15 - i * 0.05]),
    ...SMALL.map(([x, z, variant], i): Row => ['glass-tree', x, Y, z, i * 50, variant]),
    ['glass-counter', -11.6, LOW, -97.6, 30],
    ['bit-crate', -24, LOW, -103.6, 10, 0],
    ['bit-bucket', -16, LOW, -104.8, 0, 0],
    ['bit-bottles', -11.6, LOW + 0.9, -97.6, 30, 0],
    ['bit-basket', -9.4, LOW, -99.4, 0, 0],
    ['bench', 14, LOW, -96, 180],
    ['ruin-rubble', 42, LOW, -101, 20, 0],
    ['storm-slab', 33, LOW, -96.8, 40, 1],
    ...pointsIn(BOX),
  ],
  land: { top: line(SHAPE.kiln.top), strand: line(SHAPE.kiln.strand) },
  walls: [
    ...barrier(
      [
        [-26, -94.6],
        [-26, BRINK],
        [46, BRINK],
      ],
      [stepsGap(STAIR, BRINK)],
    ),
    ...stepsSides(STAIR, BRINK),
    ...edgeWalls(POOL, []),
  ],
  waters: [
    {
      habitat: 'wild-sea',
      outline: [
        [-52, -160],
        [-36, -176],
        [0, -184],
        [40, -174],
        [58, -146],
        [58, -108],
        [44, -90.5],
        [-30, -90.5],
        [-51, -96],
      ],
    },
  ],
  pools: [{ habitat: 'glass-pool', y: SHAPE.glassPool.y, outline: POOL }],
  terraces: [
    { y: Y, outline: line(SHAPE.kiln.top) },
    { y: LOW, outline: line(SHAPE.kiln.strand) },
  ],
  hazards: [
    { kind: 'storm', grade: 2, name: 'the glass wood', outline: WOOD },
    { kind: 'storm', grade: 1, name: 'the black strand', outline: line(SHAPE.kiln.strand) },
    {
      kind: 'storm',
      grade: 1,
      name: 'the black strand',
      outline: [
        [-43, -112],
        [-26, -112],
        [-26, -95.6],
        [-42, -95.6],
      ],
    },
  ],
  sounds: [{ effect: 'glassSings', x: 2, z: -140, every: { least: 10, most: 26 }, size: 1 }],
  blocking: STORM_BLOCKING,
};
