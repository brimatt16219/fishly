/**
 * The Plughole (task 5.26): the hole that the city left when it went down, with the sea
 * falling into it. Three landings go down along the wall of water, and under the last of
 * them is the bed, which is dry only while somebody has the plug out (`undertow.ts`).
 * Outlines are in `plugholeInsides.json`, which Blender reads too
 * (tools/models/place_plughole.py).
 */

import type { Inside, InsideRoom, RoomLook, RoomPool, RoomShape } from '../insideTypes.ts';
import { sideWalls } from '../maps/edges.ts';
import type { Row } from '../maps/rows.ts';
import { PLUGHOLE_AT, PLUGHOLE_STAIR } from '../places/plughole.ts';
import type { Corner } from '../types.ts';
import shapes from './plugholeInsides.json' with { type: 'json' };

const BOWL = shapes.rooms['plughole-bowl'];
const BED = shapes.rooms['plughole-bed'];
const TOP = BOWL.raised.top.y;
export const PLUG_MIDDLE = BOWL.raised.middle.y;
const LOW = BOWL.floor;
export const PLUG_BED = BED.floor;
const STAIR = { x: PLUGHOLE_AT.x + PLUGHOLE_STAIR.x, z: PLUGHOLE_AT.z + PLUGHOLE_STAIR.z };

/** Where the chain comes up, on the middle landing. */
export const PLUG_CHAIN = { x: 4.4, z: -4.2 } as const;
/** The hole itself, beside what is left of the water. */
export const PLUG_DRAIN = { x: 6.2, z: 3 } as const;

const FOAM = [0xffffff, 0xd4f0fc, 0x8cc8e4] as const;
const LOOK: RoomLook = {
  rules: 0x4c84a4,
  breaks: 0xe8b83c,
  wears: 'the chain, and whatever else is made of brass',
  light: { color: 0xf0f8ff, strength: 1.5 },
  soft: { above: 0xb8dcf0, below: 0x486c84, strength: 1.4 },
  dark: 0x0c2434,
  underfoot: 'stone',
  motes: [{ colors: FOAM, rise: 0.7, every: 5, shape: 'dot' }],
  sounds: [
    { effect: 'gutterRuns', every: [3, 7] },
    { effect: 'drip', every: [5, 12] },
  ],
};
const GLOW = { rim: 0xc4ecf8, deep: 0x2c7ca4, light: 0x88c8e0 };

const pool = (name: 'top' | 'middle' | 'low', x: number, y: number): RoomPool => ({
  area: 'undertow',
  habitat: `falls-${name}`,
  pool: name,
  glow: GLOW,
  shines: [
    { x: x - 4, y: y + 1, z: -8 },
    { x: x + 4, y: y + 1, z: -8 },
  ],
});
/** Steps down along x, from a brink to the landing under it. */
const steps = (brink: number, y: number): Row => ['plug-steps', brink + 0.675, y, 3, 90];
const beside = (brink: number): Corner[][] =>
  sideWalls({ x: brink + 0.7, z: 3, width: 1.3, depth: 2.8 }, 'x');

const FALLS: InsideRoom = {
  id: 'plughole-bowl',
  name: 'The Plughole',
  shape: BOWL as unknown as RoomShape,
  openAir: true,
  look: LOOK,
  pools: [pool('top', -13, 2.3), pool('middle', 0, 1.25), pool('low', 13, 0.24)],
  falls: [
    { x: -12.4, z: -12.9, out: 0.7, from: 9, to: 2.3, width: 4.4 },
    { x: -2.8, z: -12.9, out: 0.8, from: 9, to: 1.25, width: 5.2 },
    { x: 3.6, z: -12.9, out: 0.6, from: 9, to: 1.25, width: 3.4 },
    { x: 11.4, z: -12.9, out: 0.8, from: 9, to: 0.24, width: 5.4 },
  ],
  walkways: [steps(-7, PLUG_MIDDLE), steps(7, LOW)],
  walls: [...beside(-7), ...beside(7)],
  things: [
    ['plug-rib', -7, 0, -9.5, 0, 0],
    ['plug-rib', 7, 0, -9.5, 0, 1],
    ['plug-stair-up', -17.6, TOP, 4.8, 120],
    ['plug-post', PLUG_CHAIN.x, PLUG_MIDDLE, PLUG_CHAIN.z, 0],
    ['plug-stair-down', 18, LOW, 3.4, -90],
    ['plug-desk', -3.6, PLUG_MIDDLE, 7, 180],
    ['plug-sign', -8.6, TOP, 6.4, 0],
    ['bit-lamp-post', -8.2, TOP, -4.4, 0, 0],
    ['bit-lamp-post', -5.6, PLUG_MIDDLE, -4.6, 0, 1],
    ['bit-lamp-post', 18.4, LOW, -4.6, 0, 0],
    ['bit-bucket', 1.4, PLUG_MIDDLE, 7.4, 0, 0],
    ['bit-bucket', 2.4, PLUG_MIDDLE, 7.8, 0, 1],
    ['bit-stool', -1.6, PLUG_MIDDLE, 7.4, 0, 0],
    ['bit-coil', 9, LOW, 7.4],
    ['bit-crate', -18.6, TOP, -3.6, 20, 0],
    ['bit-keg', 14.4, LOW, 7.8, 0, 1],
  ],
  blocking: {
    'plug-rib': 1,
    'plug-stair-up': 0.7,
    'plug-stair-down': 0.7,
    'plug-post': 0.6,
    'plug-desk': 0.9,
    'plug-sign': 0.6,
  },
};

const BOTTOM: InsideRoom = {
  id: 'plughole-bed',
  name: 'Where the Plug Was',
  shape: BED as unknown as RoomShape,
  look: {
    ...LOOK,
    rules: 0x3c6478,
    wears: 'whatever fell in and is made of brass',
    soft: { above: 0x9cc8dc, below: 0x4c5c68, strength: 1.5 },
    sounds: [
      { effect: 'drip', every: [2, 5] },
      { effect: 'gutterRuns', every: [5, 10] },
    ],
  },
  pools: [
    {
      area: 'undertow',
      habitat: 'plug-bed',
      pool: 'bed',
      glow: { rim: 0xb4e0e4, deep: 0x2c6070, light: 0x78b8c0 },
      shines: [
        { x: -5, y: 1.6, z: -4 },
        { x: 5, y: 1.6, z: -4 },
        { x: 0, y: 1.6, z: 1 },
      ],
    },
  ],
  things: [
    ['plug-drain', PLUG_DRAIN.x, PLUG_BED, PLUG_DRAIN.z, 0],
    ['plug-itself', -7, PLUG_BED, 2.6, 20],
    ['plug-stair-foot', 0, PLUG_BED, 9.6, 180],
    ['plug-lost', -5.4, PLUG_BED, 7, 0, 0],
    ['plug-lost', 7.8, PLUG_BED, -1.2, 40, 1],
    ['plug-lost', 3.8, PLUG_BED, 8, 200, 2],
    ['plug-lost', -8.4, PLUG_BED, -1.6, 90, 2],
    ['bit-lamp-post', -8.4, PLUG_BED, 5.2, 0, 0],
    ['bit-lamp-post', 8.4, PLUG_BED, -4.4, 0, 1],
  ],
  blocking: {
    'plug-drain': 0.8,
    'plug-itself': 0.9,
    'plug-stair-foot': 0.7,
    'plug-lost': 0.7,
  },
};

export const PLUGHOLE_INSIDE: Inside = {
  id: 'inside-plughole',
  name: 'The Plughole',
  of: 'plughole',
  pack: 'plughole',
  rooms: [FALLS, BOTTOM],
  doors: [
    {
      id: 'plughole-stair',
      kind: 'stairs',
      a: {
        x: STAIR.x,
        z: STAIR.z + 1.7,
        reach: 1.5,
        label: 'Down the hole',
        stand: { x: STAIR.x, z: STAIR.z + 3.6, facing: 0 },
      },
      b: {
        room: 'plughole-bowl',
        x: -16.8,
        z: 4.4,
        reach: 1.2,
        label: 'Up to the sea',
        stand: { x: -14.6, z: 2.4, facing: 150 },
      },
    },
    {
      id: 'plughole-last-stair',
      kind: 'ladder',
      a: {
        room: 'plughole-bowl',
        x: 16.8,
        z: 3.4,
        reach: 1.7,
        label: 'Down the last stair',
        stand: { x: 14.2, z: 3.4, facing: -90 },
      },
      b: {
        room: 'plughole-bed',
        x: 0,
        z: 8.4,
        reach: 1.6,
        label: 'Up to the landing',
        stand: { x: 0, z: 5.8, facing: 180 },
      },
      opens: { plug: true },
      shut: 'Water stands over the last stair. There must be a plug down there, on some chain.',
    },
  ],
};
