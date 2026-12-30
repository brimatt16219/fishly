import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../highlorn.json' with { type: 'json' };
import { runs } from '../simmerdown/shape.ts';
import { barrier, edgeWalls, line, type Outline, sideWalls } from '../swelter/shape.ts';
import type { GroundData, PlacePart } from '../types.ts';
import { LEVEL } from './at.ts';

/**
 * How the parts of Highlorn are written: its five levels, what keeps a player from walking off
 * them, its stairs, its hanging bridges and the great arch, the stream through all of it, and the
 * sea of clouds. Everything is drawn once for the whole island in `tools/models/shape_highlorn.py`.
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

// --- The ground ---------------------------------------------------------------------------

const TARN = line(shape.tarnWater);
export const CROWN = line(shape.crownLand);
export const BRINK = line(shape.brinkGround);
const VILLAGE = line([...shape.village, [-52, 0]]);
export const VILLAGE_GROUND = VILLAGE;
export const LEE = line(shape.lee);
const CLOUDS = [line(shape.clouds.west), line(shape.clouds.north)] as const;
export const NEEDLE = line(shape.needle);
const NEEDLE_FOOT = line(shape.needleFoot);
const SHOULDER = line(shape.shoulder);
const MASSIF = [line(shape.massif.south), line(shape.massif.north)] as const;

/**
 * Its land. The clouds are land for a boat, and nobody ever stands on them. The names are those
 * that maps and charts know a colour for (`landColour`): without one it would be sand.
 */
const LANDS: Readonly<Record<string, Outline>> = {
  cliff: LEE,
  rock: VILLAGE,
  'snow-brink': BRINK,
  'snow-clouds-west': CLOUDS[0],
  'snow-crown': CROWN,
  'snow-south': MASSIF[0],
  'snow-north': MASSIF[1],
  'snow-clouds-north': CLOUDS[1],
  'snow-shoulder': SHOULDER,
  'snow-needle': NEEDLE_FOOT,
};
/** What of an outline lies in a part, cut along its sides. */
const cutTo = (outline: Outline, [minX, minZ, maxX, maxZ]: Box): Corner[] => {
  const sides = [
    [0, minX, 1],
    [0, maxX, -1],
    [1, minZ, 1],
    [1, maxZ, -1],
  ] as const;
  let corners: Corner[] = outline.map(([x, z]) => [x, z]);
  for (const [axis, edge, sign] of sides) {
    const inIt = (corner: Corner) => (corner[axis] - edge) * sign >= 0;
    corners = corners.flatMap((to, i): Corner[] => {
      const from = corners.at(i - 1) as Corner;
      if (inIt(from) === inIt(to)) return inIt(to) ? [to] : [];
      const share = (edge - from[axis]) / (to[axis] - from[axis]);
      const other = from[1 - axis] as number;
      const at = Math.round((other + ((to[1 - axis] as number) - other) * share) * 100) / 100;
      const cut: Corner = axis === 0 ? [edge, at] : [at, edge];
      return inIt(to) ? [cut, to] : [cut];
    });
  }
  return corners;
};
/** The land of a part: every outline is written whole, and each part has its piece of it. */
export const landsOf = (part: PartId): Record<string, Outline> =>
  Object.fromEntries(
    Object.entries(LANDS)
      .map(([name, outline]) => [name, cutTo(outline, boxOf(part))] as const)
      .filter(([, corners]) => corners.length > 2),
  );
/** Raised ground: nobody casts up onto it from below, and from it one casts down on the clouds. */
export const TERRACES: Partial<Record<PartId, NonNullable<GroundData['terraces']>>> = {
  crown: [{ y: LEVEL.crown, outline: line(shape.crown) }],
  needle: [{ y: LEVEL.needle, outline: NEEDLE }],
  step: [{ y: LEVEL.brink, outline: BRINK }],
  brink: [{ y: LEVEL.cloud, outline: CLOUDS[0] }],
  west: [{ y: LEVEL.cloud, outline: CLOUDS[1] }],
  village: [{ y: LEVEL.village, outline: VILLAGE }],
};

// --- Stairs, bridges and the arch -------------------------------------------------------------

const { lee, village, crown } = shape.stairs;
const { bluff, gates } = shape.bridges;
const { arch, archStair, gateStair } = shape;
export const STAIRS: readonly Row[] = [
  ['lorn-stair', lee.x, LEVEL.lee, lee.z, 0, 0],
  ['lorn-stair', village.x, LEVEL.village, village.z, 0, 1],
  ['lorn-stair-crown', crown.x, LEVEL.brink, crown.z, -90],
  ['lorn-stair-arch', archStair.x, LEVEL.crown, archStair.z, -90],
  ['lorn-gate-stair', gateStair.x, 0.62, gateStair.z],
];
export const BRIDGES: readonly Row[] = [
  ['lorn-bridge', bluff.x, 0, bluff.z, 90, 0],
  ['lorn-bridge', gates.x, 0, gates.z, 0, 1],
  ['highlorn-arch', arch.x, 0, arch.z, arch.turn],
];
export const SLABS: readonly Row[] = shape.slabs.map(([x = 0, z = 0], i): Row => {
  const y = [LEVEL.crown, LEVEL.brink, LEVEL.village][i] ?? 0;
  return ['lorn-slab', x, y, z];
});
const OVER = {
  bluff: { x: bluff.x, z: bluff.z, width: bluff.long + 0.8, depth: bluff.half * 2 },
  gates: { x: gates.x, z: gates.z, width: gates.half * 2, depth: gates.long + 1 },
  archStair: {
    x: archStair.x - archStair.long / 2,
    z: archStair.z,
    width: archStair.long + 4,
    depth: archStair.half * 2,
  },
  // Its far end, on the ledge of the Needle.
  arch: { x: 53, z: -55, width: 6.6, depth: 6.6 },
  gateStair: {
    x: gateStair.x,
    z: gateStair.z + (gateStair.long - gateStair.landing) / 2,
    width: gateStair.half * 2,
    depth: gateStair.long + gateStair.landing,
  },
} as const satisfies Record<string, Opening>;
/** Where the bridges come ashore on the old places, through what stops a player at their edges. */
export const SHORE_GAPS: readonly Opening[] = [
  OVER.bluff,
  { ...OVER.gateStair, depth: OVER.gateStair.depth + 1 },
];

// --- What stops a player ------------------------------------------------------------------------

/** The heads of the stairs, where the edge of a level is open. */
const HEADS: readonly Opening[] = [
  { x: lee.x, z: lee.z, width: lee.half * 2, depth: 2 },
  { x: village.x, z: village.z, width: village.half * 2, depth: 2 },
  { x: crown.x + crown.landing / 2, z: -13, width: crown.landing - 0.5, depth: 1.6 },
];
const JETTY_GAP: Opening = { x: 7.5, z: 50, width: 2.6, depth: 4 };
const slabGaps: readonly Opening[] = shape.slabs.map(([x = 0, z = 0]) => ({
  x,
  z,
  width: 5,
  depth: 3,
}));
/** Where the mountain comes down to the Crown, on both sides of the tarn. */
const SLOPES: readonly Corner[][] = [
  [
    [-57, -42.4],
    [-49, -47.6],
    [-43.6, -42.6],
  ],
  [
    [5, -44],
    [8.6, -41.6],
    [12, -44.6],
    [19, -40.6],
  ],
];
/** Both sides of the way over the great arch, from the foot of its stair to the Needle. */
const ARCH_SIDES: readonly Corner[][] = [
  [
    [17, -35.2],
    [28.9, -35.2],
    [52.3, -57.6],
  ],
  [
    [17, -31.8],
    [28.4, -31.8],
    [30.4, -30],
    [32.7, -31.4],
    [55.6, -54.3],
  ],
];
const stairAlong: Opening = {
  x: crown.x + (crown.landing - crown.long) / 2,
  z: crown.z,
  width: crown.long + crown.landing,
  depth: crown.half * 2,
};
const STREAMS = Object.values(shape.streams).map(line);
const WALLS: readonly Corner[][] = [
  ...barrier(line(shape.lee), [JETTY_GAP]),
  ...barrier(line(shape.village), [...HEADS, OVER.bluff, OVER.gates]),
  ...barrier(line(shape.brink), HEADS),
  ...edgeWalls(line(shape.crown), [...HEADS, OVER.archStair]),
  ...edgeWalls(line(shape.tarn), [{ x: -20, z: -21.8, width: 2.5, depth: 5 }]),
  ...edgeWalls(NEEDLE, [OVER.arch]),
  ...edgeWalls(NEEDLE_FOOT, [OVER.arch]),
  ...edgeWalls(SHOULDER, [OVER.archStair, { x: 31, z: -33.4, width: 9, depth: 9 }]),
  ...MASSIF.flatMap((back) => edgeWalls(back, [])),
  ...CLOUDS.flatMap((cloud) => edgeWalls(cloud, [])),
  ...SLOPES,
  ...ARCH_SIDES,
  // A stream is stepped over on its slabs. The cliff behind its lip has walls of its own.
  ...STREAMS.flatMap((stream) => edgeWalls(stream, slabGaps)),
  ...shape.slabs.flatMap(([x = 0, z = 0]) => sideWalls({ x, z, width: 2.7, depth: 3 }, 'x')),
  // Beside each stair and bridge, from end to end.
  ...sideWalls({ x: lee.x, z: lee.z + lee.long / 2, width: lee.half * 2, depth: lee.long }, 'z'),
  ...sideWalls(
    { x: village.x, z: village.z + village.long / 2, width: village.half * 2, depth: village.long },
    'z',
  ),
  [
    [stairAlong.x - stairAlong.width / 2, crown.z + crown.half],
    [stairAlong.x + stairAlong.width / 2, crown.z + crown.half],
    [stairAlong.x + stairAlong.width / 2, crown.z - crown.half],
  ],
  [
    [stairAlong.x - stairAlong.width / 2, crown.z - crown.half],
    [crown.x, crown.z - crown.half],
  ],
  ...sideWalls(OVER.bluff, 'x'),
  ...sideWalls(OVER.gates, 'z'),
  ...sideWalls(OVER.gateStair, 'z'),
];
export const wallsOf = (part: PartId): Corner[][] =>
  runs(WALLS, (x, z) => within(boxOf(part), x, z));

/** The middles of its ways, for the maps and for what is kept clear. */
export const ROADS: readonly (readonly Corner[])[] = Object.values(shape.ways).map(line);

// --- Its waters ------------------------------------------------------------------------------------

/** The old cloud, so thick that a float rides on it. */
export const CLOUD_WATER = 'old-cloud';
/** The stream that comes down through the whole island. */
export const STAIR_WATER = 'stair-water';
const streamed = (
  key: keyof typeof shape.streams,
  part: PartId,
  y: number,
  flow: readonly Corner[],
) => ({
  habitat: STAIR_WATER,
  y,
  outline: cutTo(line(shape.streams[key]), boxOf(part)),
  flow,
});
export const POOLS: Partial<Record<PartId, NonNullable<GroundData['pools']>>> = {
  // A float lies on the heads of the clouds, which stand up out of them.
  brink: [
    {
      habitat: CLOUD_WATER,
      y: LEVEL.cloud + 0.6,
      outline: line(shape.cloudWater),
      cloud: true,
      below: true,
    },
  ],
  crown: [
    streamed('crown', 'crown', LEVEL.crown + 0.16, [
      [-30, -23.4],
      [-30, -15],
    ]),
  ],
  step: [
    streamed('brink', 'step', LEVEL.brink + 0.16, [
      [-30, -12],
      [-30, 2.2],
    ]),
  ],
  village: [
    streamed('village', 'village', LEVEL.village + 0.16, [
      [-30, 3.4],
      [-30, 11],
      [-28.6, 15.4],
      [-26, 20.4],
      [-26, 30.2],
    ]),
  ],
};
export const TARN_WATER = TARN;
const fallsIn = (part: PartId) =>
  shape.falls
    .filter(({ x, z }) => within(boxOf(part), x, z - 0.1))
    .map((fall) => ({ ...fall, cold: true }));
export const FALLS: Partial<Record<PartId, GroundData['falls']>> = {
  step: fallsIn('step'),
  village: fallsIn('village'),
  arch: fallsIn('arch'),
  needle: fallsIn('needle'),
};
/** Every ship goes under the great arch and the two hanging bridges. */
export const HIGHLORN_SPANS = { 'highlorn-arch': 'all', 'lorn-bridge': 'all' } as const;
