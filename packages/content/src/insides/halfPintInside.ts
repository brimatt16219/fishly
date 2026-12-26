import type { Inside, RoomShape } from '../insideTypes.ts';
import shapes from './halfPintInside.json' with { type: 'json' };

/**
 * The hall of hoarded gold under the Snow (task 5.71.2), behind a grate, which
 * belongs to a very small crab. No door of it leads anywhere: one comes in by the
 * Half-Pint, which waits in its pool, and goes out by her (`halfPint.ts`). The
 * outline is in `halfPintInside.json`, which Blender builds the shell from
 * (`tools/models/place_half_pint_inside.py`).
 */
export const SMALL_CHANGE_HALL = 'small-change-hall';
const shape = shapes.rooms[SMALL_CHANGE_HALL] as unknown as RoomShape;
export const HALL_FLOOR = shape.floor;
const FLOOR = HALL_FLOOR;

/** The middle of the pool that she lies in, round the hall's middle. */
export const HALL_POOL = { x: 0, z: 6.9 } as const;

export const HALF_PINT_INSIDE: Inside = {
  id: 'small-change',
  name: 'The Hall of Small Change',
  of: 'half-pint-yard',
  pack: 'half-pint',
  noWayOut: 'half-pint',
  rooms: [
    {
      id: SMALL_CHANGE_HALL,
      name: 'The Hall of Small Change',
      shape,
      look: {
        rules: 0x3c4c74,
        breaks: 0xffd060,
        wears: 'every coin of it, and the lamp on his desk',
        light: { color: 0xffeccc, strength: 1.1 },
        soft: { above: 0xa8a0c0, below: 0x6c5c50, strength: 1.35 },
        lamps: 0xffc864,
        lampsLit: 0.7,
        dark: 0x080c1a,
        underfoot: 'stone',
        motes: [{ colors: [0xfff8d8, 0xffd060, 0xb08030], rise: 0.05, every: 2, shape: 'plus' }],
        sounds: [
          { effect: 'drip', every: [8, 17] },
          { effect: 'pintCoin', every: [5, 13], at: { x: 0, z: -3 } },
        ],
      },
      pools: [
        {
          area: 'half-pint',
          habitat: 'the-snow',
          pool: 'berth',
          glow: { rim: 0xc4dcf8, deep: 0x1c3054, light: 0xffffff },
          shines: [{ x: 0, y: 1.6, z: 6.6 }],
        },
      ],
      things: [
        ['hoard-desk', 0, FLOOR, -2.6, 0],
        ['hoard-lamp', 1.5, FLOOR, -3.2, 0],
        ['hoard-heap', -5.6, FLOOR, -4.4, 20, 0],
        ['hoard-heap', 5.4, FLOOR, -5, 150, 1],
        ['hoard-heap', -7.2, FLOOR, 1.2, 80, 1],
        ['hoard-heap', 7.4, FLOOR, 2, 210, 0],
        ['hoard-chest', -4, FLOOR, 1.6, 65, 0],
        ['hoard-chest', 4.4, FLOOR, 2.4, -60, 1],
        ['hoard-spoons', -2.9, FLOOR, -5.4, 10],
        ['hoard-shelf', 2.4, FLOOR, -6, 0],
      ],
      hung: [
        ['hoard-grate', 0, FLOOR, 9.2, 180],
        ['hoard-clock', -7.5, FLOOR + 2.6, -5.4, 45],
      ],
      blocking: {
        'hoard-desk': 0.9,
        'hoard-lamp': 0.6,
        'hoard-heap': 0.8,
        'hoard-chest': 0.9,
        'hoard-spoons': 0.8,
        'hoard-shelf': 0.95,
      },
    },
  ],
  doors: [],
};
