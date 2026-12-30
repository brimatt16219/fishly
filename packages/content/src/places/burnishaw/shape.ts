import type { Opening } from '../../maps/edges.ts';
import { insideOutline, type Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../burnishaw.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { barrier, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';

/**
 * How the parts of Burnishaw are written: its quays and its terrace, which are cut by its parts,
 * what stops a player at their edges, its stairs, gangways and bridge, and the railway over all of it.
 */
export type { Outline, Row };
export const SHAPE = shape;
export type PartId = keyof typeof shape.boxes;
type Box = PlacePart['box'];

export const boxOf = (part: PartId): Box => shape.boxes[part] as unknown as Box;
const within = ([minX, minZ, maxX, maxZ]: Box, x: number, z: number): boolean =>
  x >= minX && x < maxX && z >= minZ && z < maxZ;
/** Of all that is written, what stands in a part. */
export const standsIn = (part: PartId, rows: readonly Row[]): Row[] =>
  rows.filter(([, x, , z]) => within(boxOf(part), x, z));

const outlines = (part: PartId, kind: 'quay' | 'up'): [string, Outline][] =>
  Object.entries(shape.parts[part][kind] as Record<string, number[][]>).map(([name, corners]) => [
    `${part}-${name}`,
    line(corners),
  ]);
export const landOf = (part: PartId): PlacePart['land'] =>
  Object.fromEntries([...outlines(part, 'quay'), ...outlines(part, 'up')]);
/** Its raised ground: nobody casts up onto it from below. */
export const terracesOf = (part: PartId): NonNullable<PlacePart['terraces']> =>
  outlines(part, 'up').map(([, outline]) => ({ y: LEVEL.up, outline }));

// --- Stairs, gangways and the bridge ---------------------------------------------------

const { west, yard } = shape.stairs;
/** The two stairs up to the terrace, each of which goes down towards +z from its head. */
export const STAIRS: readonly Row[] = [
  ['burn-stair', west.x, LEVEL.quay, west.z],
  ['burn-stair-yard', yard.x, LEVEL.quay, yard.z],
];
export const COURTESY = shape.bridge;
export const COURTESY_ROW: Row = ['burn-courtesy', COURTESY.x, 0, COURTESY.z];
export const GANGWAYS: readonly Row[] = shape.gangways.map(
  ([x = 0, z = 0]): Row => ['burn-gangway', x, LEVEL.quay - 0.02, z],
);
const GANGWAY = { width: 15.2, depth: 3 } as const;
/** Where the gangways come ashore on the three old places, through what stops a player at their edges. */
export const GANGWAY_GAPS: readonly Opening[] = shape.gangways.map(([x = 0, z = 0]) => ({
  x,
  z,
  ...GANGWAY,
}));
const BRIDGES: readonly Opening[] = [
  ...GANGWAY_GAPS,
  { x: COURTESY.x, z: COURTESY.z, width: COURTESY.long + 0.6, depth: COURTESY.half * 2 },
];

// --- The railway -------------------------------------------------------------------------

export type StopId = keyof typeof shape.stops;
/** How far from the rails, along the way out of a stop, the middle of its platform and that of its lift are. */
export const OFF_RAILS = { platform: 2.6, lift: 5.1 } as const;
export interface Stop {
  id: StopId;
  x: number;
  z: number;
  /** The way from the rails to its platform. */
  out: Corner;
}
export const STOPS: readonly Stop[] = (Object.keys(shape.stops) as StopId[]).map((id) => {
  const [x = 0, z = 0, ox = 0, oz = 0] = shape.stops[id];
  return { id, x, z, out: [ox, oz] };
});
const beside = ({ x, z, out }: Stop, far: number): Corner => [x + out[0] * far, z + out[1] * far];
/** The one on the terrace needs neither a platform nor a lift of its own. */
const OUTSIDE = STOPS.filter(({ id }) => id !== 'up');
const turnOf = ({ out }: Stop): number => (Math.atan2(-out[0], -out[1]) * 180) / Math.PI;
export const PLATFORMS: readonly Row[] = OUTSIDE.map((stop): Row => {
  const [x, z] = beside(stop, OFF_RAILS.platform);
  return ['burn-stop', x, 0, z, turnOf(stop)];
});
/** Where the great lift goes up to the terrace, in a slot in its wall. */
export const GREAT_LIFT: Corner = [-26, -57.5];
export const SHAFTS: readonly Row[] = [
  ...OUTSIDE.map((stop): Row => {
    const [x, z] = beside(stop, OFF_RAILS.lift);
    return ['burn-shaft', x, 0, z, turnOf(stop), 0];
  }),
  ['burn-shaft', GREAT_LIFT[0], 0, GREAT_LIFT[1], 0, 1],
];
/** Its rails, a model to each part they go through, and the legs they stand on. */
export const RAILS = (['south', 'west', 'patience', 'east', 'yard'] as const).map((part) => {
  const [minX, minZ, maxX, maxZ] = boxOf(part);
  return { part, row: [`burn-rails-${part}`, (minX + maxX) / 2, 0, (minZ + maxZ) / 2] as Row };
});
const SEA_LEG = 1;
const QUAY_LEG = 0;

// --- What stops a player ---------------------------------------------------------------

const COAST = line(shape.coast);
const TERRACE = line(shape.terrace);
const LEDGES = Object.values(shape.quays).map(line);
export const LEGS: readonly Row[] = shape.legs.map(
  ([x = 0, z = 0, turn = 0]): Row => [
    'burn-leg',
    x,
    0,
    z,
    turn,
    LEDGES.some((outline) => insideOutline(outline, x, z)) ? QUAY_LEG : SEA_LEG,
  ],
);

const GAPS: readonly Opening[] = [
  ...BRIDGES,
  // The two jetties.
  { x: -30, z: 66, width: 2.6, depth: 5 },
  { x: 20, z: -20, width: 2.6, depth: 5 },
];
/** The heads of the two stairs. */
const HEADS: readonly Opening[] = [
  { x: west.x, z: west.z, width: west.half * 2, depth: 2 },
  { x: 44, z: yard.z - yard.landing / 2, width: 2, depth: yard.landing - 0.4 },
];
const WALLS: readonly Corner[][] = [
  ...barrier(COAST, GAPS),
  ...edgeWalls(TERRACE, HEADS),
  // From one end of a bridge to the other, so that nobody steps off it, or on in the middle.
  ...BRIDGES.flatMap((bridge) => sideWalls(bridge, 'x')),
  // Down the two sides of a stair; that in the yard has the wall on one side and a landing at its head.
  ...sideWalls(
    { x: west.x, z: west.z + west.long / 2, width: west.half * 2, depth: west.long },
    'z',
  ),
  [
    [yard.x - yard.half, yard.z + yard.long],
    [yard.x - yard.half, yard.z],
  ],
  [
    [44, yard.z - yard.landing],
    [yard.x + yard.half, yard.z - yard.landing],
    [yard.x + yard.half, yard.z + yard.long],
  ],
];
/** The Courtesy is walked over while it is down. Then its two ends are open. */
export const WAY_OVER = {
  id: 'the-courtesy',
  walkways: [],
  walls: [-1, 1].map((side): Corner[] => {
    const x = COURTESY.x + (side * (COURTESY.long + 0.6)) / 2;
    return [
      [x, COURTESY.z - COURTESY.half],
      [x, COURTESY.z + COURTESY.half],
    ];
  }),
  open: [{ by: 'courtesy' as const }],
};
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters --------------------------------------------------------------------------

export const WATERS: PlacePart['waters'] = [
  {
    habitat: 'the-basin',
    outline: [
      [-28, -20],
      [36, -20],
      [36, 50],
      [12, 50],
      [12, 66],
      [-4, 66],
      [-4, 50],
      [-28, 50],
    ],
  },
  // Where the water that has driven the engines comes out, still warm.
  {
    habitat: 'warm-outflow',
    outline: [
      [12, 66],
      [54, 66],
      [60, 60],
      [60, 44],
      [72, 44],
      [72, 84],
      [12, 84],
    ],
  },
];
