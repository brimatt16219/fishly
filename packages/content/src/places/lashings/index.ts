import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import type { LargePlaceData, PlacePart, PlaceSound } from '../types.ts';
import { LASHINGS_AT, LEVEL, onShip, polar, QUAY, RING, SHAPE } from './at.ts';
import { dregsAfloat, dregsLamps, dregsThings, dregsWalkways, dregsWalls } from './dregs.ts';
import { DROP_LAMPS, quayAfloat, quayLamps, quayThings, quayWalkways } from './quay.ts';
import { LAID, type WreckId, wallsOf, wreckAngle } from './ships.ts';

/**
 * Lashings (task 5.67.1): a town made of wrecks, tied to each other because
 * none of them floats by herself. It is written whole, ship by ship, and cut
 * into parts at the end (`cut`), each row going to the part it stands in.
 */
const { lookout: LOOKOUT } = SHAPE;
const IDS = Object.keys(LAID) as WreckId[];

/** Behind the longest ship: the stair over her stern, and the floor on four masts it leads up to. */
const square = onShip(wreckAngle('square'));
/** Her stern is at -20 from the ring; the stair has its foot 1.3 m inside her rail. */
const STAIR_HEAD = -20 + 1.5 - LOOKOUT.run;
const FLOOR = STAIR_HEAD - LOOKOUT.side / 2 + 0.05;
const lookoutWalk: Row[] = square.rows([
  ['lash-stair', 0, LEVEL.top, STAIR_HEAD, 0],
  ['lash-lookout', 0, LEVEL.top, FLOOR, 0],
]);
export const LOOKOUT_AT = square.at(0, FLOOR);
const half = LOOKOUT.side / 2 - 0.05;
const side = LOOKOUT.width / 2;
const lookoutWalls: Corner[][] = (
  [
    // What is left of the rail she had, on both sides of the stair.
    [
      [-2.6, -19.8],
      [-side, -19.8],
      [-side, STAIR_HEAD],
      [-half, STAIR_HEAD],
      [-half, STAIR_HEAD - LOOKOUT.side],
      [half, STAIR_HEAD - LOOKOUT.side],
      [half, STAIR_HEAD],
      [side, STAIR_HEAD],
      [side, -19.8],
      [2.6, -19.8],
    ],
    [
      [-side, -19.8],
      [-side, -20 + 1.5],
    ],
    [
      [side, -19.8],
      [side, -20 + 1.5],
    ],
  ] as const
).map((line) => line.map(([u, v]) => square.at(u, v)));

const walkways: Row[] = [
  ...quayWalkways,
  ...IDS.flatMap((id) => LAID[id].ship.walkways),
  ...lookoutWalk,
  ...dregsWalkways,
];
const lamps: Row[] = [
  ...quayLamps,
  ...IDS.flatMap((id) => LAID[id].lamps),
  ...dregsLamps,
  ...square.rows([['bit-lamp-hand', -1.6, LEVEL.top, FLOOR + 1.5, 0]]),
];
const things: Row[] = [
  ...quayThings,
  ...IDS.flatMap((id) => LAID[id].things),
  ...dregsThings,
  ...square.rows([
    ['bit-bunk', -1.1, LEVEL.top, FLOOR - 1.6, 0, 0, 1, 0, 'mustard'],
    ['bit-spyglass', 1.5, LEVEL.top, FLOOR + 0.2, 60],
    ['bit-chair', 0.4, LEVEL.top, FLOOR - 0.4, 180, 1, 1, 0, 'mustard'],
    ['bit-mugs', -1.8, LEVEL.top, FLOOR + 0.6, 0],
  ]),
];
/** The two shears stand in the gaps on both sides of the ships at 105 and at 285 degrees. */
const FEET = 20.9;
const shears = (angle: number, version: 0 | 1): Row => {
  const [x, z] = polar(angle, FEET);
  return ['lash-shears', x, 0, z, angle - 90, version];
};
const afloat: Row[] = [
  ...quayAfloat,
  ...DROP_LAMPS.map(([x, z, version], i): Row => ['lash-drop-lamp', x, 0, z, i * 70, version]),
  shears(SHAPE.hung.axis - 180, 0),
  shears(SHAPE.hung.axis, 1),
  ...dregsAfloat,
];
/** Round the foot of the third gangway, which is drawn by the page alone. */
const gangwayWall: Corner[] = (
  [
    [-1.2, 11.3],
    [-1.2, 10.7],
    [1.5, 10.7],
    [1.5, 11.3],
  ] as const
).map(([u, v]) => square.at(u, v));
const walls: Corner[][] = [...IDS.flatMap(wallsOf), ...lookoutWalls, gangwayWall, ...dregsWalls];

/** Its water out to where the chart has it end is the Dregs, but for the lagoon within the bows. */
const round = (out: number): Corner[] => Array.from({ length: 24 }, (_, i) => polar(i * 15, out));
const WATERS = [
  { habitat: 'drop', outline: round(RING.bow + 1) },
  { habitat: 'dregs', outline: round(113) },
];

const sounds: readonly (PlaceSound & { part: string })[] = [
  { part: 'berth', effect: 'hullGroan', x: 16, z: 22, every: { least: 9, most: 22 }, size: 1 },
  {
    part: 'galleys',
    effect: 'hullGroan',
    x: -20,
    z: 20,
    every: { least: 11, most: 26 },
    size: 1.4,
  },
  {
    part: 'back-rows',
    effect: 'hullGroan',
    x: -20,
    z: -20,
    every: { least: 10, most: 24 },
    size: 1.2,
  },
  { part: 'dregs', effect: 'hullGroan', x: -42, z: 76, every: { least: 16, most: 40 }, size: 2 },
];

const PARTS: readonly { id: string; box: PlacePart['box']; mud?: true }[] = [
  { id: 'berth', box: [0, 0, 55, 55], mud: true },
  { id: 'galleys', box: [-55, 0, 0, 55], mud: true },
  { id: 'quarterdecks', box: [0, -55, 55, 0], mud: true },
  { id: 'back-rows', box: [-55, -55, 0, 0], mud: true },
  { id: 'dregs', box: [-60, 55, 0, 108], mud: true },
  { id: 'lane', box: [55, -50, 112, 58] },
  { id: 'roads', box: [0, 55, 55, 108] },
  { id: 'lee', box: [-110, -40, -55, 55] },
  { id: 'far-side', box: [-55, -110, 55, -55] },
];
const inside = ([a, b, c, d]: PlacePart['box'], x: number, z: number): boolean =>
  x >= a && x < c && z >= b && z < d;
const awayFrom = ([a, b, c, d]: PlacePart['box'], x: number, z: number): number =>
  Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d));
/** The part something stands in, or, a step outside all of them, the nearest. */
function partAt(x: number, z: number): string | undefined {
  const known = PARTS.find(({ box }) => inside(box, x, z));
  if (known) return known.id;
  return [...PARTS].sort((one, two) => awayFrom(one.box, x, z) - awayFrom(two.box, x, z))[0]?.id;
}
const cut = (rows: readonly Row[], id: string): Row[] =>
  rows.filter(([, x, , z]) => partAt(x, z) === id);

const parts: PlacePart[] = PARTS.map(({ id, box, mud }) => ({
  id,
  box,
  shore: mud ? [[`isle-lashings-${id}`, 0, 0, 0]] : [],
  walkways: cut(walkways, id),
  lamps: cut(lamps, id),
  things: cut(things, id),
  afloat: cut(afloat, id),
  land: {},
  walls: walls.filter(([first]) => first && partAt(first[0], first[1]) === id),
  waters: id === 'berth' ? WATERS : [],
  sounds: sounds.filter(({ part }) => part === id).map(({ part: _, ...one }) => one),
  ...(id === 'berth' && {
    blocking: {
      'lash-berth-board': 1,
      'lash-stay': 1,
      'lash-pump': 1,
      'lash-tally': 1,
      'lash-freight': 1,
      'lash-bell': 1,
      'lash-stern-post': 1,
    },
  }),
}));

const [pierX, pierZ] = QUAY.at(0, 52.6);
const mooring = (x: number, z: number, turn: number, length: number, beam: number) => {
  const [toX, toZ] = QUAY.at(x, z);
  return { x: toX, z: toZ, turn: turn + QUAY.turn, length, beam };
};

export const LASHINGS: LargePlaceData = {
  sea: {
    id: 'lashings',
    name: 'Lashings',
    note: 'Eleven wrecks tied in a ring, and a twelfth hung over the middle.',
    ...LASHINGS_AT,
    radius: 115,
  },
  area: 'lashings',
  dock: {
    x: pierX,
    z: pierZ,
    reach: 3,
    name: 'The Empty Berth',
    sells: false,
    ferry: true,
    moorings: [
      mooring(-5, 50.6, 0, 6.3, 2.4),
      mooring(5.6, 50.6, 0, 8, 3.9),
      mooring(0, 58.4, -90, 15, 4.7),
    ],
  },
  parts,
};
