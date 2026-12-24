/**
 * What lies within Lashings (task 5.67.4): the Unpaid Bill, a tavern for the
 * dead in the ship that hangs over the lagoon, with a window one fishes out of;
 * the hold behind the stalls, where a table is laid for thirteen; the Strongroom
 * with its seven locks; and what they were all locking up.
 *
 * The outlines are in `lashInsides.json`, which Blender builds the shells from
 * (`tools/models/inside_lash.py`). Who is in it and what they ask is in
 * `lashTale.ts`, the round of drinks in `unpaidBill.ts`, the case in `plates.ts`.
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { inSea, onShip } from '../places/lashings/at.ts';
import { type WreckId, wreckAngle } from '../places/lashings/ships.ts';
import shapes from './lashInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The boards of the tavern, and the floors below. */
export const BILL = 2;
export const HOLD = 1;
const T = BILL + 0.79;

/** A spot on a ship of the ring in the sea, and which way somebody faces there who looks down her to the lagoon. */
const on = (id: WreckId, u: number, v: number) => inSea(onShip(wreckAngle(id)).at(u, v));
const bowwards = (id: WreckId): number => onShip(wreckAngle(id)).turn - 360;

/** The tables that the dead sit at, and the one that is free. */
const TABLES = [
  [-3, 0.4],
  [0.8, 2.8],
  [3.6, -1.2],
] as const;
export const FREE_TABLE = { x: 5.8, z: 2.6 } as const;
/** Where the long table stands in the hold, and the place at its end that nobody is laid for. */
export const LONG_TABLE = { x: 5, z: 0.2 } as const;
export const THIRTEENTH = { x: 9.5, z: 0.2 } as const;
/** The four doors along the back of the hold, by what lies behind them. */
export const CABINS = [
  { id: 'rope-locker', x: -8.6 },
  { id: 'clock-cabin', x: -5.2 },
  { id: 'treacle-store', x: -1.8 },
  { id: 'chart-room', x: 1.6 },
] as const;
/** The seven locks, round the walls of their room, each looking at whoever stands in the middle. */
export const LOCK_SPOTS = [
  { x: -4.3, z: 3, turn: 125 },
  { x: -5.3, z: 0.2, turn: 92 },
  { x: -4.4, z: -2.7, turn: 58 },
  { x: -2.2, z: -4.5, turn: 26 },
  { x: 2.2, z: -4.5, turn: -26 },
  { x: 4.4, z: -2.7, turn: -58 },
  { x: 5.3, z: 0.2, turn: -92 },
] as const;

export const LASH_INSIDES: readonly Inside[] = [
  {
    id: 'the-hung-ship',
    name: 'The hung ship',
    of: 'lashings',
    pack: 'lash',
    rooms: [
      {
        id: 'unpaid-bill',
        name: 'The Unpaid Bill',
        shape: shapeOf('unpaid-bill'),
        look: {
          rules: 0x9cc0d6,
          breaks: 0xffb84a,
          wears: 'one real candle, on the bar',
          light: { color: 0xdcecff, strength: 0.95 },
          soft: { above: 0xa4c4dc, below: 0x54708a, strength: 1.3 },
          lamps: 0xffb050,
          lampsLit: 0.75,
          dark: 0x0b1420,
          underfoot: 'boards',
          rain: 0.35,
          motes: [{ colors: [0xffffff, 0xd4ecfa, 0x86a8c0], rise: 0.09, every: 2.2, shape: 'dot' }],
          sounds: [
            { effect: 'hullGroan', every: [12, 26], at: { x: -2, z: 0 } },
            { effect: 'billPiano', every: [16, 34], at: { x: 8.4, z: -0.4 } },
          ],
        },
        pools: [
          {
            area: 'unpaid-bill',
            habitat: 'long-drop',
            pool: 'drop',
            glow: { rim: 0xbfe8e4, deep: 0x2a6a70, light: 0xfff0c8 },
            shines: [
              { x: -2.6, y: 2.6, z: -5.6 },
              { x: 2.6, y: 2.6, z: -5.6 },
            ],
          },
        ],
        things: [
          ['bill-window', 0, BILL, -4.72, 0],
          ['bill-bar', -7.2, BILL, -1.2, 90],
          ['bill-candle', -7.2, BILL + 1.12, 0.3, 0],
          ['bill-piano', 8.6, BILL, -0.4, -90],
          ['bit-stool', 7.5, BILL, -0.4, 0, 0, 1, 0, 'chalk'],
          ...TABLES.flatMap(([x, z]) => [
            ['bill-table', x, BILL, z, 0] as const,
            ['bit-stool', x - 1, BILL, z, 0, 0, 1, 0, 'chalk'] as const,
            ['bit-stool', x + 1, BILL, z, 0, 0, 1, 0, 'chalk'] as const,
          ]),
          ['bill-table', FREE_TABLE.x, BILL, FREE_TABLE.z, 0],
          ['bit-stool', FREE_TABLE.x - 1, BILL, FREE_TABLE.z, 0, 0, 1, 0, 'brine'],
          ['bit-stool', FREE_TABLE.x + 1, BILL, FREE_TABLE.z, 0, 0, 1, 0, 'brine'],
          ['bit-chess', FREE_TABLE.x, T, FREE_TABLE.z, 20],
          ['bill-mat', -6.4, BILL, 4.35, 0],
          ['bill-stove', -6.2, BILL, -3.95, 0],
          ['bit-keg', -8.7, BILL, 2.4, 0, 0, 1, 0, 'chalk'],
          ['bit-keg', -8.7, BILL, 3.2, 0, 1, 1, 0, 'chalk'],
          ['bit-coil', -8.4, BILL, 4.2, 0, 0, 1, 0, 'chalk'],
        ],
        hung: [
          ['bill-shelves', -9.36, BILL, -1.2, 90],
          ['bill-slate', -7.4, BILL, -4.56, 0],
          ['bill-portrait', 9.76, BILL, -1.4, -90],
        ],
        blocking: {
          'bill-window': 0.6,
          'bill-bar': 1,
          'bill-piano': 1,
          'bill-table': 0.9,
          'bill-stove': 0.9,
        },
      },
    ],
    doors: [
      {
        id: 'third-gangway',
        kind: 'stairs',
        opens: { ranks: { bailers: 5, searchers: 5 } },
        shut: 'The gangway is in. It is let down for whoever has the last rank with both the other crews.',
        a: {
          ...on('square', 0.2, 10),
          reach: 1.3,
          label: 'Go up the gangway',
          stand: { ...on('square', 0.3, 8.9), facing: bowwards('square') + 180 },
        },
        b: {
          room: 'unpaid-bill',
          x: -6.4,
          z: 4.75,
          reach: 0.75,
          label: 'Down to the living',
          stand: { x: -6.4, z: 3.4, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'behind-the-soup',
    name: 'Behind the soup',
    of: 'lashings',
    pack: 'lash',
    rooms: [
      {
        id: 'lash-hold',
        name: 'The long hold',
        shape: shapeOf('lash-hold'),
        look: {
          rules: 0x7a4a34,
          breaks: 0x5fd0c0,
          wears: 'the black pool, the one lit thing',
          light: { color: 0xffdcb8, strength: 1.05 },
          soft: { above: 0xcaa080, below: 0x6a4838, strength: 1.45 },
          lamps: 0xffa850,
          lampsLit: 0.55,
          dark: 0x140b08,
          underfoot: 'boards',
          rain: 0.2,
          motes: [
            { colors: [0xffe8c8, 0xc89870, 0x7a5a44], rise: -0.05, every: 1.6, shape: 'dot' },
          ],
          sounds: [
            { effect: 'hullGroan', every: [9, 20], at: { x: -8, z: -4 } },
            { effect: 'bilgeDrip', every: [4, 9], at: { x: -5, z: 1.6 } },
          ],
        },
        pools: [
          {
            area: 'lashings',
            habitat: 'dregs',
            pool: 'bilge',
            glow: { rim: 0xa8f4e4, deep: 0x1f5a5c, light: 0xe8fff8 },
            shines: [
              { x: -4.9, y: 1.7, z: -0.6 },
              { x: -1.8, y: 1.7, z: 1.6 },
              { x: -8, y: 1.7, z: 1.6 },
            ],
          },
        ],
        things: [
          ['mess-table', LONG_TABLE.x, HOLD, LONG_TABLE.z, 0],
          ['hold-trunks', -10.2, HOLD, 3.2, 20, 0],
          ['hold-trunks', -0.6, HOLD, 3.7, -10, 1],
          ['bit-chest', 10.9, HOLD, -3.1, -40, 1, 1, 0, 'plum'],
          ['bit-crate', 11.2, HOLD, -1.8, 10, 0, 1, 0, 'mustard'],
          ['bit-keg', 11.4, HOLD, 2.4, 0, 0],
          ['bit-keg', 10.9, HOLD, 3.2, 0, 1, 1, 0, 'brine'],
          ['bit-lamp-hand', 11.2, HOLD + 0.62, -1.8, 0],
          ['bit-lamp-hand', -11, HOLD, -3.3, 0],
          ['bit-stool', -10.6, HOLD, -2.4, 0, 0, 1, 0, 'navy'],
          ['bit-legs', 4.2, HOLD, 3.9, 0, 0, 1, 0, 'mustard'],
          ['bit-case', 3, HOLD, 4, 0, 0, 1, 0, 'brine'],
          ['hold-mat', 8.2, HOLD, 4, 0],
          ['rig-lights', 5, 3.7, 0.2, 0, 1, 1, 0, 'mustard'],
        ],
        hung: [
          ...CABINS.map(({ x }, i) => ['hold-door', x, HOLD, -4.56, 0, i] as const),
          ['vault-way', -12.36, HOLD, 0, 90],
          ['bit-trophy', 5.6, HOLD + 0.4, -4.56, 0],
          ['bit-trophy', 8.6, HOLD + 0.4, -4.56, 0],
        ],
        blocking: { 'mess-table': 1, 'hold-trunks': 0.85 },
      },
      {
        id: 'strongroom',
        name: 'The Strongroom',
        shape: shapeOf('strongroom'),
        look: {
          rules: 0x3c4048,
          breaks: 0xf2c04c,
          wears: 'seven keyholes, and what light there is behind them',
          light: { color: 0xe8ecf4, strength: 1.1 },
          soft: { above: 0x9aa2b0, below: 0x5a5e68, strength: 1.4 },
          lamps: 0xffc860,
          lampsLit: 0.6,
          dark: 0x0a0b0e,
          underfoot: 'stone',
          sounds: [{ effect: 'boltTurn', every: [9, 21], at: { x: 0, z: -5 } }],
        },
        turns: [
          {
            once: { quest: { id: 'owing', from: 4 } },
            look: { light: { color: 0xfff0d0, strength: 1.2 }, lampsLit: 0.8 },
            shines: [{ x: 0, y: 2.6, z: -5, color: 0xfff4e0 }],
          },
        ],
        things: [
          ['vault-seal', 0, HOLD, 0, 0],
          ['bit-lamp-tall', 4.3, HOLD, 3, 0, 0, 1, 0, 'mustard'],
          ['hold-mat', 0, HOLD, 5.2, 0],
        ],
        hung: [['vault-door', 0, HOLD, -5.96, 0]],
      },
      {
        id: 'white-room',
        name: 'What it was',
        shape: shapeOf('white-room'),
        look: {
          rules: 0xf4f1ea,
          breaks: 0x2a2c34,
          wears: 'the ink of one book',
          light: { color: 0xffffff, strength: 1.25 },
          soft: { above: 0xffffff, below: 0xd8d4cc, strength: 1.2 },
          lamps: 0xffe8c0,
          lampsLit: 0.3,
          dark: 0xd8d6d0,
          underfoot: 'boards',
        },
        things: [
          ['ledger-desk', 0, HOLD, -1, 0],
          ['hold-mat', 0, HOLD, 2.3, 0],
        ],
        hung: [['debt-shelf', 0, HOLD, -2.96, 0]],
        blocking: { 'ledger-desk': 1 },
      },
    ],
    doors: [
      {
        id: 'behind-the-stall',
        kind: 'stairs',
        a: {
          ...on('soup', -0.6, -8.4),
          reach: 1.2,
          label: 'Go down behind it',
          stand: { ...on('soup', -0.5, -7.3), facing: bowwards('soup') },
        },
        b: {
          room: 'lash-hold',
          x: 8.2,
          z: 4.4,
          reach: 0.75,
          label: 'Up to the soup',
          stand: { x: 8.2, z: 3, facing: 180 },
        },
      },
      {
        id: 'strongroom-way',
        kind: 'door',
        opens: { quest: { id: 'owing', from: 3 } },
        shut: 'It has no handle on this side. The gentleman beside it has the key, and looks as if he hoped to be asked.',
        a: {
          room: 'lash-hold',
          x: -11.8,
          z: 0,
          reach: 0.8,
          label: 'Try the iron door',
          stand: { x: -10.2, z: 0, facing: 90 },
        },
        b: {
          room: 'strongroom',
          x: 0,
          z: 5.7,
          reach: 0.75,
          label: 'Back to the hold',
          stand: { x: 0, z: 4, facing: 180 },
        },
      },
      {
        id: 'seventh-door',
        kind: 'door',
        opens: { quest: { id: 'owing', from: 4 } },
        shut: 'Seven bolts, one for each of them. It will not open for six.',
        a: {
          room: 'strongroom',
          x: 0,
          z: -5.4,
          reach: 0.8,
          label: 'Push the great door',
          stand: { x: 0, z: -3.8, facing: 0 },
        },
        b: {
          room: 'white-room',
          x: 0,
          z: 2.8,
          reach: 0.7,
          label: 'Leave it open',
          stand: { x: 0, z: 1.4, facing: 180 },
        },
      },
    ],
  },
];
