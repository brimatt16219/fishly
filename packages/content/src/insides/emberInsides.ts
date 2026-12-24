/**
 * What lies inside the giant of Emberjaw (task 5.9), his chest apart
 * (`places/bellows.ts`): his left ear, with the sea in it since he lay down;
 * behind its drum the smallest forge there is, of the hammer, the anvil and the
 * stirrup that everybody has in there; the room behind his eyelid, which is
 * whatever he dreams of (`dreams.ts`); and what is behind the very small door.
 *
 * The outlines are in `emberInsides.json`, which Blender builds the shells from
 * (`tools/models/inside_ember.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import shapes from './emberInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The middle of Emberjaw Caldera in the sea, as `sea.ts` has it: it cannot be read from there without a circle. */
export const EMBER_AT = { x: 520, z: -470 } as const;
const SHARE = Math.SQRT1_2;
const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot on the Caldera as its file writes it, in the sea's metres. */
export const onHim = (x: number, z: number) => ({
  x: round(EMBER_AT.x + (x + z) * SHARE),
  z: round(EMBER_AT.z + (z - x) * SHARE),
});

/** The floor of these rooms, and the whorl of the ear over that. */
export const FLOOR = 1;
export const WHORL = 2.2;
/** Where one whispers. */
export const HORN = { x: -5.9, z: -4.5 } as const;
/** The three small bones that hearing is made of. */
export const BONES = [
  { id: 'hammer', x: -2.6, z: -1.7 },
  { id: 'anvil', x: 0, z: -0.3 },
  { id: 'stirrup', x: 2.6, z: 1.2 },
] as const;

export const EMBER_INSIDES: readonly Inside[] = [
  {
    id: 'in-his-ear',
    name: 'In his ear',
    of: 'emberjaw-caldera',
    pack: 'ember',
    rooms: [
      {
        id: 'his-ear',
        name: 'His left ear',
        shape: shapeOf('his-ear'),
        look: {
          rules: 0xd98e86,
          breaks: 0x4cc8d8,
          wears: 'the sea that ran in when he lay down',
          light: { color: 0xffe4d4, strength: 0.95 },
          soft: { above: 0xe8a898, below: 0x8a4a52, strength: 1.3 },
          lamps: 0xffb870,
          lampsLit: 0.4,
          dark: 0x1a0c10,
          underfoot: 'sand',
          motes: [{ colors: [0xffffff, 0xffe0d0, 0xe8a898], rise: 0.04, every: 1.6, shape: 'dot' }],
          sounds: [
            { effect: 'drip', every: [5, 11], at: { x: 0, z: 0 } },
            { effect: 'farTown', every: [9, 20], at: { x: 0, z: -7 } },
          ],
        },
        pools: [
          {
            area: 'emberjaw-within',
            habitat: 'ear-water',
            pool: 'ear',
            glow: { rim: 0xb8fff4, deep: 0x1f9cc0, light: 0xffffff },
            shines: [
              { x: -4.6, y: 1.6, z: 0.4 },
              { x: 5, y: 1.6, z: 0.8 },
              { x: 0.4, y: 1.6, z: 4.6 },
              { x: 0, y: 1.8, z: -3.8 },
            ],
            shapes: 5,
          },
        ],
        walkways: [['whorl-steps', -6.7, FLOOR, 0, 0]],
        walls: [
          [
            [-7.55, 0.1],
            [-7.55, 1.6],
          ],
          [
            [-5.85, 0],
            [-5.85, 1.6],
          ],
        ],
        things: [
          ['whisper-horn', HORN.x, WHORL, HORN.z, 40],
          ['ear-ridge', 5.6, FLOOR, -2.6, -40, 0],
          ['ear-ridge', 6.2, FLOOR, 2.2, -84, 1],
          ['wax-heap', 4.7, FLOOR, 4.6, 0],
          ['fork-rack', -4.6, FLOOR, 4.6, 130],
          ['ember-lamp', 2.4, WHORL, -5.7, 0],
          ['ember-lamp', -5.9, FLOOR, 3, 0],
          ['ember-mat', 1.2, FLOOR, 6.9, 0],
        ],
        hung: [['ear-drum', 0.1, WHORL, -7.2, 0]],
        blocking: {
          'whisper-horn': 0.8,
          'ear-ridge': 0.7,
          'wax-heap': 0.85,
          'fork-rack': 0.9,
        },
      },
      {
        id: 'small-forge',
        name: 'The smallest forge',
        shape: shapeOf('small-forge'),
        look: {
          rules: 0x5c3a5e,
          breaks: 0xf2d9a0,
          wears: 'three small bones, each as large as a cart',
          light: { color: 0xf8e4f0, strength: 1 },
          soft: { above: 0xbc94c4, below: 0x6c466e, strength: 1.4 },
          lamps: 0xffd890,
          lampsLit: 0.45,
          dark: 0x140c18,
          motes: [{ colors: [0xffffff, 0xf2d9a0, 0xa880b0], rise: 0.1, every: 1.8, shape: 'plus' }],
          sounds: [{ effect: 'tinyAnvil', every: [4, 10], at: { x: 0.2, z: -0.4 } }],
        },
        turns: [
          {
            once: { quest: { id: 'in-one-ear' } },
            look: { light: { color: 0xffe8c0, strength: 1.1 }, lampsLit: 0.6 },
            shines: [{ x: 0.2, y: 2.4, z: 0.6, color: 0xffb850 }],
          },
        ],
        things: [
          ...BONES.map(({ id, x, z }) => [`bone-${id}`, x, FLOOR, z, -20] as const),
          ['ember-mat', 0, FLOOR, 3.1, 0],
        ],
        blocking: { 'bone-hammer': 0.8, 'bone-anvil': 0.85, 'bone-stirrup': 0.8 },
      },
    ],
    doors: [
      {
        id: 'ear-hole',
        kind: 'crawl',
        a: {
          ...onHim(30.6, -24.6),
          reach: 1.7,
          label: 'Climb into his ear',
          stand: { ...onHim(29.4, -24.2), facing: 0 },
        },
        b: {
          room: 'his-ear',
          x: 1.2,
          z: 7,
          reach: 0.9,
          label: 'Climb out',
          stand: { x: 1.2, z: 5.6, facing: 180 },
        },
      },
      {
        id: 'ear-drum',
        kind: 'door',
        opens: { quest: { id: 'in-one-ear', from: 5 } },
        shut: 'It is as tight as a drum. It is a drum. Somebody could knock on it, but not without asking.',
        a: {
          room: 'his-ear',
          x: 0.1,
          z: -6.9,
          reach: 0.9,
          label: 'Try the drum',
          stand: { x: 0.1, z: -5.5, facing: 0 },
        },
        b: {
          room: 'small-forge',
          x: 0,
          z: 3.2,
          reach: 0.7,
          label: 'Back through the drum',
          stand: { x: 0, z: 2, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'behind-his-lid',
    name: 'Behind his eyelid',
    of: 'emberjaw-caldera',
    pack: 'ember',
    rooms: [
      {
        id: 'his-dream',
        name: 'What he dreams',
        shape: shapeOf('his-dream'),
        // Between two dreams, and before the first: nothing, in violet.
        look: {
          rules: 0x5a4a8c,
          breaks: 0xffc870,
          wears: 'whatever he heard last',
          light: { color: 0xe8e0ff, strength: 0.95 },
          soft: { above: 0xa898dc, below: 0x5a4a8c, strength: 1.3 },
          dark: 0x0e0a1c,
          underfoot: 'sand',
        },
        pools: [
          {
            area: 'emberjaw-within',
            habitat: 'dream-sea',
            pool: 'dream',
            dreamt: true,
            glow: { rim: 0xe0d8ff, deep: 0x7a6ac0, light: 0xffffff },
            shines: [
              { x: -4.8, y: 1.6, z: 1 },
              { x: 6.2, y: 1.6, z: 0.6 },
              { x: 0.6, y: 1.6, z: -4.2 },
              { x: 0.8, y: 1.6, z: 4.8 },
            ],
            shapes: 4,
          },
        ],
        things: [['dream-way', -7.6, FLOOR, 3.9, 0]],
        blocking: { 'dream-way': 0.5 },
      },
    ],
    doors: [
      {
        id: 'his-lid',
        kind: 'crawl',
        opens: { dreams: true },
        shut: 'He is not dreaming of anything. He only dreams of what he hears. His ear is round the side.',
        a: {
          ...onHim(12.6, -21.9),
          reach: 1.9,
          label: 'Slip under his eyelid',
          stand: { ...onHim(12.6, -20.6), facing: 45 },
        },
        b: {
          room: 'his-dream',
          x: -7.6,
          z: 4.6,
          reach: 1.4,
          label: 'Wake up',
          stand: { x: -6.2, z: 3.6, facing: 90 },
        },
      },
    ],
  },
  {
    id: 'the-night-exchange',
    name: 'The Night Exchange',
    of: 'emberjaw-caldera',
    pack: 'ember',
    rooms: [
      {
        id: 'night-exchange',
        name: 'The Night Exchange',
        shape: shapeOf('night-exchange'),
        look: {
          rules: 0x34407a,
          breaks: 0xf6efdc,
          wears: 'every tooth that was ever left under a pillow',
          light: { color: 0xd8e0ff, strength: 0.85 },
          soft: { above: 0x8494d8, below: 0x3c4684, strength: 1.3 },
          lamps: 0xffd070,
          lampsLit: 0.5,
          dark: 0x090b1a,
          underfoot: 'boards',
          motes: [{ colors: [0xffffff, 0xffe9a8, 0x8494d8], rise: 0.12, every: 2, shape: 'plus' }],
          sounds: [{ effect: 'coinDrop', every: [6, 15], at: { x: 2.6, z: -2.4 } }],
        },
        things: [
          ['tooth-counter', 0.4, FLOOR, 0.3, 0],
          ['coin-heap', 3.2, FLOOR, -2, 0],
          ['little-steps', -3.2, FLOOR, -2.2, 0],
          ['night-coat', 3.9, FLOOR, 1.9, -40],
          ['ember-mat', -2.6, FLOOR, 2.95, 0],
        ],
        hung: [
          ['tooth-drawers', -2.6, FLOOR, -3.35, 0, 0],
          ['tooth-drawers', 1.4, FLOOR, -3.35, 0, 1],
          ['round-board', -4.75, FLOOR, 0.2, 90],
        ],
        blocking: {
          'tooth-counter': 0.95,
          'coin-heap': 0.85,
          'little-steps': 0.85,
          'night-coat': 0.8,
        },
      },
    ],
    doors: [
      {
        id: 'very-small-way',
        kind: 'crawl',
        opens: { found: 'very-small-door', time: ['night'] },
        shut: 'There is a card in the window: "ASLEEP. NIGHTS ONLY." After dark they leave it on the latch.',
        a: {
          ...onHim(-22.6, -7.9),
          reach: 1.3,
          label: 'Think small, and go in',
          stand: { ...onHim(-22.4, -6.9), facing: 45 },
        },
        b: {
          room: 'night-exchange',
          x: -2.6,
          z: 3.1,
          reach: 0.9,
          label: 'Go out, and stand up',
          stand: { x: -2.6, z: 1.7, facing: 180 },
        },
      },
    ],
  },
];
