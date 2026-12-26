/**
 * The rooms in the Swallow (task 5.70.1), the inn in a whale: the porch behind her
 * baleen, where boats lie; the parlour, with wallpaper between the ribs; the belly
 * with its pool; the heart; and the ladder up her blowhole. No door of them leads out
 * of doors: one comes in by her mouth or by the hatch on her back, and goes out by
 * those or by a sneeze (`swallow.ts`). The outlines are in `swallowInsides.json`, which
 * Blender builds the shells from (`tools/models/place_swallow_insides.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import shapes from './swallowInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

export const PORCH = 'swallow-porch';
export const PARLOUR = 'swallow-parlour';
export const BELLY = 'swallow-belly';
export const HEART = 'swallow-heart';
export const HATCH = 'swallow-hatch';

/** The planks of the porch, and the floor of every other room. */
export const SWALLOW_QUAY = 0.7;
export const SWALLOW_FLOOR = 1;
const QUAY = SWALLOW_QUAY;
const FLOOR = SWALLOW_FLOOR;

/** What moves by itself, for the page (`apps/client/src/swallow`), round the middle of its room. */
export const SWALLOW_THINGS = {
  /** The lamps of the parlour, which lean as she swims. */
  lamps: [
    { x: -4.6, y: 3.9, z: -2.6 },
    { x: 0, y: 4.2, z: -3.2 },
    { x: 4.6, y: 3.9, z: -2.4 },
    { x: -2.6, y: 4.1, z: 1.4 },
    { x: 2.8, y: 4.1, z: 1.6 },
  ],
  washing: { x: 0, y: 4.3, z: -4.6 },
  rope: { x: 5.4, z: 1.4 },
  gauge: { x: -6.7, y: FLOOR, z: -4.4, turn: 45 },
  heart: { x: 0, y: FLOOR, z: -3.7 },
  curtain: { x: 0, y: 0, z: -9.4 },
  opening: { x: 0, y: 0.5, z: -9.72 },
  clocks: [
    { x: -6.4, y: 2.6, z: -4.8, turn: 45 },
    { x: 0.3, y: 2.9, z: -5.85, turn: 0 },
    { x: 6.4, y: 2.6, z: -4.8, turn: -45 },
  ],
} as const;

const ribs = (spots: readonly (readonly [x: number, z: number, turn: number])[], y: number) =>
  spots.map(([x, z, turn], i): Row => ['swallow-rib', x, y, z, turn, i % 2]);

export const SWALLOW_INSIDES: readonly Inside[] = [
  {
    id: 'the-swallow',
    name: 'The Swallow',
    of: 'swallow',
    pack: 'swallow',
    noWayOut: 'swallow',
    rooms: [
      {
        id: PORCH,
        name: 'The Porch',
        shape: shapeOf(PORCH),
        look: {
          rules: 0x2f7078,
          breaks: 0xffc060,
          wears: 'the lantern over the way in, and every knob on the quay',
          light: { color: 0xfff0e2, strength: 1.05 },
          soft: { above: 0xc89a9c, below: 0x5c7c8c, strength: 1.3 },
          lamps: 0xffc070,
          lampsLit: 0.5,
          dark: 0x06161c,
          underfoot: 'boards',
          motes: [{ colors: [0xe8fff8, 0xa8e0d8, 0x5c9ca0], rise: -0.9, every: 2.4, shape: 'dot' }],
          sounds: [
            { effect: 'drip', every: [4, 9] },
            { effect: 'whaleBreath', every: [12, 20], at: { x: 0, z: -8 } },
          ],
        },
        pools: [
          {
            area: 'the-swallow',
            habitat: 'berth-water',
            pool: 'berths',
            glow: { rim: 0xa8f0e0, deep: 0x1f6a7a, light: 0xe8fff4 },
            shines: [
              { x: -6, y: 1.6, z: -4 },
              { x: 0, y: 1.8, z: -6 },
              { x: 6, y: 1.6, z: -4 },
            ],
          },
        ],
        things: [
          ['swallow-post', -5, QUAY, 1.25, 0],
          ['swallow-post', 0, QUAY, 1.25, 0],
          ['swallow-post', 5, QUAY, 1.25, 0],
          ['swallow-board', 3.4, QUAY, 4.4, 200],
          ['swallow-crates', 6.4, QUAY, 4.4, -30],
          ['swallow-mat', -8.4, QUAY, 3.2, 90],
        ],
        hung: [
          ...ribs(
            [
              [-9.98, -3, 90],
              [9.98, -3, -90],
              [-8.6, 4, 135],
              [8.6, 4, -135],
            ],
            QUAY,
          ),
          ['swallow-arch', -9.4, QUAY, 3.2, 90],
        ],
        blocking: { 'swallow-board': 0.8, 'swallow-crates': 0.9 },
      },
      {
        id: PARLOUR,
        name: 'The Parlour',
        shape: shapeOf(PARLOUR),
        look: {
          rules: 0x8a4636,
          breaks: 0x58d468,
          wears: 'one door, and nothing else at all',
          light: { color: 0xffecd8, strength: 1.2 },
          soft: { above: 0xc8a088, below: 0x6a5058, strength: 1.35 },
          lamps: 0xffb458,
          lampsLit: 0.6,
          dark: 0x160808,
          underfoot: 'boards',
          motes: [{ colors: [0xfff0d0, 0xf0c080, 0xa06848], rise: 0.12, every: 1.8, shape: 'dot' }],
          sounds: [
            { effect: 'whaleBreath', every: [16, 26] },
            { effect: 'ropeCreak', every: [18, 34] },
          ],
        },
        things: [
          ['swallow-bar', -3.6, FLOOR, -4.1, 0],
          ['swallow-pepper', -2.2, 2.1, -4, 0],
          ['swallow-stove', 5.9, FLOOR, -2.4, -60],
          ['swallow-armchair', 4.7, FLOOR, -0.6, -20, 0],
          ['swallow-armchair', -4.6, FLOOR, 3.7, 150, 1],
          ['swallow-table', 1.2, FLOOR, 3, 0],
          ['swallow-suitcases', 5.7, FLOOR, 3, -100],
          ['swallow-rug', 0.4, FLOOR, -1, 0],
          ['swallow-tall-clock', -6.9, FLOOR, 1.1, 90],
          ['swallow-mat', 7.2, FLOOR, 0.6, -90],
        ],
        hung: [
          ...ribs(
            [
              [-2, -5.98, 0],
              [1.7, -5.98, 0],
              [5.4, -5.7, -20],
              [-5.4, -5.7, 20],
              [-7.75, 2, 90],
              [-7.7, -3.6, 65],
              [7.75, 2, -90],
              [7.75, -2, -90],
              [-2, 5.78, 180],
              [2, 5.78, 180],
            ],
            FLOOR,
          ),
          ['swallow-green-door', 3.7, FLOOR, -5.86, 0],
          ['swallow-ladder', -7.55, FLOOR, -1.5, 90],
        ],
        blocking: {
          'swallow-bar': 1,
          'swallow-stove': 0.9,
          'swallow-armchair': 0.8,
          'swallow-table': 0.8,
          'swallow-suitcases': 0.9,
          'swallow-tall-clock': 0.9,
        },
      },
      {
        id: BELLY,
        name: 'The Belly',
        shape: shapeOf(BELLY),
        look: {
          rules: 0xb0606e,
          breaks: 0x78f0e0,
          wears: 'the pool, and whatever sea is in it',
          light: { color: 0xe8fff8, strength: 1.1 },
          soft: { above: 0xd08c94, below: 0x5c6a88, strength: 1.35 },
          lamps: 0x9cf4e4,
          lampsLit: 0.5,
          dark: 0x140a14,
          motes: [
            {
              colors: [0xffffff, 0xb8f8ec, 0x60b0b0],
              rise: 0.5,
              every: 3,
              shape: 'ring',
              from: { x: 0, y: 0.9, z: 0, within: 3.4 },
            },
          ],
          sounds: [
            { effect: 'whaleGurgle', every: [11, 22], at: { x: 0, z: 0 } },
            { effect: 'whaleBreath', every: [16, 26] },
          ],
        },
        pools: [
          {
            area: 'the-swallow',
            habitat: 'belly-pool',
            pool: 'belly',
            glow: { rim: 0xb0fff0, deep: 0x2a8a98, light: 0xffffff },
            // The page draws it, with the light of whatever sea is in it.
            moves: true,
            shines: [
              { x: 0, y: 1.8, z: -5 },
              { x: 5.4, y: 1.8, z: 0 },
              { x: -5.4, y: 1.8, z: 0 },
              { x: 0, y: 1.8, z: 5.6 },
            ],
          },
        ],
        walkways: [['swallow-flight', 4.2, FLOOR, -5.9, 0]],
        walls: [
          [
            [3.36, -5.9],
            [3.36, -3.7],
          ],
          [
            [5.04, -5.9],
            [5.04, -3.7],
          ],
        ],
        things: [
          ['swallow-kerb', 0, FLOOR, 0, 0],
          ['swallow-rail', -1.2, 2.2, -6, 0],
          ['swallow-tub', -3.7, 2.2, -7.2, 20],
          ['swallow-stool', -5.6, FLOOR, 2.6, 60],
          ['swallow-mat', 0, FLOOR, 7, 0],
        ],
        hung: [
          ...ribs(
            [
              [-3.4, -8.6, 10],
              [3.4, -8.6, -10],
              [-7.4, -5.8, 45],
              [7.4, -5.8, -45],
              [-8.95, 2.4, 100],
              [8.95, 2.4, -100],
              [-8.95, -2.2, 80],
              [8.95, -2.2, -80],
            ],
            FLOOR,
          ),
          ['swallow-arch', -8.86, FLOOR, 0.1, 90],
        ],
        blocking: { 'swallow-tub': 0.9, 'swallow-rail': 1, 'swallow-stool': 0.7 },
      },
      {
        id: HEART,
        name: 'The Heart',
        shape: shapeOf(HEART),
        look: {
          rules: 0xb83a3e,
          breaks: 0xfff0d8,
          wears: 'one chair',
          light: { color: 0xffe6c0, strength: 1.15 },
          soft: { above: 0xe0b090, below: 0x7a5878, strength: 1.4 },
          lamps: 0xff7058,
          lampsLit: 0.7,
          dark: 0x1c0408,
        },
        things: [
          ['swallow-chair', 0.2, FLOOR, 1.5, 180],
          ['swallow-mat', 4.9, FLOOR, 0, -90],
        ],
        blocking: { 'swallow-chair': 0.6 },
      },
      {
        id: HATCH,
        name: 'The Way Up',
        shape: shapeOf(HATCH),
        look: {
          rules: 0x8c9cb8,
          breaks: 0xfff4c0,
          wears: 'a round of light on the floor, from the sky or from a lamp',
          light: { color: 0xf4faff, strength: 1.2 },
          soft: { above: 0xb8c8e4, below: 0x705868, strength: 1.3 },
          lamps: 0xffe8a8,
          dark: 0x0a0c16,
          motes: [
            {
              colors: [0xffffff, 0xd8e4f4, 0x90a0bc],
              rise: 1.1,
              every: 3,
              shape: 'dot',
              from: { x: 0, y: 1.2, z: -0.4, within: 1.1 },
            },
          ],
          sounds: [{ effect: 'whaleBreath', every: [9, 15], at: { x: 0, z: -2 } }],
        },
        things: [
          ['swallow-daylight', 0, FLOOR, -0.4, 0],
          ['swallow-coats', -2.9, FLOOR, 1.5, 100],
          ['swallow-mat', 3.1, FLOOR, 0, -90],
        ],
        hung: [
          ['swallow-long-ladder', 0, FLOOR, -3.75, 0],
          ...ribs(
            [
              [-2.9, -3, 45],
              [2.9, -3, -45],
            ],
            FLOOR,
          ),
        ],
        blocking: { 'swallow-coats': 0.8 },
      },
    ],
    doors: [
      {
        id: 'swallow-front-door',
        kind: 'door',
        a: {
          room: PORCH,
          x: -9,
          z: 3.2,
          reach: 0.8,
          label: 'Into the parlour',
          stand: { x: -7.4, z: 3, facing: 90 },
        },
        b: {
          room: PARLOUR,
          x: 7.4,
          z: 0.6,
          reach: 0.7,
          label: 'Out to the porch',
          stand: { x: 5.9, z: 1.2, facing: -90 },
        },
      },
      {
        id: 'swallow-green-door',
        kind: 'door',
        a: {
          room: PARLOUR,
          x: 3.7,
          z: -5.4,
          reach: 0.75,
          label: 'Through the green door',
          stand: { x: 3.2, z: -4, facing: 0 },
        },
        b: {
          room: BELLY,
          x: 0,
          z: 7.4,
          reach: 0.7,
          label: 'Back to the parlour',
          stand: { x: 0, z: 6, facing: 180 },
        },
      },
      {
        id: 'swallow-heart-door',
        kind: 'crawl',
        a: {
          room: BELLY,
          x: -8.3,
          z: 0.1,
          reach: 1.1,
          label: 'Go in to her heart',
          stand: { x: -7, z: 0.1, facing: 90 },
        },
        b: {
          room: HEART,
          x: 5.1,
          z: 0,
          reach: 1.1,
          label: 'Back to the pool',
          stand: { x: 3.8, z: 0.2, facing: -90 },
        },
      },
      {
        id: 'swallow-ladder',
        kind: 'ladder',
        a: {
          room: PARLOUR,
          x: -7,
          z: -1.5,
          reach: 1.2,
          label: 'Up the blowhole',
          stand: { x: -5.7, z: -1.5, facing: 90 },
        },
        b: {
          room: HATCH,
          x: 3.1,
          z: 0,
          reach: 1.1,
          label: 'Down to the parlour',
          stand: { x: 2, z: 0.6, facing: -90 },
        },
      },
    ],
  },
];
