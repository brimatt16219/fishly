import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { WORKS_FLOORS } from '../longwhile.ts';
import { NOON_DOOR, onLongwhile, WORKS_DOOR } from '../places/longwhile/at.ts';
import shapes from './longwhileInsides.json' with { type: 'json' };

/**
 * Within Old Punctual, the tower of Longwhile (task 5.141): the Works, where platforms go to and
 * fro between five floors by the clock and a stair goes the same way for whoever would rather
 * walk; the ledge before its great hands; and the Spare Hour, which has a door only at noon.
 * Outlines are in `longwhileInsides.json`, which Blender reads too (`tools/models/inside_longwhile.py`).
 */
const shapeOf = (id: keyof typeof shapes.rooms) => shapes.rooms[id] as unknown as RoomShape;
export const WORKS_ROOM = 'the-works';
export const DIAL_ROOM = 'the-dial';
export const SPARE_ROOM = 'the-spare-hour';
const [GROUND, FIRST, SECOND, THIRD, FOURTH] = WORKS_FLOORS;

const works: InsideRoom = {
  id: WORKS_ROOM,
  name: 'The Works',
  shape: shapeOf('the-works'),
  look: {
    rules: 0xc9a45c,
    breaks: 0x4f7fa8,
    wears: 'the oil in the bath and the panes behind the wheels',
    light: { color: 0xfff0cc, strength: 1.15 },
    soft: { above: 0xe8d4a4, below: 0x5c4c58, strength: 1.35 },
    lamps: 0xffc870,
    lampsLit: 0.7,
    dark: 0x1c1826,
    underfoot: 'boards',
    motes: [{ colors: [0xfff0c0, 0xe8c878, 0xb08c50], rise: 0.05, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'stepWood', every: [2, 2], at: { x: 6, z: 3 } }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'oil-bath',
      pool: 'bath',
      glow: { rim: 0xffdc8c, deep: 0x2c3c5c, light: 0xe8b85c },
      shines: [{ x: 6, y: 1.6, z: 3 }],
    },
  ],
  things: [
    // What the raised floors stand on, seen from the room.
    ['punctual-front', -9.5, GROUND, -8, 90, 0],
    ['punctual-front', -13.75, GROUND, -1, 0, 1],
    ['punctual-front', -0.5, GROUND, -8, 0, 2],
    ['punctual-front', 4, GROUND, -11.5, 90, 3],
    ['punctual-front', 13.5, GROUND, -6, 0, 4],
    ['punctual-front', 9, GROUND, -10.5, -90, 5],
    ['punctual-front', -8, GROUND, 9.5, 90, 6],
    ['punctual-wheel-stand', 6, GROUND, 3, 0],
    ['punctual-weights', 14.6, GROUND, -1.4, 0, 0],
    ['punctual-weights', 16.2, GROUND, 4.6, 0, 1],
    ['punctual-shaft', -4.8, GROUND, 7.5, 0],
    ['punctual-post', -11.6, FIRST, 9, 0],
    ['punctual-bench', -16.6, FIRST, 9.6, 90],
    ['punctual-springs', -13.6, FIRST, 13.8, 180],
    ['punctual-shelf', -13.4, SECOND, -14.2, 0],
    ['punctual-cot', -16.6, SECOND, -9.2, 90],
    ['punctual-chair', -0.2, THIRD, -9.2, 20],
    ['punctual-chimes', 1, THIRD, -14, 0],
    ['punctual-ladder', 15.4, FOURTH, -13.9, 0],
    ['punctual-crates', 14.8, GROUND, 9.4, 0],
    ['punctual-crates', -3.4, GROUND, -3.4, 90],
    ['punctual-lamp', 12.6, GROUND, 7.8, 0],
    ['punctual-lamp', -1.2, GROUND, 1.6, 0],
    ['punctual-lamp', -9.2, FIRST, 14, 0],
    ['punctual-lamp', -10.6, SECOND, -6, 0],
    ['punctual-lamp', -4, THIRD, -9, 0],
    ['punctual-lamp', 10.2, FOURTH, -7.2, 0],
    ['punctual-lamp', 16.8, FOURTH, -7.2, 0],
    ['punctual-mat', 13, GROUND, 13.9, 0],
  ],
  hung: [
    ['punctual-pane', -14, 11, -14.9, 0, 0],
    ['punctual-pane', 6.4, 5.6, -14.9, 0, 1],
    ['punctual-pane', -17.9, 9.4, -6, 90, 0],
    ['punctual-pane', -17.9, 8.2, 8.6, 90, 1],
  ],
  walkways: [
    ['punctual-stair', -4, GROUND, 12.4, 0, 0],
    ['punctual-stair', -16.4, FIRST, 4, -90, 1],
    ['punctual-stair', -9.5, SECOND, -13.2, 180, 2],
    ['punctual-stair', 4, THIRD, -13.2, 180, 1],
  ],
  // Along both sides of each stair, and round the shaft of the first platform.
  walls: [
    ...[11.4, 13.4].map(
      (z) =>
        [
          [-8, z],
          [-4, z],
        ] as const,
    ),
    ...[-17.4, -15.4].map(
      (x) =>
        [
          [x, -1],
          [x, 4],
        ] as const,
    ),
    ...[-14.2, -12.2].flatMap((z) => [
      [
        [-9.5, z],
        [-5, z],
      ] as const,
      [
        [4, z],
        [9, z],
      ] as const,
    ]),
    [
      [-8, 6.1],
      [-2.9, 6.1],
      [-2.9, 8.9],
      [-8, 8.9],
    ],
  ],
  blocking: {
    'punctual-front': 0,
    'punctual-wheel-stand': 0,
    'punctual-shaft': 0,
    'punctual-weights': 0.8,
    'punctual-post': 0.6,
    'punctual-bench': 0.85,
    'punctual-springs': 0.85,
    'punctual-shelf': 0.9,
    'punctual-cot': 0.85,
    'punctual-chair': 0.7,
    'punctual-chimes': 0.8,
    'punctual-ladder': 0,
    'punctual-crates': 0.85,
    'punctual-lamp': 0.35,
    'punctual-mat': 0,
  },
};

const dial: InsideRoom = {
  id: DIAL_ROOM,
  name: 'Before the Hands',
  shape: shapeOf('the-dial'),
  openAir: true,
  view: { zoom: 0.8, down: -2.4 },
  look: {
    rules: 0xe8dcc0,
    breaks: 0x3c4c78,
    wears: 'the numbers and the two great hands',
    light: { color: 0xfff4e0, strength: 1.5 },
    soft: { above: 0xdce8f8, below: 0x9a90a8, strength: 1.3 },
    dark: 0x4a9ab4,
    underfoot: 'stone',
    sounds: [{ effect: 'gull', every: [16, 34] }],
  },
  things: [
    ['dial-face', 0, 1, -2.5, 0],
    ['dial-below', 0, 0, 0, 0],
    ['dial-rail', 0, 1, 0, 0],
    ['dial-hatch', -7.6, 1, -1.2, 0],
    ['dial-glass', 6.6, 1, 1.6, -30],
    ['punctual-lamp', -8.1, 1, 1.4, 0],
    ['punctual-lamp', 8.1, 1, -1.6, 0],
  ],
  blocking: {
    'dial-face': 0,
    'dial-below': 0,
    'dial-rail': 0,
    'dial-hatch': 0,
    'dial-glass': 0.6,
    'punctual-lamp': 0.35,
  },
};

const spare: InsideRoom = {
  id: SPARE_ROOM,
  name: 'The Spare Hour',
  shape: shapeOf('the-spare-hour'),
  look: {
    rules: 0xb8a4d8,
    breaks: 0xffd89c,
    wears: 'the lamps, and the light on whatever has stopped',
    light: { color: 0xffe4d0, strength: 1.25 },
    soft: { above: 0xc8b8f0, below: 0x6c6498, strength: 1.35 },
    lamps: 0xffd89c,
    lampsLit: 0.6,
    dark: 0x3a3464,
    underfoot: 'grass',
    motes: [{ colors: [0xffffff, 0xf4dcf0, 0xc8b8f0], rise: 0, every: 4, shape: 'dot' }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'spare-hour',
      pool: 'hour',
      glow: { rim: 0xffe4c8, deep: 0x5c50a0, light: 0xe0c8f8 },
      shines: [{ x: 3.4, y: 1.5, z: -3 }],
    },
  ],
  things: [
    ['spare-edge', 0, 0, 0, 0],
    ['spare-tree', -6, 1, -4.4, 0],
    ['spare-splash', 3.6, 0.7, -3.2, 0],
    ['spare-clock', -2.2, 1, -8.2, 10],
    ['spare-bench', -6.8, 1, 2.8, 60],
    ['spare-table', 8, 1, 4, -30],
    ['spare-birds', 0.4, 1, 4.6, 0],
    ['spare-tuft', 9.6, 1, -4.6, 0, 0],
    ['spare-tuft', -9.4, 1, -1, 40, 1],
    ['spare-tuft', 3.4, 1, 7.6, 80, 2],
    ['spare-tuft', -3.4, 1, 7, 10, 0],
    ['spare-tuft', 6, 1, -8, 150, 1],
    ['spare-tuft', -8.8, 1, 5.2, 200, 2],
    ['spare-tuft', -4.4, 1, -7.6, 300, 1],
    ['spare-tuft', -9.4, 1, 2.4, 70, 0],
    ['spare-tuft', 1.6, 1, 8.8, 20, 1],
    ['spare-tuft', 10.6, 1, -1.8, 250, 0],
    ['spare-tuft', -5.6, 1, 5.8, 130, 1],
    ['spare-tuft', 7.4, 1, 7.2, 330, 0],
    ['spare-tuft', 1.8, 1, -9.4, 190, 2],
    ['spare-lamp', -3.4, 1, 1.6, 0],
    ['spare-lamp', 9.2, 1, 0.6, 0],
    ['spare-door', -0.6, 1, 9.3, 180],
  ],
  blocking: {
    'spare-edge': 0,
    'spare-tree': 0.35,
    'spare-splash': 0,
    'spare-clock': 0.7,
    'spare-bench': 0.8,
    'spare-table': 0.8,
    'spare-birds': 0,
    'spare-tuft': 0,
    'spare-lamp': 0.35,
    'spare-door': 0,
  },
};

const worksDoor = onLongwhile(WORKS_DOOR.x, WORKS_DOOR.z);
const noonDoor = onLongwhile(NOON_DOOR.x, NOON_DOOR.z);

export const LONGWHILE_INSIDE: Inside = {
  id: 'within-old-punctual',
  name: 'Old Punctual',
  of: 'longwhile',
  pack: 'longwhile',
  rooms: [works, dial, spare],
  doors: [
    {
      id: 'works-door',
      kind: 'door',
      a: {
        ...worksDoor,
        reach: 2.1,
        label: 'Into the Works',
        stand: { x: worksDoor.x, z: worksDoor.z + 1.8, facing: 0 },
      },
      b: {
        room: WORKS_ROOM,
        x: 13,
        z: 14.4,
        reach: 1.2,
        label: 'Out of the tower',
        stand: { x: 13, z: 12, facing: 180 },
      },
    },
    {
      id: 'dial-ladder',
      kind: 'ladder',
      a: {
        room: WORKS_ROOM,
        x: 15.4,
        z: -13.4,
        reach: 1.7,
        label: 'Up to the hands',
        stand: { x: 15.4, z: -11.4, facing: 0 },
      },
      b: {
        room: DIAL_ROOM,
        x: -7.6,
        z: -1,
        reach: 1.5,
        label: 'Down into the Works',
        stand: { x: -5.2, z: 0.4, facing: 45 },
      },
    },
    {
      id: 'thirteenth-door',
      kind: 'door',
      opens: { thirteenth: true },
      shut: 'Only stone, and a mark at the height of a latch. They say it is a door at noon, when the tower strikes thirteen.',
      a: {
        ...noonDoor,
        reach: 2.1,
        label: 'Through the thirteenth door',
        stand: { x: noonDoor.x + 1.8, z: noonDoor.z, facing: 90 },
      },
      b: {
        room: SPARE_ROOM,
        x: -0.6,
        z: 9,
        reach: 1.2,
        label: 'Back to today',
        stand: { x: -0.4, z: 6.8, facing: 180 },
      },
    },
  ],
};
