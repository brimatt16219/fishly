import { edgeWalls } from '../maps/edges.ts';
import { DECK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './openPalm.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

/** The flat of the hand over the sea, the water in its hollow, and the knuckles the fingers turn on. */
export const PALM = { top: 0.72, water: 0.77, knuckles: 0.95 } as const;

/**
 * The fingers and the thumb, which the page moves (`apps/client/src/isles/Hand.ts`):
 * where each is joined to the palm, its size, and which way it lies when the
 * hand is open, in degrees. They close over the hollow and never come down
 * where anybody stands, so nothing of the walk map changes with them.
 */
export const FINGERS: readonly { id: string; x: number; z: number; size: number; turn: number }[] =
  shape.fingers;

/** The foot of a finger, which nobody walks through. */
const foot = ({ x, z, size }: (typeof FINGERS)[number]): Corner[] =>
  Array.from({ length: 8 }, (_, i): Corner => {
    const angle = ((i + 0.5) / 8) * Math.PI * 2;
    return [x + Math.cos(angle) * 0.95 * size, z + Math.sin(angle) * 0.95 * size];
  });

/**
 * The Open Palm: a giant's stone hand lying open on the sea, nearest of all to
 * home, with clear water in the hollow of it. At dusk its fingers slowly close
 * and at dawn they open (`isles.ts`). Whoever stays sits in a lit cave of a
 * fist, where other fish rise. The side towards the wrist stays open always.
 */
export const OPEN_PALM: PlaceData = {
  sea: {
    id: 'open-palm',
    name: 'The Open Palm',
    note: 'A stone hand that closes at dusk. Stay in it, and other fish rise.',
    x: 146,
    z: 34,
    radius: 18,
  },
  area: 'near-isles',
  shore: [['isle-open-palm', 0, 0, 0]],
  walkways: [
    ['dock-straight', -1.5, 0, 8.8],
    ['dock-end', -1.5, 0, 12.1],
  ],
  lamps: [
    ['lantern-post', -2.6, DECK, 9.6],
    ['moon-moss', -6.5, PALM.top, 1.5, 30, 0],
    ['moon-moss', 1.5, PALM.top, -6.6, 200, 1],
    ['moon-moss', -4.6, PALM.top, -4.6, 90, 0],
  ],
  things: [
    ['landing-bell', 2.3, PALM.top, 7, -10],
    ['palm-seat', 3.3, PALM.top, 3, 225],
    ['palm-tree', 7.1, PALM.top, 3, 20],
    ['palm-moss', -5.4, PALM.top, 3.9, 0, 0],
    ['palm-moss', 6.9, PALM.top, -1.6, 70, 1],
    ['palm-moss', 3.4, PALM.top, -5.4, 140, 0],
    ['palm-moss', -2.4, PALM.top, 5.6, 200, 1],
    ['palm-moss', 6.6, PALM.top, 6.4, 30, 0],
    ['palm-nest', -7.4, PALM.top, -2, 0],
    ['gull', 0.6, PALM.top, 4.6, 40],
    ['gull', 7.6, PALM.top, 0.4, -60],
  ],
  afloat: [
    // What the tips of the open fingers lie on, which boats keep off.
    ['rock', -14.6, -0.35, -5.4, 0, 3, 1.4],
    ['rock', -12.2, -0.35, -10.2, 80, 1, 1.5],
    ['rock', -8.2, -0.35, -13.4, 40, 0, 1.4],
    ['rock', 14.6, -0.35, -7.4, 20, 2, 1.3],
    ['buoy', 13.6, 0, 6.4],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: [
    ...edgeWalls(shape.hollow as unknown as Outline, []),
    ...FINGERS.flatMap((finger) => edgeWalls(foot(finger), [])),
  ],
  waters: [],
  pools: [{ habitat: 'hollow', y: PALM.water, outline: shape.hollow as unknown as Outline }],
  blocking: {
    'palm-seat': 0.9,
    'palm-tree': 0.25,
    'palm-moss': 0.5,
    'palm-nest': 0.8,
    'moon-moss': 0.6,
  },
  dock: {
    x: 0.7,
    z: 6.7,
    reach: 2.4,
    name: 'The Open Palm',
    sells: false,
    ferry: true,
    moorings: [
      { x: -6.1, z: 10.4, turn: 0, length: 6.3, beam: 2.4 },
      { x: -1.5, z: 17, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
