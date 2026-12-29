import type { Inside, RoomShape } from '../insideTypes.ts';
import { at, turnedOn } from '../maps/quayPlaces.ts';
import shapes from './quayShops.json' with { type: 'json' };

/**
 * The two shops of Lanternquay that one walks into (task 5.131): the Last Peg,
 * the clothes shop, one crammed room with a curtain at the back, and behind that a
 * fitting room far larger than the whole house; and the showroom of the tackle shop. The outlines are in
 * `quayShops.json`, which Blender builds the shells from
 * (`tools/models/inside_quay_shops.py`).
 */

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

export const SHOP_FLOOR = 1;
const FLOOR = SHOP_FLOOR;

/** Before the glass of the fitting room, from its middle: where one changes. */
export const FITTING = { room: 'fitting-room', x: 0, z: -3.1 } as const;
/** The middle of the showroom, from which all of it is the shop. */
export const SHOWROOM = { room: 'rod-showroom', x: 0, z: -0.2, reach: 5 } as const;

/** Where those who keep them stand, from the middle of their rooms. */
export const KEEPERS = {
  peg: { room: 'last-peg', x: -0.35, z: -1.55 },
  rods: { room: SHOWROOM.room, x: -3.7, z: -2.75 },
} as const;

/** Where rods for sale stand in the showroom, and those of other shops along its walls. */
export const SHOWN = {
  plinths: [
    [-0.7, -0.5],
    [2, -0.5],
  ],
  back: [
    [-0.7, -3.35],
    [0.4, -3.35],
    [1.5, -3.35],
    [2.7, -3.35],
    [3.8, -3.35],
    [4.9, -3.35],
  ],
  case: { x: -4.75, z: 0.7 },
} as const;

export const QUAY_SHOPS: readonly Inside[] = [
  {
    id: 'the-last-peg',
    name: 'The Last Peg',
    of: 'lanternquay',
    pack: 'quay-shops',
    // Every new player passes its door.
    sentWithin: 14,
    rooms: [
      {
        id: 'last-peg',
        name: 'The Last Peg',
        shape: shapeOf('last-peg'),
        look: {
          rules: 0xe2ae9e,
          breaks: 0x2f8f8a,
          wears: 'whatever nobody has bought yet',
          light: { color: 0xffeedd, strength: 1.45 },
          soft: { above: 0xf0d8cc, below: 0x8a6a70, strength: 1.35 },
          lamps: 0xffb878,
          lampsLit: 0.35,
          dark: 0x1a0f18,
          underfoot: 'boards',
          rain: 0.35,
          motes: [
            { colors: [0xffffff, 0xf4d8cc, 0xb89098], rise: -0.05, every: 1.4, shape: 'dot' },
          ],
          sounds: [{ effect: 'clockTick', every: [8, 15] }],
        },
        things: [
          ['peg-counter', -0.35, FLOOR, -0.85, 0],
          ['dress-form', 2.45, FLOOR, 0.05, -30, 1],
          ['dress-form', -2.3, FLOOR, 2.1, -20, 0],
          ['dress-form', 2.35, FLOOR, 2.15, 15, 2],
          ['dress-form', -1.95, FLOOR, -0.05, 25, 3],
          ['peg-round', -1.15, FLOOR, 1.15, 0],
          ['hat-boxes', 2.75, FLOOR, -1.35, 0, 1],
          ['hat-boxes', 2.5, FLOOR, 1.15, 30, 0],
          ['hat-boxes', -2.8, FLOOR, 1.1, 0, 2],
          ['peg-rug', 0.35, FLOOR, 0.75, 0],
          ['shop-mat', 0.35, FLOOR, 2.45, 0],
        ],
        hung: [
          ['peg-hats', -1.3, FLOOR, -2.8, 0],
          ['curtain-way', 1.95, FLOOR, -2.8, 0],
          ['peg-rails', -3.3, FLOOR, -0.4, 90],
          ['peg-shelves', 3.3, FLOOR, 0.5, -90],
          ['peg-lamp', 0.75, FLOOR + 2.6, -2.8, 0],
        ],
        blocking: {
          'peg-counter': 1,
          'dress-form': 0.6,
          'peg-round': 0.75,
          'hat-boxes': 0.85,
          'peg-hats': 0.6,
          'peg-rails': 1,
          'peg-shelves': 1,
        },
      },
      {
        id: 'fitting-room',
        name: 'Behind the curtain',
        shape: shapeOf('fitting-room'),
        look: {
          rules: 0x7a3f63,
          breaks: 0xf2c14e,
          wears: 'the glass, and whoever stands before it',
          light: { color: 0xfff2e2, strength: 1.5 },
          soft: { above: 0xf0d0d8, below: 0x7a5468, strength: 1.4 },
          lamps: 0xffc890,
          lampsLit: 0.35,
          dark: 0x160a14,
          underfoot: 'boards',
          rain: 0.2,
        },
        things: [
          ['fitting-runner', 0, FLOOR, 0.9, 0],
          ['fitting-step', FITTING.x, FLOOR, FITTING.z, 0],
          // Those who wait their turn, and have waited for some time.
          ...[-2.3, 2.3].flatMap((x, side) =>
            [-0.9, 1.1, 3.1].map(
              (z, i) => ['dress-form', x, FLOOR, z, side ? -90 : 90, (i + side * 2) % 4] as const,
            ),
          ),
          ['peg-round', -4.2, FLOOR, -1.6, 0],
          ['peg-round', 4.4, FLOOR, 1.4, 40],
          ['fitting-pouf', 3.6, FLOOR, -1.7, 0],
          ['fitting-pouf', -4.1, FLOOR, 1.5, 0],
          ['hat-boxes', -5.8, FLOOR, 4.1, 0, 0],
          ['hat-boxes', 5.8, FLOOR, 4.1, 0, 2],
          ['hat-boxes', 5.9, FLOOR, -4.1, 0, 1],
          ['peg-rug', 4.4, FLOOR, 1.4, 0],
          ['shop-mat', 0, FLOOR, 4.4, 0],
        ],
        hung: [
          ['great-glass', 0, FLOOR, -4.8, 0],
          ['peg-hats', -4.1, FLOOR, -4.8, 0],
          ['peg-shelves', 3.9, FLOOR, -4.8, 0],
          ['peg-rails', -6.5, FLOOR, -2.5, 90],
          ['fitting-hooks', -6.5, FLOOR, 0.6, 90],
          ['peg-rails', -6.5, FLOOR, 2.7, 90],
          ['peg-shelves', 6.5, FLOOR, -1.9, -90],
          ['peg-rails', 6.5, FLOOR, 2.2, -90],
          ['peg-lamp', -2.05, FLOOR + 2.6, -4.8, 0],
          ['peg-lamp', 2.05, FLOOR + 2.6, -4.8, 0],
        ],
        blocking: {
          'dress-form': 0.6,
          'peg-round': 0.75,
          'peg-hats': 0.6,
          'peg-rails': 1,
          'peg-shelves': 1,
          'fitting-pouf': 0.8,
          'hat-boxes': 0.85,
          'great-glass': 0.8,
          'fitting-hooks': 0.6,
        },
      },
    ],
    doors: [
      {
        id: 'last-peg-door',
        kind: 'door',
        a: {
          ...at.boutique(-0.86, 2.2),
          reach: 1.4,
          label: 'Go in',
          stand: { ...at.boutique(-0.86, 3), facing: turnedOn('boutique') },
        },
        b: {
          room: 'last-peg',
          x: 0.35,
          z: 2.45,
          reach: 0.7,
          label: 'Go out',
          stand: { x: 0.35, z: 1.2, facing: 180 },
        },
      },
      {
        // One walks through a curtain, and does not knock.
        id: 'last-peg-curtain',
        kind: 'door',
        a: {
          room: 'last-peg',
          x: 1.95,
          z: -2.25,
          reach: 0.62,
          label: 'Behind the curtain',
          stand: { x: 1.9, z: -1.15, facing: 0 },
        },
        b: {
          room: 'fitting-room',
          x: 0,
          z: 4.4,
          reach: 0.65,
          label: 'Back to the shop',
          stand: { x: 0, z: 3.1, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'the-showroom',
    name: 'The tackle shop',
    of: 'lanternquay',
    pack: 'quay-shops',
    sentWithin: 14,
    rooms: [
      {
        id: SHOWROOM.room,
        name: 'The tackle shop',
        shape: shapeOf(SHOWROOM.room),
        look: {
          rules: 0xe6d8b8,
          breaks: 0x2f8f8a,
          wears: 'the racks that every rod leans on',
          light: { color: 0xfff0d8, strength: 1.5 },
          soft: { above: 0xeee0c4, below: 0x7a6a54, strength: 1.35 },
          lamps: 0xffb868,
          lampsLit: 0.35,
          dark: 0x15110c,
          underfoot: 'boards',
          rain: 0.45,
          motes: [
            { colors: [0xffffff, 0xf0e0c0, 0xb0a080], rise: -0.05, every: 1.2, shape: 'dot' },
          ],
          sounds: [{ effect: 'ropeCreak', every: [16, 34] }],
        },
        things: [
          ['shop-desk', -3.7, FLOOR, -1.75, 0],
          ...SHOWN.plinths.map(([x, z]) => ['rod-plinth', x, FLOOR, z, 0] as const),
          ['float-case', SHOWN.case.x, FLOOR, SHOWN.case.z, 90],
          ['shop-rug', 0.65, FLOOR, 1.7, 0],
          ['shop-mat', 0, FLOOR, 3.55, 0],
        ],
        hung: [
          ['proud-fish', -3.7, FLOOR + 2.55, -3.9, 0],
          ['shop-rod-rack', 0.4, FLOOR, -3.9, 0],
          ['shop-rod-rack', 3.8, FLOOR, -3.9, 0],
          ['line-reels', -5.6, FLOOR + 1.1, -1.9, 90],
          ['bag-pegs', -5.6, FLOOR, 2.4, 90],
          ['shop-lamp', -1.75, FLOOR + 2.7, -3.9, 0],
          ['shop-lamp', 5.6, FLOOR + 2.7, -1.6, -90],
        ],
        blocking: {
          'shop-desk': 1,
          'rod-plinth': 0.75,
          'float-case': 1,
          'shop-rod-rack': 1,
        },
      },
    ],
    doors: [
      {
        id: 'showroom-door',
        kind: 'door',
        a: {
          ...at.tackle(0, 2.3),
          reach: 1.7,
          label: 'Go in',
          stand: { ...at.tackle(0, 3), facing: turnedOn('tackle') },
        },
        b: {
          room: SHOWROOM.room,
          x: 0,
          z: 3.55,
          reach: 0.75,
          label: 'Go out',
          stand: { x: 0, z: 2.2, facing: 180 },
        },
      },
    ],
  },
];
