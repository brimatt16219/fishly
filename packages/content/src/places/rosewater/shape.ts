import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../rosewater.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';

/**
 * How the parts of Rosewater are written: its quays, which are cut by its parts, what stops a
 * player at their edges, and what goes over the canals between them. The canals are the sea.
 */
export { line, type Outline, type Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;
type Box = PlacePart['box'];

export const boxOf = (part: PartId): Box => shape.boxes[part] as unknown as Box;
const quaysIn = (part: PartId): [string, Outline][] =>
  Object.entries(shape.parts[part].quay as Record<string, number[][]>).map(([name, corners]) => [
    name,
    line(corners),
  ]);
export const landOf = (part: PartId): PlacePart['land'] => Object.fromEntries(quaysIn(part));

const within = ([minX, minZ, maxX, maxZ]: Box, x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;
/** Of all that is written, what stands in a part. */
export const standsIn = (part: PartId, rows: readonly Row[]): Row[] =>
  rows.filter(([, x, , z]) => within(boxOf(part), x, z));

// --- What goes over the canals ---------------------------------------------------------

/** The bridges of the city, and what goes under them: every boat, or those without a mast (`../../boats.ts`). */
export const HIGH_BRIDGE = 'rose-halfmoon';
export const LOW_BRIDGE = 'rose-bridge';
const { high } = shape;
interface Bridge extends Opening {
  along: 'x' | 'z';
  row: Row;
}
const BRIDGES: readonly Bridge[] = [
  ...shape.bridges.map(([x, z, along, version]): Bridge => {
    const [at, over, way, which] = [x, z, along, version] as [number, number, 'x' | 'z', number];
    const { long = 0, half = 0 } = shape.spans[which] ?? {};
    const row: Row = [LOW_BRIDGE, at, LEVEL.quay, over, way === 'x' ? 90 : 0, which];
    return way === 'x'
      ? { x: at, z: over, width: long, depth: half * 2, along: way, row }
      : { x: at, z: over, width: half * 2, depth: long, along: way, row };
  }),
  {
    x: high.x,
    z: high.z,
    width: high.long,
    depth: high.half * 2,
    along: 'x',
    row: [HIGH_BRIDGE, high.x, 0, high.z],
  },
];
const PLANKS: readonly Row[] = shape.planks.map(([x = 0, z = 0]): Row => ['rose-planks', x, 0, z]);
export const OVER: readonly Row[] = [...BRIDGES.map(({ row }) => row), ...PLANKS];

// --- What stops a player ---------------------------------------------------------------

/** Where a stair goes down into the water there is no edge: one may stand in it to the knees. */
const DOWN: readonly Opening[] = shape.watersteps.map(([x = 0, z = 0, turn = 0]) =>
  turn % 180 === 0 ? { x, z, width: 2.8, depth: 1.2 } : { x, z, width: 1.2, depth: 2.8 },
);
const GAPS: readonly Opening[] = [
  ...BRIDGES,
  ...DOWN,
  // The planks from Long Legs, the two jetties, and where the strips of quay meet those of the old places.
  { x: -42, z: 35.5, width: 2, depth: 1.8 },
  { x: -13, z: 89, width: 2.6, depth: 5 },
  { x: 24, z: 84, width: 2.6, depth: 4 },
  { x: 47, z: -38, width: 3, depth: 5.8 },
  { x: 66, z: 33.2, width: 4, depth: 4.2 },
];
const WALLS: readonly Corner[][] = [
  ...Object.values(shape.quays).flatMap((quay) => edgeWalls(line(quay), GAPS)),
  // From one end of a bridge to the other, so that nobody steps off it, or on in the middle.
  ...BRIDGES.flatMap((bridge) => sideWalls(bridge, bridge.along)),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters --------------------------------------------------------------------------

/** The Grand Canal, from the south to the east, as a chain of pieces: what is not it are the quiet canals. */
const STREET: readonly Outline[] = [
  [
    [-5, 1],
    [9, 1],
    [9, 100],
    [-5, 100],
  ],
  [
    [-1, 1],
    [4, -9],
    [15.5, -21],
    [24, -30],
    [24, -5],
    [13, 5],
    [9, 16],
    [-5, 16],
  ],
  [
    [24, -30],
    [104, -30],
    [104, -8],
    [24, -5],
  ],
];
const CITY: Outline = [
  [-50, 100],
  [-50, -60],
  [-72, -72],
  [-72, -98],
  [-40, -108],
  [24, -108],
  [30, -88],
  [30, -8],
  [48, -8],
  [48, 90],
  [30, 100],
];
export const WATERS: PlacePart['waters'] = [
  ...STREET.map((outline) => ({ habitat: 'grand-canal', outline })),
  { habitat: 'quiet-canals', outline: CITY },
];
