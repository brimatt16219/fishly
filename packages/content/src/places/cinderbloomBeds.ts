import { edgeWalls } from '../maps/edges.ts';
import { DECK, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './cinderbloomBeds.json' with { type: 'json' };
import { LEVEL, OLD_AT } from './thunderhearth/at.ts';
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** Its middle in the sea. */
export const CINDERBLOOM_AT = OLD_AT.cinderbloom;
/** The height of its ground: the upper terrace of the garden that has grown round it. */
export const BEDS_GROUND = LEVEL.garden;
/** The bed that is each player's own: beside the pool, on the side of the first picture. Round the place's own middle. */
export const OWN_BED_AT = { ...shape.yours, y: BEDS_GROUND } as const;
/** The water of the pool, over the sea. */
const POOL_WATER = BEDS_GROUND + 0.22;

/** A spot round the garden's middle: 0 degrees is +z, on by way of +x. */
const around = (turn: number, radius: number): Corner => {
  const angle = (turn * Math.PI) / 180;
  const round = (metres: number): number => Math.round(metres * 100) / 100;
  return [round(Math.sin(angle) * radius), round(Math.cos(angle) * radius)];
};
const { radius: WALL, gate } = shape.wall;
/** The wall, from one side of the gate round to the other. */
const wall: Corner[] = Array.from({ length: 41 }, (_, i) =>
  around(gate.turn + gate.half + ((360 - gate.half * 2) * i) / 40, WALL),
);
const bed = (turn: number, variant: number): Row => ['bloom-bed', 0, BEDS_GROUND, 0, turn, variant];

/**
 * Cinderbloom Beds: a walled garden in warm grey ash, where flowers grow that
 * are half ember. Beside its pool each player has a bed of their own. A shed
 * scale planted there grows, by the real clock, into a flower that brings one
 * certain visitor to the pool (`cinderbloom.ts`). Fennimore Tilth keeps it.
 */
export const CINDERBLOOM_BEDS: PlaceData = {
  sea: {
    id: 'cinderbloom-beds',
    name: 'Cinderbloom Beds',
    note: 'A garden in warm ash. Plant a scale, come back later, and see who visits.',
    ...CINDERBLOOM_AT,
    radius: 23,
  },
  area: 'ember-isles',
  shore: [['isle-cinderbloom-beds', 0, 0, 0]],
  cliffs: [0, 1, 2, 3].map((quarter): Row => ['ash-wall', 0, BEDS_GROUND, 0, 0, quarter]),
  walkways: [
    ['dock-straight', 1.6, 0, 12.9],
    ['dock-straight', 1.6, 0, 15.9],
    ['dock-end', 1.6, 0, 19.2],
  ],
  lamps: [
    ['lantern-post', 0.5, DECK, 13.8],
    ['potting-shed', 0.9, BEDS_GROUND, -6.1, 0],
  ],
  things: [
    ['landing-bell', 4, BEDS_GROUND, 10.2, -15],
    ['bloom-pool', 0, BEDS_GROUND, 0],
    bed(48, 1),
    bed(128, 6),
    bed(212, 5),
    bed(254, 0),
    bed(296, 3),
    bed(338, 2),
    ['own-bed', OWN_BED_AT.x, BEDS_GROUND, OWN_BED_AT.z, 45],
    ['ash-barrow', 6.7, BEDS_GROUND, -0.7, 60],
    ['scale-basket', 5.9, BEDS_GROUND, 1.6, 0, 0],
    ['scale-basket', 2.9, BEDS_GROUND, -4.6, 0, 1],
    ['scare-gull', -8.6, BEDS_GROUND, 6.2, 30],
    ['bucket', 2.2, BEDS_GROUND, -4.2, 20],
    ['wall-niche', ...niche(192)],
    ['clinker', -7.6, BEDS_GROUND, 7.8, 40],
    ['clinker', 9.6, BEDS_GROUND, -3, 100],
    ['clinker', -3.6, BEDS_GROUND, -9.8, 10],
    ['log-pile', -10.2, BEDS_GROUND, 1.2, 70],
    ['bench', -2.6, BEDS_GROUND, 10.4, 200],
  ],
  afloat: [
    ['rock', 14.6, -0.3, 5.4, 20, 3, 1.6],
    ['rock', -15.4, -0.3, -5.8, 70, 1, 1.8],
    ['rock', 7, -0.3, -14.4, 0, 0, 1.6],
    ['buoy', 9.6, 0, 15.6],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: [wall, ...edgeWalls(shape.rim as unknown as Outline, [])],
  waters: [],
  pools: [{ habitat: 'bed-pool', y: POOL_WATER, outline: shape.pool as unknown as Outline }],
  blocking: {
    'potting-shed': 0.92,
    'bloom-bed': 0.8,
    'own-bed': 0.86,
    'ash-barrow': 0.8,
    'scale-basket': 0.8,
    'scare-gull': 0.4,
    clinker: 0.6,
  },
  dock: {
    x: 2.6,
    z: 11.2,
    reach: 2.5,
    name: 'Cinderbloom Beds',
    sells: false,
    ferry: true,
    moorings: [
      { x: -3, z: 17.5, turn: 0, length: 6.3, beam: 2.4 },
      { x: 1.6, z: 24.1, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};

/** Where the hollow behind the vines is, on the inner side of the wall, facing the middle. */
function niche(turn: number): [x: number, y: number, z: number, turn: number] {
  const [x, z] = around(turn, WALL - 0.32);
  return [x, BEDS_GROUND + 0.2, z, turn - 180];
}
