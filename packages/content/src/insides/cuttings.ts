/**
 * The maze of the Cuttings, under Mistmere Fen: where peat was dug for longer
 * than anybody remembers, and what was left standing are the banks between. It
 * is laid out in squares, `c` to the right and `r` towards the camera, and every
 * passage between two squares is written down here; wherever there is none a
 * bank of peat stands. The way to the water is the only one with foxfire on it,
 * and there is more of that the nearer one comes.
 */

import type { Row } from '../maps/rows.ts';

const COLUMNS = 9;
const ROWS = 6;
/** From the middle of one square to the next. A bank takes a metre of that. */
const PITCH = 4;

type Cell = readonly [c: number, r: number];
const middle = ([c, r]: Cell): { x: number; z: number } => ({
  x: (c - (COLUMNS - 1) / 2) * PITCH,
  z: (r - (ROWS - 1) / 2) * PITCH,
});

/** The way on, from the foot of the ladder to the edge of the heart. */
const WAY: readonly Cell[] = [
  [1, 5],
  [1, 4],
  [0, 4],
  [0, 3],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [4, 4],
  [4, 3],
  [4, 2],
  [3, 2],
  [3, 1],
  [4, 1],
  [5, 1],
];
/** Everything else, each a walk from square to square that ends somewhere dark. */
const ASIDE: readonly (readonly Cell[])[] = [
  [
    [1, 5],
    [0, 5],
  ],
  [
    [1, 5],
    [2, 5],
  ],
  [
    [1, 3],
    [1, 2],
    [0, 2],
    [0, 1],
    [0, 0],
    [1, 0],
  ],
  [
    [1, 2],
    [2, 2],
    [2, 1],
    [1, 1],
  ],
  [
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 5],
    [6, 5],
    [7, 5],
    [8, 5],
  ],
  [
    [3, 4],
    [3, 3],
  ],
  [
    [4, 4],
    [5, 4],
    [6, 4],
  ],
  [
    [4, 3],
    [5, 3],
    [6, 3],
    [7, 3],
    [7, 4],
    [8, 4],
  ],
  [
    [7, 3],
    [8, 3],
    [8, 2],
    [8, 1],
    [8, 0],
  ],
  [
    [8, 2],
    [7, 2],
  ],
  [
    [6, 3],
    [6, 2],
  ],
  [
    [5, 3],
    [5, 2],
  ],
  [
    [3, 1],
    [3, 0],
    [2, 0],
  ],
  [
    [3, 0],
    [4, 0],
  ],
];
/** The heart: six squares with no banks between them, round the water. */
const inHeart = ([c, r]: Cell): boolean => c >= 5 && c <= 7 && r <= 1;

const keyOf = (a: Cell, b: Cell): string => [a.join(), b.join()].sort().join(' ');
const passages = new Set(
  [WAY, ...ASIDE].flatMap((walk) => walk.slice(1).map((to, i) => keyOf(walk[i] ?? to, to))),
);
const isOpen = (a: Cell, b: Cell): boolean =>
  passages.has(keyOf(a, b)) || (inHeart(a) && inHeart(b));

/** The banks of peat, one for each side of a square that nothing leads through. */
export const CUTTING_BANKS = (floor: number): Row[] => {
  const rows: Row[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLUMNS; c++) {
      const here = middle([c, r]);
      const variant = (c * 5 + r * 3) % 3;
      if (c + 1 < COLUMNS && !isOpen([c, r], [c + 1, r])) {
        rows.push(['peat-bank', here.x + PITCH / 2, floor, here.z, 90, variant]);
      }
      if (r + 1 < ROWS && !isOpen([c, r], [c, r + 1])) {
        rows.push(['peat-bank', here.x, floor, here.z + PITCH / 2, 0, (variant + 1) % 3]);
      }
    }
  }
  return rows;
};

/** From this near foxfire is seen to shine: from the last turn, and not from the one before. */
export const FOXFIRE_WITHIN = 7.5;

/**
 * Foxfire along the way on, at the foot of the banks and more of it with every
 * turn. The page draws it by itself, as it is seen only from near.
 */
export const CUTTING_GLOWS = (floor: number): Row[] =>
  WAY.slice(1).flatMap((cell, i) => {
    const { x, z } = middle(cell);
    const before = middle(WAY[i] ?? cell);
    const [dx, dz] = [(x - before.x) / PITCH, (z - before.z) / PITCH];
    // Beside the middle of each passage, now on one side and now on the other.
    const side = i % 2 === 0 ? 1 : -1;
    const count = 1 + Math.floor(i / 4);
    return Array.from({ length: count }, (_, k): Row => {
      const along = -PITCH / 2 + (k + 0.5) * (PITCH / count) * 0.9;
      const hand = k % 2 === 0 ? side : -side;
      return [
        'foxfire',
        Math.round((x + dx * along - dz * hand * 1.15) * 100) / 100,
        floor,
        Math.round((z + dz * along + dx * hand * 1.15) * 100) / 100,
        (i * 67 + k * 130) % 360,
        (i + k) % 3,
      ];
    });
  });

const spot = (id: string, cell: Cell, dx: number, dz: number) => {
  const { x, z } = middle(cell);
  return { id, x: x + dx, z: z + dz };
};

/** The hooks that a lamp may be left on: at the corners where one has to choose, and at a few where one was wrong. */
export const CUTTING_HOOKS = [
  spot('ladder-foot', [1, 4], 1.05, -1.05),
  spot('first-choice', [1, 3], 1.05, 1.05),
  spot('long-arm', [1, 2], -1.05, -1.05),
  spot('spade', [3, 4], 1.05, -1.05),
  spot('crossing', [4, 3], -1.05, 1.05),
  spot('last-choice', [3, 1], -1.05, 1.05),
  spot('wrong-corner', [6, 3], 1.05, 1.05),
  spot('far-corner', [8, 3], 1.05, 1.05),
  spot('low-passage', [6, 5], 1.05, 1.05),
] as const;

/** Where the great rope is made fast: each at the end of a way that was not the lighter one. */
export const CUTTING_KNOTS = [
  spot('top-corner', [1, 0], 0.9, -0.7),
  spot('low-corner', [8, 5], 0.9, 0.7),
  spot('blind-corner', [8, 4], 0.9, -0.8),
] as const;
