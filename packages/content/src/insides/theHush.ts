import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { onHighlorn } from '../places/highlorn/at.ts';
import shapes from './theHush.json' with { type: 'json' };

/**
 * The Hush (task 5.139): the cave behind the falling water on the Cloudbrink of Highlorn. No wind
 * comes in here. Whoever kept the bells has left a small one when they went, and none of them
 * rings. The outline is in `theHush.json`, which Blender builds the shell from
 * (`tools/models/inside_the_hush.py`).
 */
const shape = shapes.rooms['the-hush'] as unknown as RoomShape;
export const HUSH_FLOOR = shape.floor;
const FLOOR = HUSH_FLOOR;
export const HUSH_ROOM = 'the-hush';
/** Its mouth, behind the water. */
const mouth = onHighlorn(-30, -15.4);

const cave: InsideRoom = {
  id: HUSH_ROOM,
  name: 'The Hush',
  shape,
  look: {
    rules: 0x8fa4b8,
    breaks: 0xbfe0ee,
    wears: 'small bells that do not ring',
    light: { color: 0xd4e4f4, strength: 0.85 },
    soft: { above: 0x9cb4cc, below: 0x46546a, strength: 1.35 },
    lamps: 0xffd890,
    lampsLit: 0.7,
    dark: 0x0c1118,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xcfe0f0, 0x9cb4cc], rise: -0.05, every: 2.6, shape: 'dot' }],
    sounds: [{ effect: 'drip', every: [7, 15], at: { x: 1.6, z: -2 } }],
  },
  pools: [
    {
      area: 'midway-isles',
      habitat: 'stair-water',
      pool: 'still',
      glow: { rim: 0xcfe8f4, deep: 0x1c3448, light: 0x8cc0dc },
      shines: [{ x: 1.6, y: 1.5, z: -2 }],
    },
  ],
  things: [
    ['hush-keeper', 1.4, FLOOR, -5.5, 0],
    ['hush-names', -4.9, FLOOR, -1.4, 80],
    ['hush-bells', -2.9, FLOOR, -4.7, 40, 0],
    ['hush-bells', 5.1, FLOOR, 1.7, -75, 1],
    ['hush-bench', -4.5, FLOOR, 2.4, 110],
    ['hush-lamp', -1.6, FLOOR, -5, 0],
    ['hush-lamp', 5.3, FLOOR, -1.2, 0],
    ['hush-lamp', -4.6, FLOOR, 0.6, 0],
  ],
  hung: [],
  blocking: {
    'hush-keeper': 0.8,
    'hush-names': 0.8,
    'hush-bells': 0.7,
    'hush-bench': 0.8,
    'hush-lamp': 0.35,
  },
};

export const THE_HUSH: Inside = {
  id: 'behind-the-water',
  name: 'Behind the water',
  of: 'highlorn',
  pack: 'the-hush',
  rooms: [cave],
  doors: [
    {
      id: 'hush-mouth',
      kind: 'door',
      a: {
        ...mouth,
        reach: 1.9,
        label: 'Behind the water',
        stand: { x: mouth.x, z: mouth.z + 1.4, facing: 0 },
      },
      b: {
        room: HUSH_ROOM,
        x: 0,
        z: 5.4,
        reach: 1.1,
        label: 'Out on the brink',
        stand: { x: 0, z: 3.6, facing: 180 },
      },
    },
  ],
};
