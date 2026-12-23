import type { Corner, SeaPlace } from '../types.ts';
import type { PlaceData } from './types.ts';

/** The boards one stands on, and the hull the water lies in: from -x to +x, and from the far side to the near one. */
export const HOLD = {
  floor: 0.5,
  boards: { from: -8.6, to: 8, edge: 1.7, near: 5.2 },
  hull: { from: -10.6, to: 9.4, far: -6 },
  /** The foot of the ladder, and the open hatch it leads up to. */
  ladder: { x: 1.6, z: 2.5 },
  hatch: { x: 1.6, y: 5.2, z: -0.4, half: 0.95 },
} as const;
const { boards, hull } = HOLD;
/** How far the dark goes on round it, past any picture. */
const ROCK_TO = 40;

const box = (x0: number, z0: number, x1: number, z1: number): Corner[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/**
 * The Low Hold, inside the wreck at Brokenback Reef. It lies past the edge of
 * the sea, where nobody can sail and no chart shows it: the only way in is the
 * hatch in the wreck's deck, and the only way out the ladder (`hold.ts`).
 */
export const LOW_HOLD_AT: SeaPlace = {
  id: 'low-hold',
  name: 'The Low Hold',
  note: 'The flooded inside of the wreck at Brokenback Reef.',
  x: 0,
  z: 1700,
  radius: 40,
};

export const LOW_HOLD: Omit<PlaceData, 'dock'> = {
  sea: LOW_HOLD_AT,
  area: 'far-isles',
  shore: [['isle-low-hold', 0, 0, 0]],
  things: [
    ['isle-low-hold-hull', 0, 0, 0],
    ['hold-ladder', HOLD.ladder.x, HOLD.floor, HOLD.ladder.z],
    ['hold-cargo', -7.4, HOLD.floor, 3.9, 8, 0],
    ['hold-cargo', 6.6, HOLD.floor, 3.8, -6, 1],
    ['hold-table', -3.4, HOLD.floor, 4.2, 4],
    ['hold-figurehead', -6.9, 0, -3.6, 62],
    ['hold-adrift', 4.6, 0, -3.8, 20, 0],
    ['hold-adrift', -2.4, 0, -4.6, 140, 1],
    ['hold-hammock', 5.4, 1.64, -5.1],
    ['hold-hammock', -3.6, 1.64, -5.1],
  ],
  land: {
    'boards-below': box(boards.from, boards.edge, boards.to, boards.near),
    'rock-near': box(-ROCK_TO, boards.near, ROCK_TO, ROCK_TO),
    'rock-far': box(-ROCK_TO, -ROCK_TO, ROCK_TO, hull.far),
    'rock-left': box(-ROCK_TO, hull.far, hull.from, boards.near),
    'rock-right': box(hull.to, hull.far, ROCK_TO, boards.near),
  },
  // Round the boards on every side but the water's, which nobody steps into.
  walls: [
    [
      [boards.from, boards.edge],
      [boards.from, boards.near],
      [boards.to, boards.near],
      [boards.to, boards.edge],
      [boards.from, boards.edge],
    ],
  ],
  waters: [
    {
      habitat: 'dark-hold',
      outline: box(hull.from, hull.far, hull.to, boards.near),
    },
  ],
  blocking: {
    'hold-ladder': 0.6,
    'hold-cargo': 0.95,
    'hold-table': 0.9,
  },
};
