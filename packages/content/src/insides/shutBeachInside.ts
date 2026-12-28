import type { Inside, RoomShape } from '../insideTypes.ts';
import { PLANNED_BELOW } from '../planned.ts';
import { BEACH_BLOCKING, beachIn } from '../summerBeach.ts';
import shapes from './shutBeachInside.json' with { type: 'json' };

/**
 * Where the wrong turn of the Half-Pint comes up (task 5.123.4): a sunny beach out of season.
 * The side tunnel in the Snow says NOT THIS WAY, and it is right: the beach is shut till June.
 * It has no door, as she waits in the shallows. What stands there is the arrangement of
 * `summerBeach.ts` with its shutters down; the outline is in `shutBeachInside.json`, which
 * Blender reads too (`tools/models/summer_beach.py`).
 */
export const SHUT_BEACH = 'shut-beach';
const shape = shapes.rooms[SHUT_BEACH] as unknown as RoomShape;
export const SHUT_SPOTS = shapes.spots;
export const SHUT_SAND = shape.floor;
/** Where one wades out of her, and back. */
export const SHUT_LANDS = { x: 7, z: 2.2, facing: 180 } as const;
const { x, z } = PLANNED_BELOW.find(({ id }) => id === 'shut-till-june-shut') ?? { x: 0, z: 0 };
/** Where it lies, past the edge of the sea. */
export const SHUT_AT = { x, z } as const;

export const SHUT_BEACH_INSIDE: Inside = {
  id: SHUT_BEACH,
  name: 'Shut Till June',
  of: 'half-pint-yard',
  pack: 'shut-beach',
  noWayOut: 'half-pint',
  rooms: [
    {
      id: SHUT_BEACH,
      name: 'Shut Till June',
      shape,
      look: {
        rules: 0xf2dca4,
        breaks: 0x3fb8c8,
        wears: 'the sea, and every shutter',
        light: { color: 0xfff4d8, strength: 1.75 },
        soft: { above: 0xc4ecff, below: 0xe8cc90, strength: 1.35 },
        lampsLit: 0.2,
        // Past the wall it is only sky.
        dark: 0x9adcec,
        underfoot: 'sand',
        motes: [{ colors: [0xffffff, 0xfff0c0, 0xf2dca4], rise: 0.05, every: 1.4, shape: 'plus' }],
        sounds: [
          { effect: 'pintLap', every: [4, 8], at: { x: 0, z: 6 } },
          { effect: 'ropeCreak', every: [15, 30], at: { x: 2, z: -6 } },
        ],
      },
      pools: [
        {
          area: 'half-pint',
          habitat: 'out-of-season',
          pool: 'sea',
          glow: { rim: 0xe8fff4, deep: 0x2c9cb4, light: 0xffffff },
        },
      ],
      things: beachIn('shut', SHUT_SAND),
      blocking: BEACH_BLOCKING,
    },
  ],
  doors: [],
};
