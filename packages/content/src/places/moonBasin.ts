import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { MOON_AT } from './lateAt.ts';
import shape from './moonBasin.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];
const pan = shape.pan as unknown as readonly Corner[];

/** How far the water reaches from the middle, how high it stands at night, and the floor under it. */
export const MOON_PAN = { radius: shape.radius, water: 1.02, floor: 0.9 } as const;
/** Where the days are told. */
export const MOON_BOARD = { x: -6.6, z: 7.4 } as const;

/**
 * The Moon Basin: a bowl of silver on a dark hill. After dark there is water in it, and
 * tonight's moon lies in the water; by day it is empty and one walks about in it. In the
 * middle is a round door (`insides/moonInside.ts`). The water comes and goes, so the page
 * draws it (`apps/client/src/smallPlaces/MoonShow.ts`); it has no wall about it and is waded in.
 */
export const MOON_BASIN: PlaceData = {
  sea: {
    id: 'moon-basin',
    name: 'The Moon Basin',
    note: "Tonight's moon is really in the water. Eight nights, eight moons.",
    ...MOON_AT,
    radius: 22,
  },
  area: 'late-isles',
  shore: [['isle-moon-basin', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 15.4],
    ['dock-end', 0, 0, 18.7],
  ],
  lamps: [
    ['basin-lamp', 2.2, LAWN, 12.4],
    ['basin-lamp', -10.4, LAWN, 1.2],
    ['basin-lamp', 10.2, LAWN, 1.6],
  ],
  things: [
    ['moon-door', 0, MOON_PAN.floor, 0, 0],
    ['moon-board', MOON_BOARD.x, LAWN, MOON_BOARD.z, 35],
    ['moon-stone', -9.4, LAWN, -6.2, 20, 0],
    ['moon-stone', -5.2, LAWN, -9.8, 70, 1],
    ['moon-stone', 0.4, LAWN, -11, 0, 2],
    ['moon-stone', 6, LAWN, -9.4, 140, 0],
    ['moon-stone', 9.8, LAWN, -5.4, 200, 1],
    ['moon-stone', -11.4, LAWN, -2.4, 110, 2],
    ['moon-ladder', 8.6, LAWN, 5.8, -30],
  ],
  land: { hill: outer },
  walls: [...edgeWalls(outer, [{ x: 0, z: 13.8, width: 2.7, depth: 2 }])],
  waters: [],
  pools: [{ habitat: 'moon-none', y: MOON_PAN.water, outline: pan, comesAndGoes: true }],
  blocking: {
    'moon-board': 0.9,
    'moon-stone': 0.85,
    'moon-ladder': 0.6,
    'basin-lamp': 0.5,
  },
  dock: {
    x: 0,
    z: 18.2,
    reach: 2.6,
    name: 'The Moon Basin',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 17.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 23.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
