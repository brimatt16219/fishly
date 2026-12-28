/**
 * Brushwork Cove (task 5.16): a beach of chalk with string squares, spoons, a long table and a
 * careful old scholar. Bones are brushed free and laid out, and at night the animal swims
 * (`src/brushwork.ts`). Its outlines are in `brushworkCove.json`, which Blender reads too
 * (tools/models/place_brushwork_cove.py).
 */

import { edgeWalls } from '../maps/edges.ts';
import { DECK, LAWN, type Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shape from './brushworkCove.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const BRUSHWORK_AT = { x: -500, z: 400 } as const;
export const BRUSHWORK_SHAPE = shape;

const land = shape.land as unknown as readonly Corner[];

const THINGS: readonly Row[] = [
  ['touch-brush-pot', -15.9, LAWN, -8, 0],
  ['cove-table', shape.table.x, LAWN, shape.table.z, 0],
  ...shape.squares.map(({ x, z }, i): Row => ['cove-square', x, LAWN, z, 0, i % 2]),
  ['cove-shed', 12.4, LAWN, 7.4, -40],
  ['cove-spoons', -8.4, LAWN, 9.6, 25],
  ['cove-crate', 8.6, LAWN, 11.2, -15],
  ['cove-crate', -16.2, LAWN, 2.8, 40],
  ['cove-chalk', -17, LAWN, -4.4, 20, 0],
  ['cove-chalk', 17, LAWN, -4.2, -30, 1],
  ['cove-chalk', -11.6, LAWN, 11.4, 70, 1],
];

export const BRUSHWORK_COVE: PlaceData = {
  sea: {
    id: 'brushwork-cove',
    name: 'Brushwork Cove',
    note: 'Lay the bones as you think they went. What you have made swims here at night.',
    ...BRUSHWORK_AT,
    radius: 28,
  },
  area: 'far-isles',
  shore: [['isle-brushwork-cove', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 17.3],
    ['dock-end', 0, 0, 20.6],
  ],
  lamps: [
    ['lantern-post', 1.2, DECK, 20.3],
    ['cove-lamp', -4.9, LAWN, 6.8],
    ['cove-lamp', 4.9, LAWN, 6.8],
    ['cove-lamp', -10.6, LAWN, -4.4],
    ['cove-lamp', 10.6, LAWN, -4.4],
  ],
  things: THINGS,
  land: { ring: land },
  walls: edgeWalls(land, [{ x: 0, z: 15, width: 2.7, depth: 2 }]),
  waters: [{ habitat: 'chalk-cove', outline: shape.cove as unknown as readonly Corner[] }],
  blocking: {
    'touch-brush-pot': 0.9,
    'cove-table': 0.9,
    'cove-shed': 0.86,
    'cove-spoons': 0.7,
    'cove-crate': 0.8,
    'cove-chalk': 0.8,
    'cove-lamp': 0.5,
  },
  dock: {
    x: 0,
    z: 20.1,
    reach: 2.6,
    name: 'Brushwork Cove',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 19.1, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 25.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
