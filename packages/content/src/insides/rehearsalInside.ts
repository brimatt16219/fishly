/**
 * The Rehearsal (task 5.26), one stair under the Nave: a small brass room with three pipes
 * before a pool. Upstairs the city says which voice is loud, and here whoever stands at the
 * pipes does (`undertow.ts`). It is a room of the drowned city (`choirInsides.ts`). Its
 * outline is in `rehearsalInside.json`, which Blender reads too (tools/models/place_rehearsal.py).
 */

import type { InsideDoor, InsideRoom, RoomLook, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import type { Note } from '../undertowTypes.ts';
import shapes from './rehearsalInside.json' with { type: 'json' };

const SHAPE = shapes.rooms['choir-rehearsal'];
const Y = SHAPE.floor;
export const REHEARSAL_FLOOR = Y;

export const REHEARSAL_PIPES: readonly { note: Note; x: number; z: number }[] = [
  { note: 'low', x: -3.6, z: 1.2 },
  { note: 'middle', x: 0, z: 1.2 },
  { note: 'high', x: 3.6, z: 1.2 },
];
/** The stair in the aisle of the Nave. */
const STAIR = { x: -7.6, z: 14.4 } as const;
export const REHEARSAL_HEAD: Row = ['reh-stair', STAIR.x, 2.05, STAIR.z, 90];

export const rehearsalRoom = (look: RoomLook): InsideRoom => ({
  id: 'choir-rehearsal',
  name: 'The Rehearsal',
  shape: SHAPE as unknown as RoomShape,
  look: {
    ...look,
    rules: 0xa8743c,
    breaks: 0x5cb0d8,
    wears: 'the pool, and whatever the pool has lit',
    light: { color: 0xffe8c0, strength: 1.3 },
    soft: { above: 0xd8b078, below: 0x5c4838, strength: 1.4 },
    dark: 0x1c120c,
  },
  pools: [
    {
      area: 'undertow',
      habitat: 'rehearsal',
      pool: 'font',
      glow: { rim: 0x9cdcf0, deep: 0x2c6c94, light: 0x7cc0dc },
      shines: [
        { x: -5, y: 1.6, z: -4 },
        { x: 5, y: 1.6, z: -4 },
        { x: 0, y: 1.6, z: 0 },
      ],
    },
  ],
  things: [
    ...REHEARSAL_PIPES.map(({ x, z }, i): Row => ['reh-pipe', x, Y, z, 0, i]),
    ['reh-stair-foot', 0, Y, 8, 180],
    ['reh-stand', -8.4, Y, 2.6, 60],
    ['reh-stand', 8.6, Y, 1.6, -60],
    ['reh-stand', 7.4, Y, 5.4, -110],
    ['reh-chairs', -7.4, Y, 5.8, 130],
    ['reh-lamp', -9.6, Y, -2.2, 0],
    ['reh-lamp', 9.6, Y, -2.2, 0],
    ['reh-lamp', -4.4, Y, 7.6, 0],
    ['reh-lamp', 4.4, Y, 7.6, 0],
  ],
  // Scratched into the wall by somebody who had to stand in the corner: five notes.
  hung: [['reh-scratches', 5.2, Y + 1.5, -10, 0]],
  blocking: { 'reh-pipe': 0.55, 'reh-stand': 0.8, 'reh-chairs': 0.9, 'reh-stair-foot': 0.7 },
});

export const REHEARSAL_DOOR: InsideDoor = {
  id: 'choir-rehearsal-stair',
  kind: 'ladder',
  a: {
    room: 'choir-nave',
    ...STAIR,
    reach: 1.8,
    label: 'Down to the Rehearsal',
    stand: { x: STAIR.x + 2.6, z: STAIR.z - 0.6, facing: 100 },
  },
  b: {
    room: 'choir-rehearsal',
    x: 0,
    z: 7,
    reach: 1.5,
    label: 'Up to the Nave',
    stand: { x: 0, z: 4.6, facing: 180 },
  },
};
