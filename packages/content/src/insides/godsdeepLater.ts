import type {
  DoorSide,
  InsideDoor,
  InsideRoom,
  RoomLook,
  RoomPool,
  RoomShape,
} from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { onSoundings } from '../places/godsdeep/at.ts';
import { paintbox } from './paintbox.ts';

/**
 * The rooms that came to the Godsdeep with its second round: the inn of Soundings, in the
 * after-cabin on the quarterdeck; the Draught, where the foot of his blanket has come
 * untucked; the Dormitory with its seven sleepers; and the room at the end of it, which
 * somebody has rented because it was said to be quiet. Outlines are with the others in
 * `godsdeepInsides.json`, models in `tools/models/place_godsdeep_later.py`.
 */

const FLOOR = 1;
const BUNK_ROW = [-5, -1.7, 1.6, 4.9] as const;

/** The inn: its first bunk, by the middle of the room, and where one wakes, on the quarterdeck. */
export const BUNKS = { bed: [-5, -2.3], wakes: [-10, -12.9] } as const;
/** The foot of the blanket along the back of the Draught: its five pins, and the corner one may lift. */
export const HEM = {
  pins: [
    { id: 'first', x: -20, z: -10.4 },
    { id: 'second', x: -10, z: -10.4 },
    { id: 'third', x: 0, z: -10.4 },
    { id: 'fourth', x: 10, z: -10.4 },
    { id: 'fifth', x: 20, z: -10.4 },
  ],
  corner: { x: 25, z: -7 },
} as const;
/** Where one is blown back to, at the door of the Dormitory. */
export const ROW_BEGINS = { x: -28.6, z: 0, facing: 90 } as const;
/** The seven, along both sides, and which way each lies. */
export const SLEEPERS = [
  { x: -21, z: -6, turn: 20 },
  { x: -13.4, z: 6, turn: 165 },
  { x: -6, z: -6, turn: -15 },
  { x: 1.6, z: 6, turn: 190 },
  { x: 9, z: -6, turn: 12 },
  { x: 16.4, z: 6, turn: 170 },
  { x: 23.4, z: -6, turn: -20 },
] as const;

const deep = (name: string, shape: RoomShape) => [
  { kind: 'depth' as const, grade: 3, name, outline: shape.shell },
];
const SNOW = [0xffffff, 0xb8d8f0, 0x5c88b8] as const;

interface Made {
  shapeOf: (id: string) => RoomShape;
  look: RoomLook;
  water: (room: string, pool: string, habitat: string, glow: RoomPool['glow']) => RoomPool;
}

export const laterRooms = ({ shapeOf, look, water }: Made): InsideRoom[] => [
  {
    id: 'sound-bunks',
    name: 'The Level Bunks',
    shape: shapeOf('sound-bunks'),
    look: {
      ...look,
      rules: 0x7c5038,
      breaks: 0x5c98d0,
      wears: 'four blankets without one wrinkle',
      light: { color: 0xffe4c0, strength: 1.15 },
      soft: { above: 0xd0a888, below: 0x4c4058, strength: 1.3 },
      lamps: 0xffb860,
      lampsLit: 0.35,
      dark: 0x100a0c,
      underfoot: 'boards',
      motes: [{ colors: [0xfff4d4, 0xf0c890, 0xa8643c], rise: 0.05, every: 2, shape: 'dot' }],
      sounds: [{ effect: 'ropeCreak', every: [14, 30] }],
    },
    things: [
      ...BUNK_ROW.map((x, i): Row => ['sound-bunk', x, FLOOR, -2.4, 0, i]),
      ['sound-stove', 5.6, FLOOR, 1.4, -90],
      ['bit-stool', -5.4, FLOOR, 1.8, 0],
    ],
    blocking: { 'sound-bunk': 0.9, 'sound-stove': 0.9 },
  },
  {
    id: 'deep-draught',
    name: 'The Draught',
    shape: shapeOf('deep-draught'),
    look: {
      ...look,
      rules: 0x4c88b8,
      breaks: 0xf0f8ff,
      wears: 'the edge of a blanket, and what blows from under it',
      light: { color: 0xd4ecff, strength: 1.2 },
      soft: { above: 0x7cb8e4, below: 0x345080, strength: 1.4 },
      dark: 0x060e1c,
      motes: [
        { colors: [0xffffff, 0xd8f0ff, 0x7cb0dc], rise: 1.3, every: 4, shape: 'plus' },
        { colors: SNOW, rise: -0.2, every: 2, shape: 'dot' },
      ],
      sounds: [
        { effect: 'draughtBlows', every: [5, 9] },
        { effect: 'sleeperBreathes', every: [12, 18] },
      ],
    },
    turns: [
      {
        // Tucked in: warmer, and nothing blows.
        once: { quest: { id: 'a-wrinkle', from: 2 } },
        look: {
          light: { color: 0xf4e8dc, strength: 1.2 },
          soft: { above: 0x94a8dc, below: 0x584c70, strength: 1.4 },
          motes: [{ colors: SNOW, rise: -0.35, every: 3, shape: 'dot' }],
          sounds: [{ effect: 'sleeperBreathes', every: [12, 18] }],
        },
      },
    ],
    pools: [
      water('deep-draught', 'cold', 'table-water', {
        rim: 0xc4ecff,
        deep: 0x1c4c84,
        light: 0x68acd8,
      }),
    ],
    things: [
      ...[-20, -10, 0, 10, 20].map((x, i): Row => ['deep-hem', x, FLOOR, -13.4, 0, i % 2]),
      ['deep-lantern', -22, FLOOR, 7, 0],
      ['deep-lantern', 22, FLOOR, 7, 0],
      ['deep-cairn', -23.6, FLOOR, -4, 20, 0],
      ['deep-sponge', 19.4, FLOOR, 13, 0, 1],
      ['deep-sponge', -18, FLOOR, 13.6, 40, 0],
      ['glim-wands', 24.4, FLOOR, 1, 0, 1],
      ['glim-comb', -17, FLOOR, 1, 0, 0],
    ],
    blocking: {
      'deep-hem': 0.86,
      'deep-lantern': 0.6,
      'deep-cairn': 0.85,
      'deep-sponge': 0.7,
    },
    hazards: deep('the Draught', shapeOf('deep-draught')),
  },
  paintbox({ shapeOf, look, water }),
  {
    id: 'deep-dormitory',
    name: 'The Dormitory',
    shape: shapeOf('deep-dormitory'),
    look: {
      ...look,
      rules: 0x3c4c8c,
      breaks: 0xffd078,
      wears: 'seven night lights, each on its own sleeper',
      light: { color: 0xb8c0f0, strength: 0.95 },
      soft: { above: 0x6c78c0, below: 0x3c3464, strength: 1.25 },
      lamps: 0xffd078,
      dark: 0x060818,
      motes: [{ colors: SNOW, rise: -0.35, every: 2, shape: 'dot' }],
    },
    things: [
      ...SLEEPERS.map(({ x, z, turn }, i): Row => ['deep-sleeper', x, FLOOR, z, turn, i % 3]),
      ['deep-mat', -29.4, FLOOR, 0, 90],
      ['deep-mat', 29.4, FLOOR, 0, 90],
    ],
    blocking: { 'deep-sleeper': 0.8 },
    hazards: deep('the Dormitory', shapeOf('deep-dormitory')),
  },
  {
    id: 'deep-eight',
    name: 'Number Eight',
    shape: shapeOf('deep-eight'),
    look: {
      ...look,
      rules: 0xb0a890,
      breaks: 0xd05c50,
      wears: 'a clock that has been stopped, politely',
      light: { color: 0xfff0dc, strength: 1.15 },
      soft: { above: 0xd8ccb4, below: 0x58505c, strength: 1.3 },
      lamps: 0xffd8a0,
      lampsLit: 0.35,
      dark: 0x0c0a10,
      underfoot: 'boards',
      motes: [{ colors: [0xfff4d4, 0xd8ccb4, 0xb0a890], rise: 0.03, every: 1, shape: 'dot' }],
      sounds: [{ effect: 'sleeperBreathes', every: [7, 9] }],
    },
    things: [
      ['deep-tidy-bed', -3.1, FLOOR, -1.6, 0],
      ['deep-tidy-desk', 2.2, FLOOR, -2.5, 0],
      ['deep-wool-jars', 4, FLOOR, 0.6, -90],
    ],
    hung: [['deep-notes', 0, FLOOR + 1.1, -3.4, 0]],
    blocking: { 'deep-tidy-bed': 0.92, 'deep-tidy-desk': 0.92, 'deep-wool-jars': 0.9 },
    hazards: deep('the Dormitory', shapeOf('deep-eight')),
  },
];

const side = (room: string, x: number, z: number, facing: number, label: string): DoorSide => ({
  room,
  x,
  z,
  reach: 0.95,
  label,
  stand: {
    x: x + Math.round(Math.sin((facing * Math.PI) / 180) * 170) / 100,
    z: z + Math.round(Math.cos((facing * Math.PI) / 180) * 170) / 100,
    facing,
  },
});

/** The door of the after-cabin, which stands at -10.4, -16 and is turned by 30 degrees: 1.3 m left of its middle. */
const CABIN_DOOR = { x: -10.5, z: -13.4 } as const;

export const GODSDEEP_LATER_DOORS: readonly InsideDoor[] = [
  {
    id: 'sound-bunk-door',
    kind: 'door',
    a: {
      ...onSoundings(CABIN_DOOR.x, CABIN_DOOR.z),
      reach: 1.4,
      label: 'To the Level Bunks',
      stand: { ...onSoundings(BUNKS.wakes[0], BUNKS.wakes[1]), facing: 30 },
    },
    b: side('sound-bunks', 0, 3.5, 180, 'Out on deck'),
  },
  {
    id: 'deep-draught-way',
    kind: 'door',
    a: side('deep-table', 24, -21.4, 0, 'Follow the cold'),
    b: side('deep-draught', 0, 16.4, 180, 'To the Long Table'),
  },
  {
    id: 'deep-paintbox-way',
    kind: 'door',
    a: side('deep-ink', 37.4, -1, -90, 'Towards the colours'),
    b: side('deep-paintbox', -25.4, 1, 90, 'Back into the Ink'),
  },
  {
    id: 'deep-dormitory-way',
    kind: 'door',
    a: side('deep-paintbox', 25.4, 1, -90, 'To the Dormitory. Softly'),
    b: side('deep-dormitory', -31.4, 0, 90, 'Back to the Paintbox'),
  },
  {
    id: 'deep-eight-door',
    kind: 'door',
    a: side('deep-dormitory', 31.4, 0, -90, 'Knock at Number Eight'),
    b: side('deep-eight', 0, 3.5, 180, 'To the Dormitory'),
  },
];
