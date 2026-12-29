/**
 * Undersold (tasks 5.72.1 and 5.105): the night market below the harbour of
 * Lanternquay, in two halves joined by a stair. The way in is under an old boat
 * that lies keel up on the sand, from dusk to dawn, for whoever knows the word
 * (`undersold.ts`). The upper row is lit by what it sells, the lower by its
 * pool. The outlines are in `undersoldInsides.json`, which Blender builds the
 * shells from (`tools/models/undersold.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { at, QUAY_PLACES } from '../maps/quayPlaces.ts';
import { LAWN } from '../maps/rows.ts';
import shapes from './undersoldInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of both rows. */
export const MARKET_FLOOR = 1;
const FLOOR = MARKET_FLOOR;
const LANDING = 2.6;
export const MARKET_DOOR = 'under-the-boat';
/** The old boat, on the east side of the market street. */
export const OLD_BOAT = { ...at.oldBoat(), y: LAWN, turn: QUAY_PLACES.oldBoat[2] } as const;

/** Where each stall stands in its row, and which way it faces. */
export const STALL_SPOTS = {
  hooks: { room: 'undersold-upper', x: -5.7, z: -3.4, turn: 0 },
  lamps: { room: 'undersold-upper', x: 0, z: -3.6, turn: 0 },
  hats: { room: 'undersold-upper', x: 5.7, z: -3.4, turn: 0 },
  worms: { room: 'undersold-upper', x: -4.6, z: 1.7, turn: 0 },
  jars: { room: 'undersold-lower', x: 1.9, z: -5.7, turn: 0 },
  floats: { room: 'undersold-lower', x: 6.6, z: -5.5, turn: 0 },
  fish: { room: 'undersold-lower', x: -9.2, z: 3.3, turn: 90 },
  empty: { room: 'undersold-lower', x: 6, z: 2.4, turn: 0 },
} as const;
/** The small door under the landing of the stair, a hand high. */
export const SMALL_DOOR = { x: -8.2, z: -3.36 } as const;

export const UNDERSOLD_INSIDES: readonly Inside[] = [
  {
    id: 'undersold',
    name: 'Undersold',
    of: 'lanternquay',
    pack: 'undersold',
    rooms: [
      {
        id: 'undersold-upper',
        name: 'Undersold, the upper row',
        shape: shapeOf('undersold-upper'),
        look: {
          rules: 0x4a2f52,
          breaks: 0xffc060,
          wears: 'every lamp on every stall, all of them for sale',
          light: { color: 0xf0d8ff, strength: 0.85 },
          soft: { above: 0x8a6aa0, below: 0x7a4a50, strength: 1.3 },
          lamps: 0xffb860,
          lampsLit: 0.5,
          dark: 0x0d0812,
          motes: [{ colors: [0xffe9c4, 0xffc060, 0x9a6a5a], rise: 0.22, every: 2.2, shape: 'dot' }],
          sounds: [
            { effect: 'ropeCreak', every: [18, 36], at: { x: -9, z: 1.4 } },
            { effect: 'drip', every: [9, 18] },
          ],
        },
        things: [
          ['market-stall-low', STALL_SPOTS.hooks.x, FLOOR, STALL_SPOTS.hooks.z, 0, 0],
          ['market-stall-low', STALL_SPOTS.lamps.x, FLOOR, STALL_SPOTS.lamps.z, 0, 1],
          ['market-stall-low', STALL_SPOTS.hats.x, FLOOR, STALL_SPOTS.hats.z, 0, 2],
          ['market-barrow', STALL_SPOTS.worms.x, FLOOR, STALL_SPOTS.worms.z, 0],
          ['sign-hook', STALL_SPOTS.hooks.x, FLOOR, STALL_SPOTS.hooks.z, 0],
          ['sign-candle', STALL_SPOTS.lamps.x, FLOOR, STALL_SPOTS.lamps.z, 0],
          ['sign-hat', STALL_SPOTS.hats.x, FLOOR, STALL_SPOTS.hats.z, 0],
          ['sign-worm', STALL_SPOTS.worms.x, FLOOR, STALL_SPOTS.worms.z, 0],
          ['market-lamps', -2.85, FLOOR, -5.1, 0, 0],
          ['market-lamps', 2.85, FLOOR, -5.1, 0, 1],
          ['market-shopper', 2.6, FLOOR, -1.4, 200, 0],
          ['market-shopper', 6.9, FLOOR, 2.9, -130, 1],
          ['market-shopper', 7.7, FLOOR, 2.2, 40, 2],
          ['market-crates', 3.6, FLOOR, 4.2, 12, 0],
          ['market-crates', -8.2, FLOOR, -1.6, -100, 1],
          ['hat-stand', 8.1, FLOOR, -2.9, 20],
          ['market-cat', 3.4, FLOOR + 0.94, 4.1, -30],
          ['market-mat', -8.5, FLOOR, 1.4, 90],
          // The way down is in a wall that the first camera leaves out: its light on the floor shows it.
          ['stair-light', 9.5, FLOOR, 0.4, -90],
        ],
        hung: [
          ['market-ladder', -9.6, FLOOR, 1.4, 90],
          ['market-arch', 9.6, FLOOR, 0.4, -90],
        ],
        blocking: {
          'market-stall-low': 1,
          'market-barrow': 0.95,
          'hat-stand': 0.6,
          'market-shopper': 0.7,
          'market-crates': 0.9,
        },
      },
      {
        id: 'undersold-lower',
        name: 'Undersold, the lower row',
        shape: shapeOf('undersold-lower'),
        look: {
          rules: 0x26305e,
          breaks: 0xff9a7a,
          wears: 'the pool, and the coins on every step down to it',
          light: { color: 0xd0dcff, strength: 0.8 },
          soft: { above: 0x6474b4, below: 0x94584c, strength: 1.5 },
          lamps: 0xff9a7a,
          lampsLit: 0.45,
          dark: 0x070a18,
          motes: [
            {
              colors: [0xfff0d8, 0xffb088, 0xb05a5a],
              rise: 0.4,
              every: 3,
              shape: 'dot',
              from: { x: -2.6, y: 0.9, z: 1.8, within: 2.8 },
            },
          ],
          sounds: [
            { effect: 'drip', every: [5, 11], at: { x: -2.6, z: 1.8 } },
            { effect: 'ropeCreak', every: [20, 40] },
          ],
        },
        pools: [
          {
            area: 'undersold',
            habitat: 'coin-pool',
            pool: 'coins',
            glow: { rim: 0xffd0b0, deep: 0x8a3a5a, light: 0xfff0e0 },
            shines: [
              { x: -2.6, y: 1.6, z: -2.6 },
              { x: 2.2, y: 1.6, z: 0.4 },
              { x: -7.4, y: 1.6, z: 1.8 },
              { x: -2.6, y: 1.6, z: 6 },
            ],
          },
        ],
        walkways: [['market-flight', -5.4, FLOOR, -5.5, 90]],
        walls: [
          [
            [-5.4, -4.4],
            [-2.3, -4.4],
          ],
          [
            [-5.4, -6.6],
            [-2.3, -6.6],
          ],
        ],
        things: [
          ['market-stall-low', STALL_SPOTS.jars.x, FLOOR, STALL_SPOTS.jars.z, 0, 3],
          ['market-stall-low', STALL_SPOTS.floats.x, FLOOR, STALL_SPOTS.floats.z, 0, 4],
          ['market-stall-low', STALL_SPOTS.fish.x, FLOOR, STALL_SPOTS.fish.z, 90, 5],
          // Kept for somebody who haggles, and has not come yet.
          ['market-stall-shut', STALL_SPOTS.empty.x, FLOOR, STALL_SPOTS.empty.z, 0],
          ['sign-jar', STALL_SPOTS.jars.x, FLOOR, STALL_SPOTS.jars.z, 0],
          ['sign-float', STALL_SPOTS.floats.x, FLOOR, STALL_SPOTS.floats.z, 0],
          ['sign-bones', STALL_SPOTS.fish.x, FLOOR, STALL_SPOTS.fish.z, 90],
          ['small-door', SMALL_DOOR.x, FLOOR, SMALL_DOOR.z, 0],
          ['pool-kerb', -2.6, FLOOR, 1.8, 0],
          ['market-lamps', -10.65, FLOOR, -0.7, 90, 2],
          ['market-shopper', 3.7, FLOOR, -2.9, 170, 2],
          ['market-shopper', 2.6, FLOOR, 5.6, -120, 0],
          ['market-shopper', 8.6, FLOOR, -0.6, -140, 1],
          ['market-crates', 9.6, FLOOR, 1.6, 80, 0],
          ['market-crates', -5.6, FLOOR, 6.6, -14, 0],
          ['market-mat', -9.7, LANDING, -4.6, 90],
        ],
        hung: [['market-arch', -11, LANDING, -4.6, 90]],
        blocking: {
          'market-stall-low': 1,
          'market-stall-shut': 1,
          'market-shopper': 0.7,
          'market-crates': 0.9,
        },
      },
    ],
    doors: [
      {
        id: MARKET_DOOR,
        kind: 'ladder',
        opens: { time: ['dusk', 'night'], word: true },
        shut: 'An old boat, keel up. There is nothing under it but sand. It looks as if it slept badly.',
        a: {
          x: OLD_BOAT.x - 0.3,
          z: OLD_BOAT.z - 1.3,
          reach: 1.7,
          label: 'Knock on the boat',
          stand: { x: OLD_BOAT.x - 0.6, z: OLD_BOAT.z - 1.4, facing: 180 },
        },
        b: {
          room: 'undersold-upper',
          x: -8.6,
          z: 1.4,
          reach: 1.1,
          label: 'Up to the harbour',
          stand: { x: -7.6, z: 1.4, facing: 90 },
        },
      },
      {
        id: 'market-stair',
        kind: 'stairs',
        a: {
          room: 'undersold-upper',
          x: 9.1,
          z: 0.4,
          reach: 0.75,
          label: 'Down to the lower row',
          stand: { x: 7.8, z: 0.4, facing: -90 },
        },
        b: {
          room: 'undersold-lower',
          x: -10.4,
          z: -4.6,
          reach: 0.7,
          label: 'Up to the upper row',
          stand: { x: -9, z: -4.9, facing: 90 },
        },
      },
    ],
  },
];
