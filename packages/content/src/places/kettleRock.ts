import { edgeWalls, postWall, sideWalls } from '../maps/edges.ts';
import { DECK, ROCK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './kettleRock.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

type Outline = readonly Corner[];

const rim = shape.rim as unknown as Outline;
const pool = shape.pool as unknown as Outline;

/** The ledge round the pool, and the water in it. */
export const KETTLE = { x: shape.kettle.x, z: shape.kettle.z, ledge: 1.5, water: 1.36 } as const;
/** The steps up to the ledge, on the side a boat lands: where they lead in, and how long they are. */
const STEPS = { x: KETTLE.x, top: KETTLE.z + 6.1, width: 2.2, run: 1.8 } as const;
/** How far along x and along z each foot of the handle stands from the middle. The page stands it there (`Kettle.ts`). */
const HANDLE = 4.85;

/**
 * Kettle Rock: a kettle of black stone as wide as a house, half sunk in the
 * sea, with a spout, a handle and a lid laid by. The pool in it whistles and
 * then boils at every third hour (`isles.ts`), and other fish bite in the boil.
 * Berrin Hobday, who was a smith, lives beside it and gives the first
 * heat-proof rod.
 */
export const KETTLE_ROCK: PlaceData = {
  sea: {
    id: 'kettle-rock',
    name: 'Kettle Rock',
    note: 'A pool that whistles, then boils. A smith there has a rod that nothing burns.',
    x: 62,
    z: -186,
    radius: 20,
  },
  area: 'near-isles',
  shore: [['isle-kettle-rock', 0, 0, 0]],
  cliffs: [['isle-kettle-body', KETTLE.x, ROCK, KETTLE.z]],
  walkways: [
    ['dock-straight', 3, 0, 8.6],
    ['dock-straight', 3, 0, 11.6],
    ['dock-end', 3, 0, 14.9],
    ['kettle-steps', STEPS.x, ROCK, STEPS.top],
  ],
  lamps: [
    ['lantern-post', 1.9, DECK, 10.6],
    ['smith-hut', -9, ROCK, 0.4, 45],
    ['lantern-post', 6.2, ROCK, 5],
  ],
  things: [
    ['landing-bell', 7.6, ROCK, 4.4, -20],
    ['kettle-spout', KETTLE.x + 5.75, ROCK, KETTLE.z - 2.1, 110],
    ['kettle-lid', 8.6, ROCK, 0.6, 60],
    ['cold-forge', -11.4, ROCK, 2.9, 45],
    ['anvil-table', -8.6, ROCK, 5.2, 20],
    ['tea-crate', -10.4, ROCK, 5.4, -30],
    ['barrel', -7, ROCK, -2.2],
    ['log-pile', -11, ROCK, -3.2, 60],
    ['geranium-pot', -6.3, ROCK, 0.4, 0, 0],
    ['geranium-pot', -2, ROCK, 6.3, 0, 1],
    ['geranium-pot', 0.1, ROCK, 5.1, 0, 2],
    ['geranium-pot', 2.9, ROCK, 5.1, 0, 0],
    ['black-stones', -11.8, ROCK, -5.4, 0, 0],
    ['black-stones', -4.4, ROCK, -9, 120, 1],
    ['black-stones', 4.6, ROCK, -11, 40, 0],
    ['black-stones', -4.6, ROCK, 6.9, 200, 1],
    ['gull', 9.6, ROCK, 1.8, -40],
  ],
  afloat: [
    ['rock', -16.2, -0.3, 4.4, 0, 3, 1.6],
    ['rock', 14.8, -0.3, -9.6, 80, 1, 1.8],
    ['rock', -9.4, -0.3, -13.2, 30, 2, 1.6],
    ['buoy', 11.4, 0, 12.4],
  ],
  land: shape.land as unknown as Readonly<Record<string, Outline>>,
  walls: [
    ...edgeWalls(rim, [{ x: STEPS.x, z: STEPS.top, width: STEPS.width, depth: 1.6 }]),
    ...edgeWalls(pool, []),
    ...sideWalls(
      { x: STEPS.x, z: STEPS.top + STEPS.run / 2, width: STEPS.width, depth: STEPS.run },
      'z',
    ),
    // The feet of the handle. Between them one walks under it.
    postWall(KETTLE.x + HANDLE, KETTLE.z - HANDLE, 0.6),
    postWall(KETTLE.x - HANDLE, KETTLE.z + HANDLE, 0.6),
  ],
  waters: [],
  pools: [{ habitat: 'kettle', y: KETTLE.water, outline: pool }],
  terraces: [{ y: KETTLE.ledge, outline: rim }],
  blocking: {
    'smith-hut': 0.95,
    'cold-forge': 0.95,
    'anvil-table': 0.9,
    'tea-crate': 0.9,
    'kettle-lid': 0.8,
    'kettle-spout': 0.8,
    'black-stones': 0.7,
    'geranium-pot': 0.8,
  },
  dock: {
    x: 5.4,
    z: 5.8,
    reach: 2.4,
    name: 'Kettle Rock',
    sells: false,
    ferry: true,
    moorings: [
      { x: -1.6, z: 13.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 3, z: 19.8, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
