/**
 * The Rest of Winter (task 5.73.5): Quarterholm has a quarter of winter, and behind its
 * snowbank is what was left over. A hollow where it has been the same evening for months,
 * with a cabin, and a black pool that thaws for as long as the fire in the cabin is kept
 * in (`src/hearth.ts`). Behind a small door at its far end is what is left of summer.
 *
 * The outlines are in `restOfWinter.json`, which Blender builds the shells from
 * (`tools/models/inside_rest_of_winter.py`); who is there in `restOfWinterFolk.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { QUARTERHOLM_AT } from '../places/quarterholm.ts';
import shapes from './restOfWinter.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<
  'winter-hollow' | 'winter-cabin' | 'rest-of-summer',
  RoomShape
>;
export const WINTER_FLOOR = 1;
/** The gap in the snowbank, round the middle of Quarterholm. */
export const SNOW_GAP = { x: -8.9, z: -14.2 } as const;
const out = { x: QUARTERHOLM_AT.x + SNOW_GAP.x, z: QUARTERHOLM_AT.z + SNOW_GAP.z };
/** The cabin in the hollow, its woodpile, and the stove inside, each round the middle of its room. */
export const CABIN = { x: -13, z: 6.6 } as const;
export const WOODPILE = { x: -9.6, z: 10.6 } as const;
export const STOVE = { x: 2.8, z: -2.9 } as const;
/** The small door that has warm light under it. */
export const SUMMER_DOOR = { x: 17.6, z: 1 } as const;

const FIRS: InsideRoom['things'] = [
  ['rest-fir', -15.4, WINTER_FLOOR, -8.6, 0, 2],
  ['rest-fir', -12.6, WINTER_FLOOR, -12.4, 60, 1],
  ['rest-fir', -9.6, WINTER_FLOOR, -14.2, 20, 2],
  ['rest-fir', -4.4, WINTER_FLOOR, -15.2, 100, 1],
  ['rest-fir', 4.8, WINTER_FLOOR, -15.4, 40, 2],
  ['rest-fir', 9.8, WINTER_FLOOR, -13.9, 80, 1],
  ['rest-fir', 13.8, WINTER_FLOOR, -10.8, 10, 2],
  ['rest-fir', 16.4, WINTER_FLOOR, -6.2, 130, 1],
  ['rest-fir', -17.4, WINTER_FLOOR, -3.2, 70, 1],
  ['rest-fir', -17.4, WINTER_FLOOR, 1, 30, 2],
  ['rest-fir', 14, WINTER_FLOOR, 8.4, 0, 0],
  ['rest-fir', -4, WINTER_FLOOR, 13.8, 50, 0],
];

const hollow: InsideRoom = {
  id: 'winter-hollow',
  name: 'The Rest of Winter',
  shape: rooms['winter-hollow'],
  look: {
    rules: 0x3a4a86,
    breaks: 0x6cf0a0,
    wears: 'the lights over the pool, and what it gives back of them',
    light: { color: 0xc0ccff, strength: 0.86 },
    soft: { above: 0x7488d0, below: 0x56689c, strength: 1.35 },
    lamps: 0xffb050,
    lampsLit: 0.7,
    dark: 0x080c1e,
    underfoot: 'sand',
    motes: [
      { colors: [0xffffff, 0xd0dcff, 0x8898d0], rise: -0.4, every: 4.2, shape: 'dot' },
      {
        colors: [0xd8ffe8, 0x6cf0a0, 0x9068e0],
        rise: 0.3,
        every: 1.6,
        shape: 'plus',
        from: { x: 0, y: 2.4, z: -8, within: 8 },
      },
    ],
    sounds: [
      { effect: 'iceGroan', every: [12, 28], at: { x: 0, z: -8 } },
      { effect: 'snowDrop', every: [9, 22] },
    ],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'first-thaw',
      pool: 'black',
      glow: { rim: 0x8cc4e8, deep: 0x141c44, light: 0x86f4b4 },
      shines: [
        { x: -4, y: 2, z: -6 },
        { x: 4, y: 2, z: -6 },
      ],
    },
  ],
  things: [
    ...FIRS,
    ['rest-cabin', CABIN.x, WINTER_FLOOR, CABIN.z, 90],
    ['rest-woodpile', WOODPILE.x, WINTER_FLOOR, WOODPILE.z, 200],
    ['rest-lantern', -6.6, WINTER_FLOOR, 6.4, 0],
    ['rest-lantern', 6.8, WINTER_FLOOR, 13, 0],
    ['rest-sledge', -13.6, WINTER_FLOOR, 1.2, 60],
    ['rest-drift', 12.4, WINTER_FLOOR, 3.4, 0, 0],
    ['rest-drift', -8.4, WINTER_FLOOR, 13.4, 90, 1],
    ['rest-drift', 1.6, WINTER_FLOOR, 8.2, 40, 1],
    ['rest-drift', -14.6, WINTER_FLOOR, -5.4, 0, 0],
    ['rest-camera', 3.4, WINTER_FLOOR, 5.2, 180],
    ['rest-summer-door', SUMMER_DOOR.x, WINTER_FLOOR, SUMMER_DOOR.z, -90],
    ['rest-mat', 4, WINTER_FLOOR, 15, 0],
  ],
  blocking: {
    'rest-fir': 0.34,
    'rest-cabin': 0.94,
    'rest-woodpile': 0.9,
    'rest-lantern': 0.5,
    'rest-sledge': 0.8,
    'rest-drift': 0.6,
    'rest-camera': 0.6,
    'rest-summer-door': 0.9,
  },
};

const cabin: InsideRoom = {
  id: 'winter-cabin',
  name: 'The Cabin',
  shape: rooms['winter-cabin'],
  look: {
    rules: 0x7a4428,
    breaks: 0x9cb8ff,
    wears: 'the evening in the window',
    light: { color: 0xffdcb0, strength: 0.86 },
    soft: { above: 0xc88850, below: 0x6c3c24, strength: 1.3 },
    lamps: 0xff9840,
    lampsLit: 0.75,
    dark: 0x140a08,
    underfoot: 'boards',
    motes: [{ colors: [0xffe8c0, 0xe0a060, 0x8a5030], rise: 0.2, every: 1.2, shape: 'dot' }],
    sounds: [{ effect: 'ropeCreak', every: [16, 34] }],
  },
  things: [
    ['rest-stove', STOVE.x, WINTER_FLOOR, STOVE.z, 0],
    ['bit-bunk', -3.9, WINTER_FLOOR, -2.4, 0],
    ['bit-table', -0.6, WINTER_FLOOR, 0.6, 0],
    ['bit-chair', -1.9, WINTER_FLOOR, 0.8, 90],
    ['rest-armchair', 0.4, WINTER_FLOOR, -2.8, 40],
    ['bit-rug', 2.2, WINTER_FLOOR + 0.01, 0, 0],
    ['bit-lamp-hand', -0.8, WINTER_FLOOR + 0.8, 0.5, 0],
    ['bit-chest', -4.2, WINTER_FLOOR, 2.2, 90],
    ['rest-mat', 2.6, WINTER_FLOOR, 3.6, 0],
  ],
  hung: [
    ['rest-window', -1.4, WINTER_FLOOR, -4, 0],
    ['rest-poster', -5, WINTER_FLOOR, 0.4, 90],
    ['rest-clock', 1.1, WINTER_FLOOR, -4, 0],
  ],
  blocking: {
    'rest-stove': 0.9,
    'rest-armchair': 0.85,
  },
};

const summer: InsideRoom = {
  id: 'rest-of-summer',
  name: 'The Rest of Summer',
  shape: rooms['rest-of-summer'],
  look: {
    rules: 0xe8c050,
    breaks: 0x6cc8f0,
    wears: 'a square of sky, painted on the end wall',
    light: { color: 0xfff0b8, strength: 1.15 },
    soft: { above: 0xffe8a0, below: 0xa0a048, strength: 1.45 },
    lamps: 0xffe080,
    lampsLit: 0.6,
    dark: 0x241c08,
    underfoot: 'grass',
    motes: [{ colors: [0xffffff, 0xfff0a0, 0xc8c060], rise: 0.25, every: 2.4, shape: 'dot' }],
    sounds: [{ effect: 'beeLazy', every: [5, 12] }],
  },
  things: [
    ['rest-deckchair', -1, WINTER_FLOOR, -1.4, 20],
    ['rest-hay', 2.6, WINTER_FLOOR, -2, 0],
    ['rest-hay', -3.2, WINTER_FLOOR, 1.6, 70],
    ['rest-lemonade', 0.4, WINTER_FLOOR, -1.8, 0],
    ['rest-mat', 0, WINTER_FLOOR, 3.5, 0],
  ],
  hung: [['rest-sky', 0, WINTER_FLOOR, -4, 0]],
  blocking: { 'rest-deckchair': 0.8, 'rest-hay': 0.7, 'rest-lemonade': 0.8 },
};

export const REST_OF_WINTER: Inside = {
  id: 'rest-of-winter',
  name: 'The Rest of Winter',
  of: 'quarterholm',
  pack: 'rest-of-winter',
  rooms: [hollow, cabin, summer],
  doors: [
    {
      id: 'snow-gap',
      kind: 'crawl',
      a: {
        x: out.x,
        z: out.z + 1.3,
        reach: 1.6,
        label: 'Into the snowbank',
        stand: { x: out.x, z: out.z + 1.9, facing: 0 },
      },
      b: {
        room: 'winter-hollow',
        x: 4,
        z: 15.1,
        reach: 1,
        label: 'Back to Quarterholm',
        stand: { x: 4, z: 13.6, facing: 180 },
      },
    },
    {
      id: 'winter-cabin-door',
      kind: 'door',
      a: {
        room: 'winter-hollow',
        x: CABIN.x + 3.5,
        z: CABIN.z,
        reach: 1,
        label: 'Into the cabin',
        stand: { x: CABIN.x + 4.9, z: CABIN.z, facing: 90 },
      },
      b: {
        room: 'winter-cabin',
        x: 2.6,
        z: 3.7,
        reach: 1,
        label: 'Out into the evening',
        stand: { x: 2.6, z: 2.3, facing: 180 },
      },
    },
    {
      id: 'summer-door',
      kind: 'crawl',
      a: {
        room: 'winter-hollow',
        x: SUMMER_DOOR.x - 1.1,
        z: SUMMER_DOOR.z,
        reach: 1.2,
        label: 'Open the small door',
        stand: { x: SUMMER_DOOR.x - 2.5, z: SUMMER_DOOR.z, facing: -90 },
      },
      b: {
        room: 'rest-of-summer',
        x: 0,
        z: 3.6,
        reach: 1,
        label: 'Back into the evening',
        stand: { x: 0, z: 2.2, facing: 180 },
      },
    },
  ],
};
