import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import { POST_BLOCKING, postThings } from '../../maps/postThings.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../sunkenChoir.json' with { type: 'json' };
import type { LargePlaceData, PlacePart } from '../types.ts';
import { CHOIR_AT } from './at.ts';

/**
 * The Sunken Choir above water (task 5.25): one spire, up to its bell in the sea, with a
 * ring of bell buoys far round it and a whirlpool on either hand. A whole white city went
 * down in the middle of a song, and it has not stopped singing: what lies below is an
 * inside (`insides/choirInsides.ts`), and the rules of its water are in `choir.ts`.
 */
const line = (corners: readonly (readonly number[])[]) => corners as unknown as readonly Corner[];
/** The two heights of the Spire's rock, for whoever stands on it. */
export const SPIRE = shape.levels;
const { quay: LOW, step: Y } = SPIRE;
const STAIRS = shape.stairs.map(([x = 0, z = 0]) => ({ x, z }));

/** Where the Spire itself stands. */
const TOWER = { x: 0, z: -9.4 } as const;
/** The bell on its winch that goes down to the Dry Dock, and comes up again. */
export const WINCH = { x: -13.2, z: 8.4 } as const;

const gap = ({ x, z }: { x: number; z: number }): Opening => ({ x, z, width: 2.8, depth: 1.4 });

/** Bell buoys in a ring, which ring when the water goes round them. */
const BUOYS: readonly Row[] = Array.from({ length: 14 }, (_, i): Row => {
  const angle = ((i + 0.5) / 14) * Math.PI * 2;
  return [
    'choir-buoy',
    Math.round(Math.sin(angle) * 219),
    0,
    Math.round(Math.cos(angle) * 219),
    (i * 77) % 360,
  ];
});
/** Each stands by itself in the sea, so each is a part of its own: a part is no more than 110 m a side. */
const buoyPart = (row: Row, i: number): PlacePart => {
  const [, x, , z] = row;
  return {
    id: `buoy-${i + 1}`,
    box: [x - 8, z - 8, x + 8, z + 8],
    shore: [],
    things: [],
    land: {},
    waters: [],
    afloat: [row],
    sounds: [{ effect: 'buoyBell', x, z, every: { least: 7, most: 19 }, size: 1 }],
  };
};

const SPIRE_PART: PlacePart = {
  id: 'spire',
  box: [-40, -40, 40, 45],
  givesWay: true,
  shore: [['isle-sunken-choir', 0, 0, 0]],
  walkways: [
    ['dock-straight', 4, 0, 18],
    ['dock-straight', 4, 0, 21],
    ['dock-end', 4, 0, 24.3],
    ...STAIRS.map(({ x, z }): Row => ['ruin-steps', x, LOW, z + 0.675]),
  ],
  lamps: [
    ['choir-lamp', -8.6, Y, 3.8, 0],
    ['choir-lamp', 9.8, Y, 3.6, 0],
    ['choir-lamp', 7.4, LOW, 15.2, 0],
    ['choir-lamp', -16.4, LOW, 3.4, 0],
    ['choir-shrine', 9.4, Y, -2.2, -30],
  ],
  things: [
    ['choir-spire-foot', TOWER.x, Y, TOWER.z, 0],
    ['choir-spire-belfry', TOWER.x, Y + 7, TOWER.z, 0],
    ['choir-spire-top', TOWER.x, Y + 13.4, TOWER.z, 0],
    ['choir-winch', WINCH.x, LOW, WINCH.z, 0],
    ['choir-suits', -9.4, Y, -3.2, 28],
    ['choir-jars', 13.6, LOW, 8.4, -24],
    // The tops of what else is down there: only the highest reach the air.
    ['choir-pinnacle', -27, -0.5, -13, 12, 0],
    ['choir-pinnacle', 26, -0.5, -20, 70, 1],
    ['choir-pinnacle', 31, -0.5, 7, 40, 0],
    ['choir-pinnacle', -31, -0.5, 14, 100, 1],
    ['choir-pinnacle', 8, -0.5, -31, 0, 1],
    ['choir-singer', -3.9, Y, -4.4, 0, 0],
    ['choir-singer', 3.9, Y, -4.4, 0, 1],
    ['bench', 2, LOW, 12.4, 180],
    ['bit-bucket', -2.6, Y, 2.4, 0, 0],
    ['bit-coil', -15.8, LOW, 11.2],
    ['bit-crate', 15.6, LOW, 5.4, 20, 0],
    ['bit-crate', 16.4, LOW, 7, 50, 1],
    ['bit-lifebelt', 12.4, LOW, 12, 200],
    ['bit-keg', -11.8, Y, -0.4, 0, 0],
    ['anchor', -8.4, LOW, 14, 40],
    ...postThings('sunken-choir'),
  ],
  land: { quay: line(shape.quay), step: line(shape.step) },
  walls: [
    ...edgeWalls(line(shape.step), STAIRS.map(gap)),
    ...STAIRS.flatMap(({ x, z }) => sideWalls({ x, z: z + 0.7, width: 2.8, depth: 1.3 }, 'z')),
  ],
  waters: [
    {
      habitat: 'whirling-sea',
      outline: Array.from({ length: 24 }, (_, i): Corner => {
        const angle = (1 - i / 24) * Math.PI * 2;
        return [Math.round(Math.sin(angle) * 214), Math.round(Math.cos(angle) * 214)];
      }),
    },
  ],
  terraces: [
    { y: Y, outline: line(shape.step) },
    { y: LOW, outline: line(shape.quay) },
  ],
  sounds: [
    { effect: 'choirLow', x: 0, z: -9, every: { least: 14, most: 30 }, size: 2 },
    { effect: 'ropeCreak', x: WINCH.x, z: WINCH.z, every: { least: 9, most: 20 }, size: 1 },
  ],
  blocking: {
    'choir-spire-foot': 0.94,
    'choir-winch': 0.7,
    'choir-suits': 0.95,
    'choir-jars': 1,
    'choir-shrine': 0.9,
    'choir-lamp': 0.6,
    'choir-singer': 0.9,
    'choir-pinnacle': 0.8,
    ...POST_BLOCKING,
  },
};

export const SUNKEN_CHOIR: LargePlaceData = {
  sea: {
    id: 'sunken-choir',
    name: 'The Sunken Choir',
    note: 'One spire, and under it a whole city that is still singing.',
    ...CHOIR_AT,
    radius: 230,
  },
  area: 'sunken-choir',
  dock: {
    x: 4,
    z: 24.3,
    reach: 3,
    name: 'The Spire',
    sells: false,
    ferry: true,
    moorings: [
      { x: -1, z: 23, turn: 0, length: 6.3, beam: 2.4 },
      { x: 4, z: 29.2, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [7.2, 0.4],
    [6, 1.4],
    [7.8, 1.8],
    [5.4, 0],
  ],
  gearShop: {
    x: -7.6,
    z: -0.8,
    reach: 2,
    name: "Brasse's suits",
    sells: ['canvas-suit', 'brass-suit'],
  },
  parts: [SPIRE_PART, ...BUOYS.map(buoyPart)],
};
