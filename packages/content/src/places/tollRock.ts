import { edgeWalls } from '../maps/edges.ts';
import { LAWN } from '../maps/rows.ts';
import type { AreaId, Corner } from '../types.ts';
import { TOLL_AT } from './lateAt.ts';
import shape from './tollRock.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

const outer = shape.outer as unknown as readonly Corner[];
const to = (value: number): number => Math.round(value * 100) / 100;
const round = (x: number, z: number, radius: number): Corner[] =>
  Array.from({ length: 14 }, (_, i): Corner => {
    const angle = (i / 14) * Math.PI * 2;
    return [to(x + radius * Math.cos(angle)), to(z + radius * Math.sin(angle))];
  });

/** How wide a pool is, half of it, and how high its water lies. */
export const TOLL_POOL = { radius: shape.pool, water: 0.66 } as const;
export type TollDoorId = 'red' | 'yellow' | 'blue' | 'green' | 'white';
/** The five doors round the place's own middle, in the order of their models. */
export const TOLL_DOORS = shape.doors as readonly { id: TollDoorId; x: number; z: number }[];
/** Whose sea lies behind each. */
export const TOLL_SEAS: Readonly<Record<TollDoorId, { area: AreaId; habitat: string }>> = {
  red: { area: 'emberjaw-caldera', habitat: 'warm-shore' },
  yellow: { area: 'lashings', habitat: 'dregs' },
  blue: { area: 'coral-steps', habitat: 'drop-off' },
  green: { area: 'mistmere-fen', habitat: 'drowned-lanes' },
  white: { area: 'frostspire-reach', habitat: 'floe-water' },
};
/** The troll's face, and where one stands before its mouth. */
export const TOLL_FACE = { x: -8.6, z: -8.6, mouth: { x: -5.4, z: -5.4 } } as const;

const POOLS = TOLL_DOORS.map(({ id, x, z }) => ({
  ...TOLL_SEAS[id],
  y: TOLL_POOL.water,
  outline: round(x, z, TOLL_POOL.radius),
}));

/**
 * The Toll Rock: a rock with a troll's face, and five round doors let into the ground about
 * it, each painted another colour. It names a fish for each, and whoever pays has that door
 * down for ten minutes (`latePlaces.ts`). Behind every one is somebody else's sea.
 */
export const TOLL_ROCK: PlaceData = {
  sea: {
    id: 'toll-rock',
    name: 'The Toll Rock',
    note: 'It names a fish. Pay it, and one of five doors goes down.',
    ...TOLL_AT,
    radius: 24,
  },
  area: 'late-isles',
  shore: [['isle-toll-rock', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 17.2],
    ['dock-end', 0, 0, 20.5],
  ],
  lamps: [
    ['toll-torch', -8.7, LAWN, -4.4],
    ['toll-torch', -4.4, LAWN, -8.7],
    ['toll-torch', 2.2, LAWN, 14],
  ],
  things: [
    ['toll-face', TOLL_FACE.x, LAWN, TOLL_FACE.z, 45],
    ['toll-sign', 3.4, LAWN, 11.6, 30],
    ['toll-bones', 9.6, LAWN, 3.6, 20, 0],
    ['toll-bones', 4.6, LAWN, -12.4, 100, 1],
    ['toll-bones', -12, LAWN, 4.6, 200, 1],
    ['toll-bones', 11.6, LAWN, -1.4, 70, 0],
  ],
  land: { rock: outer },
  walls: [
    ...edgeWalls(outer, [{ x: 0, z: 15.6, width: 2.7, depth: 2 }]),
    ...POOLS.flatMap(({ outline }) => edgeWalls(outline, [])),
  ],
  waters: [],
  pools: POOLS,
  blocking: {
    'toll-face': 0.92,
    'toll-sign': 0.6,
    'toll-bones': 0.8,
    'toll-torch': 0.5,
  },
  dock: {
    x: 0,
    z: 20,
    reach: 2.6,
    name: 'The Toll Rock',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 19, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 25.5, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
