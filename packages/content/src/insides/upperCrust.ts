/**
 * Upper Crust (task 5.73.3): somebody hollowed out a loaf as large as a hill, under the
 * roots of Windfall Orchard, and moved in. Three warm rooms of crumb: the heel with its
 * windows of sugar, the kitchen, and a pool of marmalade that lights the last of them.
 *
 * The outlines are in `upperCrust.json`, which Blender builds the shells from
 * (`tools/models/inside_upper_crust.py`); the baker and her errand in `upperCrustFolk.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { ORCHARD_AT } from '../places/windfallOrchard.ts';
import shapes from './upperCrust.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<
  'crust-heel' | 'crust-kitchen' | 'crust-marmalade',
  RoomShape
>;
export const CRUST_FLOOR = 1;
/** The hole between two roots, in the back of the orchard, round its middle. */
export const CRUST_HOLE = { x: -16.4, z: -9.6 } as const;
const out = { x: ORCHARD_AT.x + CRUST_HOLE.x, z: ORCHARD_AT.z + CRUST_HOLE.z };

const heel: InsideRoom = {
  id: 'crust-heel',
  name: 'The Heel',
  shape: rooms['crust-heel'],
  look: {
    rules: 0xc98a4a,
    breaks: 0xff9ec4,
    wears: 'three windows of boiled sugar, and what falls through them',
    light: { color: 0xffe2b0, strength: 1.05 },
    soft: { above: 0xf0c48c, below: 0x9a6438, strength: 1.35 },
    lamps: 0xffb4cc,
    lampsLit: 0.5,
    dark: 0x1c0e06,
    underfoot: 'sand',
    motes: [{ colors: [0xfff4dc, 0xf0cc90, 0xb07840], rise: -0.25, every: 2, shape: 'dot' }],
    sounds: [{ effect: 'crustCreak', every: [9, 20] }],
  },
  things: [
    ['crust-counter', -2.6, CRUST_FLOOR, -2, 0],
    ['crust-rack', -5, CRUST_FLOOR, 1.4, 90],
    ['crust-crumbs', 4.6, CRUST_FLOOR, 1.8, 30, 0],
    ['crust-crumbs', -4.4, CRUST_FLOOR, 3.8, 110, 1],
    ['crust-mat', 0, CRUST_FLOOR, 4.7, 0],
    ['bit-lamp-candles', -3.2, CRUST_FLOOR + 1.02, -2, 0],
    ['bit-basket', 1, CRUST_FLOOR, -3.4, 20],
  ],
  hung: [
    ['crust-window', -4.2, CRUST_FLOOR, -4.5, 0, 0],
    ['crust-window', 0.4, CRUST_FLOOR, -4.5, 0, 1],
    ['crust-door', 3.8, CRUST_FLOOR, -4.5, 0],
    ['crust-window', -6, CRUST_FLOOR, -1.4, 90, 2],
  ],
  blocking: {
    'crust-counter': 0.94,
    'crust-rack': 0.9,
    'crust-crumbs': 0.6,
  },
};

const kitchen: InsideRoom = {
  id: 'crust-kitchen',
  name: 'The Soft Part',
  shape: rooms['crust-kitchen'],
  look: {
    rules: 0xf2dcae,
    breaks: 0xff7a2c,
    wears: 'the mouth of the oven',
    light: { color: 0xfff0d0, strength: 1.05 },
    soft: { above: 0xffe8c0, below: 0xc08850, strength: 1.4 },
    lamps: 0xff9a4c,
    lampsLit: 0.7,
    dark: 0x20120a,
    underfoot: 'sand',
    motes: [{ colors: [0xffffff, 0xfff0d0, 0xe0c090], rise: 0.35, every: 2.4, shape: 'dot' }],
    sounds: [
      { effect: 'crustCreak', every: [14, 30] },
      { effect: 'dough', every: [6, 13], at: { x: -4.6, z: -1.6 } },
    ],
  },
  things: [
    ['crust-oven', 0, CRUST_FLOOR, -5.6, 0],
    ['crust-table', -1.4, CRUST_FLOOR, 0, 0],
    ['crust-trough', -5.4, CRUST_FLOOR, -1.6, 90],
    ['crust-toast', 6.2, CRUST_FLOOR, 1.2, -90],
    ['crust-sacks', -5.6, CRUST_FLOOR, 3.4, 60],
    ['crust-nibbled', 5.6, CRUST_FLOOR, 4.2, -130],
    ['crust-mat', -4, CRUST_FLOOR, 5.7, 0],
    ['bit-stool', 1.4, CRUST_FLOOR, 0.6, 0],
    ['bit-stool', -4, CRUST_FLOOR, 0.8, 0],
    ['bit-broom', -6.6, CRUST_FLOOR, 1.4, 30],
  ],
  hung: [['crust-door', 4.6, CRUST_FLOOR, -7, 0]],
  blocking: {
    'crust-oven': 0.94,
    'crust-table': 0.92,
    'crust-trough': 0.9,
    'crust-toast': 0.9,
    'crust-sacks': 0.8,
    'crust-nibbled': 0.7,
  },
};

const marmalade: InsideRoom = {
  id: 'crust-marmalade',
  name: 'The Marmalade',
  shape: rooms['crust-marmalade'],
  look: {
    rules: 0x8a4a1c,
    breaks: 0xffa81c,
    wears: 'the marmalade, which is the only lamp',
    light: { color: 0xffcc80, strength: 0.72 },
    soft: { above: 0xd88830, below: 0xb05c18, strength: 1.35 },
    lamps: 0xffb030,
    lampsLit: 0.7,
    dark: 0x180a02,
    underfoot: 'sand',
    motes: [{ colors: [0xfff0b0, 0xffb83c, 0xb8601c], rise: 0.45, every: 2.6, shape: 'ring' }],
    sounds: [
      { effect: 'glop', every: [4, 10], at: { x: 0, z: -0.6 } },
      { effect: 'crustCreak', every: [18, 34] },
    ],
  },
  pools: [
    {
      area: 'midway-isles',
      habitat: 'marmalade',
      pool: 'marmalade',
      glow: { rim: 0xffe07c, deep: 0xd86a10, light: 0xfff4c0 },
      shines: [
        { x: -3.4, y: 1.7, z: 1.6 },
        { x: 3.2, y: 1.7, z: -1.8 },
      ],
    },
  ],
  things: [
    ['crust-peel', -2, 0.62, -1.6, 20, 0],
    ['crust-peel', 2.6, 0.62, 0.8, 130, 1],
    ['crust-peel', -0.2, 0.62, 1.9, 70, 0],
    ['crust-spoon', -5.6, CRUST_FLOOR, -5.4, 34],
    ['crust-jars', 5.4, CRUST_FLOOR, -5.8, -20],
    ['crust-jars', -7.6, CRUST_FLOOR, 1.2, 80],
    ['crust-crumbs', 7.6, CRUST_FLOOR, 2.8, 0, 0],
    ['crust-crumbs', 7.6, CRUST_FLOOR, -3.4, 200, 1],
    ['crust-crumbs', -5.6, CRUST_FLOOR, 5.6, 60, 1],
    ['crust-mat', 0, CRUST_FLOOR, 6.7, 0],
  ],
  hung: [['crust-soft-spot', 0.6, CRUST_FLOOR, -7.5, 0]],
  blocking: {
    'crust-spoon': 0.5,
    'crust-jars': 0.85,
    'crust-crumbs': 0.6,
  },
};

export const UPPER_CRUST: Inside = {
  id: 'upper-crust',
  name: 'Upper Crust',
  of: 'windfall-orchard',
  pack: 'upper-crust',
  rooms: [heel, kitchen, marmalade],
  doors: [
    {
      id: 'crust-hole',
      kind: 'crawl',
      a: {
        x: out.x,
        z: out.z + 1.5,
        reach: 1.6,
        label: 'Down between the roots',
        stand: { x: out.x + 0.2, z: out.z + 2.5, facing: 0 },
      },
      b: {
        room: 'crust-heel',
        x: 0,
        z: 4.8,
        reach: 1,
        label: 'Up to the orchard',
        stand: { x: 0, z: 3.4, facing: 180 },
      },
    },
    {
      id: 'crust-inner',
      kind: 'door',
      a: {
        room: 'crust-heel',
        x: 3.8,
        z: -4.1,
        reach: 1,
        label: 'Into the soft part',
        stand: { x: 3.8, z: -2.7, facing: 0 },
      },
      b: {
        room: 'crust-kitchen',
        x: -4,
        z: 5.8,
        reach: 1,
        label: 'Back to the heel',
        stand: { x: -4, z: 4.4, facing: 180 },
      },
    },
    {
      id: 'crust-pantry',
      kind: 'door',
      a: {
        room: 'crust-kitchen',
        x: 4.6,
        z: -6.6,
        reach: 1,
        label: 'Where it shines',
        stand: { x: 4.6, z: -5.2, facing: 0 },
      },
      b: {
        room: 'crust-marmalade',
        x: 0,
        z: 6.8,
        reach: 1,
        label: 'Back to the kitchen',
        stand: { x: 0, z: 5.4, facing: 180 },
      },
    },
  ],
};
