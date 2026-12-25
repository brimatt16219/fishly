import { edgeWalls, type Opening, sideWalls } from '../../maps/edges.ts';
import { POST_BLOCKING, postThings } from '../../maps/postThings.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../godsdeep.json' with { type: 'json' };
import type { LargePlaceData, PlacePart } from '../types.ts';
import { SOUNDINGS_AT } from './at.ts';

/**
 * Soundings, the town over the Godsdeep (task 5.27): ships that were moored side by side
 * round a hole of open water and planked together, so long ago that nobody knows which was
 * the first. Every rope in it hangs straight down. They measure the depth, and nobody
 * raises their voice. What lies under it is an inside (`insides/godsdeepInsides.ts`), and
 * the rules of its line are in `godsdeep.ts`.
 */
const line = (corners: readonly (readonly number[])[]) => corners as unknown as readonly Corner[];
/** The two heights of the town: its deck, and the quarterdeck behind. */
export const SOUNDINGS = shape.levels;
const { deck: LOW, step: Y } = SOUNDINGS;
const STAIRS = shape.stairs.map(([x = 0, z = 0]) => ({ x, z }));
/** The hole in the middle, which goes all the way down. */
export const HOLE = line(shape.hole.outline);

/** The cage that goes down, on its own beam by the edge of the hole. */
export const CAGE = { x: 10.6, z: 1 } as const;
export const RIVETT = { x: 15.4, z: -8.4 } as const;
export const PLUMB = { x: -15.6, z: -7.4 } as const;
export const WEIGH = { x: -13.4, z: 8.6 } as const;
/** The clerk's book, on its stand on the quarterdeck. */
export const BOOK = { x: 0.8, z: -15.4 } as const;
/** The slate of the Soft Soles, over a rack of slippers. */
export const SLATE = { x: -18, z: 3.4 } as const;

const gap = ({ x, z }: { x: number; z: number }): Opening => ({ x, z, width: 2.8, depth: 1.4 });

/** The ships it is made of, sunk to the deck, their bows out: how far round each lies, in degrees from the south. */
const SHIPS = [
  [58, 'navy'],
  [98, 'mustard'],
  [136, 'brine'],
  [180, 'plum'],
  [222, 'navy'],
  [262, 'chalk'],
  [302, 'brine'],
] as const;
const LOWERED = -1.7;
const ships: readonly Row[] = SHIPS.flatMap(([round, dye], i): Row[] => {
  const [sin, cos] = [Math.sin((round * Math.PI) / 180), Math.cos((round * Math.PI) / 180)];
  const at = (out: number): [number, number] => [
    Math.round(sin * out * 100) / 100,
    Math.round(cos * out * 100) / 100,
  ];
  const [midX, midZ] = at(26);
  const [bowX, bowZ] = at(34);
  const [mastX, mastZ] = at(27.4);
  return [
    ['hull-mid', midX, LOWERED, midZ, round, 0, 1, 0, dye],
    ['hull-bow', bowX, LOWERED, bowZ, round, 0, 1, 0, dye],
    ['sound-mast', mastX, LOWERED + 2.4, mastZ, round, i % 3],
  ];
});

/** Weighted lines, three metres apart, each with a flag that names the depth it hangs to. */
const lines = (from: number, step: number, count: number, first: number): Row[] =>
  Array.from({ length: count }, (_, i) => [
    'sound-line',
    from + step * i,
    0,
    Math.round((-12 + Math.sin(i * 0.55) * 1.6) * 100) / 100,
    0,
    (first + i) % 4,
  ]);

const linesPart = (id: string, box: PlacePart['box'], afloat: readonly Row[]): PlacePart => ({
  id,
  box,
  shore: [],
  things: [],
  land: {},
  waters: [],
  afloat,
  sounds: [
    {
      effect: 'ropesHum',
      x: (box[0] + box[2]) / 2,
      z: -12,
      every: { least: 9, most: 21 },
      size: 1,
    },
  ],
});

const TOWN: PlacePart = {
  id: 'town',
  box: [-44, -44, 44, 44],
  givesWay: true,
  shore: [['isle-godsdeep', 0, 0, 0]],
  walkways: [
    ['dock-straight', 4, 0, 22],
    ['dock-straight', 4, 0, 25],
    ['dock-end', 4, 0, 28.3],
    ...STAIRS.map(({ x, z }): Row => ['sound-steps', x, LOW, z + 0.675]),
  ],
  lamps: [
    ['sound-lamp', -8.6, LOW, 10.6, 0],
    ['sound-lamp', 9.6, LOW, 9.4, 0],
    ['sound-lamp', 9, LOW, -9, 0],
    ['sound-lamp', -8.4, LOW, -9.4, 0],
    ['sound-lamp', 1.4, LOW, 19.4, 0],
    ['sound-lamp', -3, Y, -18.6, 0],
    ['sound-shrine', 10.6, Y, -16.2, -20],
  ],
  things: [
    // Four great spars lean together over the hole, and all that hangs from them hangs straight.
    ['sound-spar', -9.4, LOW, -6.8, 0, 0],
    ['sound-spar', 9.4, LOW, -6.8, 0, 1],
    ['sound-spar', -9.4, LOW, 8.8, 0, 2],
    ['sound-spar', 9.4, LOW, 8.8, 0, 3],
    ['sound-crown', 0, LOW + 12.4, 1, 0],
    ['sound-cage', CAGE.x, LOW, CAGE.z, 0],
    ['sound-suits', RIVETT.x, LOW, RIVETT.z, -30],
    ['sound-rods', PLUMB.x, LOW, PLUMB.z, 30],
    ['sound-scales', WEIGH.x, LOW, WEIGH.z, 60],
    ['sound-book', BOOK.x, Y, BOOK.z, 0],
    ['sound-winch', -10.6, LOW, 1.4, 90],
    ['sound-hut', -10.4, Y, -16, 30],
    ['bench', 14.4, LOW, 9.6, -130],
    ['bit-coil', -14.6, LOW, 2.4],
    ['bit-coil', 16.8, LOW, 4.8],
    ['bit-coil', -4.4, LOW, 13.4],
    ['bit-crate', 19.4, LOW, -4.6, 20, 0],
    ['bit-crate', 19.8, LOW, -2.8, 50, 1],
    ['stall-barrels', -19.2, LOW, -2.4, 90],
    ['bit-keg', 12.4, LOW, 13.8, 0, 0],
    ['bit-lamp-stern', 5.6, Y, -18.8, 0],
    ['bit-fish-line', -16.6, LOW, 11.6, 40],
    ['bit-tub', -10.6, LOW, 12.4, 0],
    ['bit-lifebelt', 7, LOW, 17.2, 200],
    ['bit-bucket', 4.4, Y, -14.2, 0, 0],
    ['bit-books', -1.6, Y, -17.4, 20],
    ['anchor', -7.6, LOW, 17, 40],
    ['sound-slate', SLATE.x, LOW, SLATE.z, 90],
    ...postThings('godsdeep'),
  ],
  land: { deck: line(shape.deck), step: line(shape.step) },
  walls: [
    ...edgeWalls(line(shape.step), STAIRS.map(gap)),
    ...STAIRS.flatMap(({ x, z }) => sideWalls({ x, z: z + 0.7, width: 2.8, depth: 1.3 }, 'z')),
  ],
  waters: [],
  pools: [{ habitat: 'first-rope', y: shape.hole.y, outline: HOLE, still: true }],
  terraces: [
    { y: Y, outline: line(shape.step) },
    { y: LOW, outline: line(shape.deck) },
  ],
  afloat: ships,
  sounds: [
    { effect: 'ropesHum', x: 0, z: 1, every: { least: 12, most: 26 }, size: 2 },
    { effect: 'ropeCreak', x: CAGE.x, z: CAGE.z, every: { least: 10, most: 22 }, size: 1 },
  ],
  blocking: {
    'sound-spar': 0.9,
    'sound-cage': 0.8,
    'sound-suits': 0.95,
    'sound-rods': 0.95,
    'sound-scales': 0.95,
    'sound-book': 0.9,
    'sound-winch': 0.9,
    'sound-hut': 0.95,
    'sound-shrine': 0.9,
    'sound-lamp': 0.6,
    'sound-slate': 0.9,
    ...POST_BLOCKING,
  },
};

export const GODSDEEP_TOWN: LargePlaceData = {
  sea: {
    id: 'godsdeep',
    name: 'Soundings',
    note: 'Ships planked together round a hole in the sea. They have not found the bottom.',
    ...SOUNDINGS_AT,
    radius: 120,
  },
  area: 'godsdeep',
  dock: {
    x: 4,
    z: 28.3,
    reach: 3,
    name: 'Soundings',
    sells: false,
    ferry: true,
    moorings: [
      { x: -1, z: 27, turn: 0, length: 6.3, beam: 2.4 },
      { x: 4, z: 33.2, turn: -90, length: 15, beam: 4.7 },
    ],
  },
  wakes: [
    [8, -14.4],
    [7, -16],
    [9.4, -13.4],
    [5.6, -15.2],
  ],
  gearShop: {
    x: RIVETT.x - 0.9,
    z: RIVETT.z + 1.8,
    reach: 2,
    name: "Dorothea's suits",
    sells: ['pressure-suit'],
  },
  parts: [
    TOWN,
    linesPart('east-lines', [46, -20, 118, -4], lines(48, 3, 22, 0)),
    linesPart('west-lines', [-118, -20, -46, -4], lines(-102, 3, 18, 2)),
  ],
};
