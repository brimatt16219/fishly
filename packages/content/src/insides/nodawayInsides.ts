import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { AIRING, onNodaway, ROCK_DOOR } from '../places/nodaway/at.ts';
import shapes from './nodawayInsides.json' with { type: 'json' };

/**
 * Within Nodaway (task 5.144): the Hollow, the middle of the rock that fell, where something hums in
 * its sleep over the best water of the island; and the Airing Cupboard, where dreams are hung up
 * between two nights. Outlines are in `nodawayInsides.json`, which Blender reads too
 * (`tools/models/inside_nodaway.py`).
 */
export const HOLLOW = 'the-hollow';
export const CUPBOARD = 'airing-cupboard';
/** The hidden place in the cupboard. Whoever has found it may come in from outside as well. */
export const CUPBOARD_FOUND = 'the-airing-cupboard';
/** What hangs over the water of the Hollow, for the page that has it breathe. */
export const HEART = { x: 0.4, y: 4.4, z: -2.8 } as const;

const hollow: InsideRoom = {
  id: HOLLOW,
  name: 'The Hollow',
  shape: shapes.rooms[HOLLOW] as unknown as RoomShape,
  look: {
    rules: 0x7a5cc4,
    breaks: 0xffd877,
    wears: 'the seams, the heart over the water and the lamps',
    light: { color: 0xe4d4ff, strength: 1.15 },
    soft: { above: 0xa890f0, below: 0x4a3a98, strength: 1.3 },
    lamps: 0xffe0a0,
    lampsLit: 0.6,
    dark: 0x1c1648,
    underfoot: 'stone',
    motes: [{ colors: [0xfff4c4, 0xffd877, 0xc9b2ec], rise: 0.16, every: 4, shape: 'dot' }],
    sounds: [{ effect: 'glassHum', every: [5, 10], at: { x: HEART.x, z: HEART.z } }],
  },
  pools: [
    {
      area: 'late-isles',
      habitat: 'heart-water',
      pool: 'heart',
      glow: { rim: 0xfff0c0, deep: 0x2c2478, light: 0xb89cff },
      shines: [{ x: HEART.x, y: 1.6, z: HEART.z }],
    },
  ],
  things: [
    ['heart-crown', 0, 1, -12.2, 0],
    ['heart-crystal', -11.6, 1, -6.6, 20, 0],
    ['heart-crystal', 12.2, 1, -6.4, 200, 1],
    ['heart-crystal', -13.2, 1, 2.2, 90, 2],
    ['heart-cradle', 12.7, 1, 2.6, -90],
    ['heart-crystal', -9, 1, 8.6, 40, 1],
    ['heart-crystal', 8.4, 1, 8.8, 140, 2],
    ['heart-seat', -5.8, 1, 8.2, 150],
    ['heart-seat', 10.9, 1, -1.8, -90],
    ['heart-lamp', -3.4, 1, 10.6, 0],
    ['heart-lamp', 3.6, 1, 10.6, 0],
    ['heart-lamp', -11.2, 1, -2.6, 0],
    ['heart-lamp', 11.4, 1, 5.8, 0],
    ['heart-door', 0, 1, 13.2, 180],
  ],
  hung: [
    ['heart-crumbs', -5.4, 5.6, -7.6, 0, 0],
    ['heart-crumbs', 6.6, 6.4, -6.4, 70, 1],
    ['heart-crumbs', -8.4, 5.2, 3.4, 150, 1],
  ],
  blocking: { 'heart-crystal': 0.7, 'heart-lamp': 0.35, 'heart-seat': 0.85, 'heart-cradle': 0.9 },
};

const airing: InsideRoom = {
  id: CUPBOARD,
  name: 'The Airing Cupboard',
  shape: shapes.rooms[CUPBOARD] as unknown as RoomShape,
  look: {
    rules: 0xf2b6d2,
    breaks: 0x8fdcf0,
    wears: 'the dreams on the lines, and the pipe',
    light: { color: 0xfff0e4, strength: 1.3 },
    soft: { above: 0xffe4f0, below: 0xa884c0, strength: 1.35 },
    lamps: 0xffd8b0,
    lampsLit: 0.7,
    dark: 0x3a2c58,
    underfoot: 'boards',
    motes: [{ colors: [0xffffff, 0xfbeefb, 0xd4f4fa], rise: 0.2, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'kettleSings', every: [8, 14], at: { x: 4.6, z: -3 } }],
  },
  pools: [],
  things: [
    ['airing-line', 0, 1, -2.6, 0, 0],
    ['airing-line', -0.6, 1, -0.4, 0, 1],
    ['airing-boiler', 5, 1, -3.2, 0],
    ['airing-shelf', -4.6, 1, -4.1, 0],
    ['airing-basket', -4.4, 1, 1.4, 30, 0],
    ['airing-basket', 4.4, 1, 1.8, -50, 1],
    ['airing-lamp', 2.2, 1, 2.9, 0],
    ['airing-door', 0, 1, 4.5, 180],
  ],
  hung: [],
  blocking: {
    'airing-boiler': 0.85,
    'airing-shelf': 0.9,
    'airing-basket': 0.75,
    'airing-lamp': 0.4,
  },
};

const rock = onNodaway(ROCK_DOOR.x + 0.6, ROCK_DOOR.z);
const cupboard = onNodaway(AIRING.x, AIRING.z + 0.8);

export const NODAWAY_INSIDES: readonly Inside[] = [
  {
    id: 'within-the-rock',
    name: 'The Hollow',
    of: 'nodaway',
    pack: 'nodaway',
    rooms: [hollow],
    doors: [
      {
        id: 'rock-door',
        kind: 'door',
        a: {
          ...rock,
          reach: 2.2,
          label: 'Into the rock',
          stand: { x: rock.x + 2, z: rock.z, facing: 90 },
        },
        b: {
          room: HOLLOW,
          x: 0,
          z: 12.9,
          reach: 1.4,
          label: 'Out of the rock',
          stand: { x: 0, z: 10.4, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'within-the-cupboard',
    name: 'The Airing Cupboard',
    of: 'nodaway',
    pack: 'nodaway',
    rooms: [airing],
    doors: [
      {
        id: 'cupboard-door',
        kind: 'door',
        opens: { found: CUPBOARD_FOUND },
        shut: 'A cupboard, by itself on a hill. It is shut, and warm, and smells of clean sheets. It seems to open from the inside.',
        a: {
          ...cupboard,
          reach: 1.8,
          label: 'Into the cupboard',
          stand: { x: cupboard.x, z: cupboard.z + 1.6, facing: 0 },
        },
        b: {
          room: CUPBOARD,
          x: 0,
          z: 4.2,
          reach: 1.2,
          label: 'Out of the cupboard',
          stand: { x: 0, z: 2.4, facing: 180 },
        },
      },
    ],
  },
];

/** Where the doors that stand alone put down whoever went through all of them. */
export const CUPBOARD_LANDS = { room: CUPBOARD, x: 0, z: 2.4, facing: 180 } as const;
