import type { Inside, RoomShape } from '../insideTypes.ts';
import { onHollowkeel } from '../places/hollowkeel/at.ts';
import { MAST_FOOT, TAVERN_DOOR } from '../places/hollowkeel/ship.ts';
import shapes from './hollowkeelInsides.json' with { type: 'json' };

/**
 * What lies within Hollowkeel (task 5.133): the Last Orders, the tavern in the stern of
 * the Compromise, with one bar that has been two since the night she struck; and the
 * crow's nest at the top of her foremast, from which the whole island is small. The
 * outlines are in `hollowkeelInsides.json`, which Blender builds the shells from
 * (`tools/models/inside_hollowkeel.py`).
 */
const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of both rooms. */
export const KEEL_FLOOR = 1;
const FLOOR = KEEL_FLOOR;
/** How far below the crow's nest the island lies, drawn small. */
const FAR_DOWN = -9.4;

/** The table that has been laid for two, for ninety years. */
export const TABLE_FOR_TWO = { x: -4.9, z: 0.6 } as const;
export const SLATE = { x: 3.6, z: -4.2 } as const;
export const NEST_GLASS = { x: 1.9, z: 1.5 } as const;

const TABLES = [
  [-1.6, 2.4],
  [1.9, 1.2],
] as const;

export const HOLLOWKEEL_INSIDE: Inside = {
  id: 'the-compromise',
  name: 'The Compromise',
  of: 'hollowkeel',
  pack: 'hollowkeel',
  rooms: [
    {
      id: 'last-orders',
      name: 'The Last Orders',
      shape: shapeOf('last-orders'),
      look: {
        rules: 0x5a4a3c,
        breaks: 0x8fe0a0,
        wears: 'the fire in the stove, which is green, and the stern windows',
        light: { color: 0xf0e4c8, strength: 1.05 },
        soft: { above: 0xb8c0a4, below: 0x5c5a4c, strength: 1.4 },
        lamps: 0xa0e8a8,
        lampsLit: 0.6,
        dark: 0x0e120f,
        underfoot: 'boards',
        rain: 0.3,
        motes: [{ colors: [0xd4f0d0, 0x9cc8a4, 0x6c8c74], rise: 0.08, every: 2, shape: 'dot' }],
        sounds: [{ effect: 'hullGroan', every: [12, 26], at: { x: -5, z: -2 } }],
      },
      things: [
        ['orders-bar', 0.4, FLOOR, -2.7, 0],
        ['orders-stove', 5.6, FLOOR, 2.9, -90],
        ['orders-table-for-two', TABLE_FOR_TWO.x, FLOOR, TABLE_FOR_TWO.z, 0],
        ...TABLES.flatMap(([x, z], i) => [
          ['orders-cask-table', x, FLOOR, z, i * 40, i] as const,
          ['orders-guest', x - 1.15, FLOOR, z, 90, i] as const,
          ['bit-stool', x + 1.15, FLOOR, z, 0] as const,
        ]),
        ['orders-guest', 1.9, FLOOR, -0.15, 0, 2],
        ['bit-keg', -5.6, FLOOR, -3.6, 0, 0],
        ['bit-keg', -4.7, FLOOR, -3.9, 0, 1],
        ['bit-coil', -4.6, FLOOR, 4, 0],
        ['bit-crate', -3.4, FLOOR, 4, 14, 1],
        ['orders-mat', 6.15, FLOOR, -0.2, 90],
      ],
      hung: [
        ['orders-shelves', 0.4, FLOOR, -4.55, 0],
        ['orders-slate', SLATE.x + 0.7, FLOOR, -4.55, 0],
        ['orders-stern-windows', -7.35, FLOOR, 0, 90],
      ],
      blocking: {
        'orders-bar': 1,
        'orders-stove': 0.9,
        'orders-table-for-two': 0.95,
        'orders-cask-table': 0.85,
        'orders-guest': 0.6,
      },
    },
    {
      id: 'crows-nest',
      name: "The crow's nest",
      shape: shapeOf('crows-nest'),
      // It has the light of the sky. What is written here only stands in for it.
      openAir: true,
      lightOf: 'hollowkeel',
      view: { zoom: 1, down: 4.4 },
      look: {
        rules: 0x6c8c8c,
        breaks: 0x9cf0a8,
        wears: 'the green lanterns of the ship, a long way down',
        light: { color: 0xf0f8f0, strength: 1.5 },
        soft: { above: 0xc8dcd8, below: 0x74868a, strength: 1.3 },
        dark: 0x22505c,
        sounds: [
          { effect: 'ropeCreak', every: [7, 16], at: { x: 0, z: 0 } },
          { effect: 'gull', every: [18, 40] },
        ],
      },
      things: [
        ['nest-rail', 0, FLOOR, 0, 0],
        ['nest-mast', 0, FLOOR, 0, 0],
        ['nest-hatch', -1.6, FLOOR, 1.3, 0],
        ['nest-glass', NEST_GLASS.x, FLOOR, NEST_GLASS.z, 45],
        ['nest-shaft', 0, FAR_DOWN, 0, 0],
        ['little-keel-sea', 0, FAR_DOWN, 0, 0],
        ['little-keel-land', 0, FAR_DOWN, 0, 0],
        ['little-keel-road', 0, FAR_DOWN, 0, 0],
        ['little-keel-ship', 0, FAR_DOWN, 0, 0],
        ['little-keel-row', 0, FAR_DOWN, 0, 0],
        ['little-keel-rest', 0, FAR_DOWN, 0, 0],
      ],
      blocking: { 'nest-mast': 0.9, 'nest-glass': 0.7 },
    },
  ],
  doors: [
    {
      id: 'last-orders-door',
      kind: 'door',
      a: {
        ...onHollowkeel(TAVERN_DOOR.x + 0.4, TAVERN_DOOR.z),
        reach: 1.7,
        label: 'Go in',
        stand: { ...onHollowkeel(TAVERN_DOOR.x + 1.6, TAVERN_DOOR.z), facing: 90 },
      },
      b: {
        room: 'last-orders',
        x: 6.2,
        z: -0.2,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 4.7, z: -0.2, facing: -90 },
      },
    },
    {
      id: 'up-the-foremast',
      kind: 'ladder',
      a: {
        ...onHollowkeel(MAST_FOOT.x, MAST_FOOT.z + 1.5),
        reach: 1.7,
        label: 'Climb the mast',
        stand: { ...onHollowkeel(MAST_FOOT.x, MAST_FOOT.z + 2), facing: 0 },
      },
      b: {
        room: 'crows-nest',
        x: -1.6,
        z: 1.3,
        reach: 0.7,
        label: 'Climb down',
        stand: { x: -0.2, z: 1.9, facing: 45 },
      },
    },
  ],
};
