/**
 * What is under the neck of the Upturned Glass (task 5.103): the room where somebody once
 * meant to turn it over again. The slab before it is a door for two, which one alone lifts
 * as well, more slowly (`src/placeTricks.ts`). The outline is in `glassWorks.json`, which
 * Blender builds the shell from (`tools/models/inside_glass_works.py`).
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { GLASS_AT, GLASS_SLAB } from '../places/upturnedGlass.ts';
import shapes from './glassWorks.json' with { type: 'json' };

const shape = shapes.rooms['glass-works'] as unknown as RoomShape;
export const WORKS_FLOOR = shape.floor;
const slab = { x: GLASS_AT.x + GLASS_SLAB.x, z: GLASS_AT.z + GLASS_SLAB.z };

const works: InsideRoom = {
  id: 'glass-works',
  name: 'Under the Neck',
  shape,
  look: {
    rules: 0xa87830,
    breaks: 0x58c8e0,
    wears: 'the last of the sand, which is never quite the last',
    light: { color: 0xffe8b8, strength: 0.85 },
    soft: { above: 0xd8a860, below: 0x6a4420, strength: 1.35 },
    lamps: 0xffd890,
    lampsLit: 0.6,
    dark: 0x1c1208,
    underfoot: 'stone',
    motes: [{ colors: [0xfff0c0, 0xe8c070, 0xb88838], rise: -0.25, every: 0.7, shape: 'dot' }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'last-minute',
      pool: 'minute',
      glow: { rim: 0xa8f0f8, deep: 0x104858, light: 0x58c8e0 },
      shines: [],
    },
  ],
  things: [
    ['works-wheel', -5.7, WORKS_FLOOR, -4.9, 45, 0],
    ['works-wheel', 5.7, WORKS_FLOOR, -4.9, -45, 1],
    ['works-heap', -6.6, WORKS_FLOOR, 1.4, 0],
    ['works-heap', 6.7, WORKS_FLOOR, 0.6, 140],
    ['works-desk', 4.6, WORKS_FLOOR, 5, 215],
    ['works-mat', 0, WORKS_FLOOR, 6.4, 0],
  ],
  blocking: {
    'works-wheel': 0.8,
    'works-heap': 0.7,
    'works-desk': 0.9,
  },
};

export const GLASS_WORKS: Inside = {
  id: 'under-the-neck',
  name: 'Under the Neck',
  of: 'upturned-glass',
  pack: 'glass-works',
  rooms: [works],
  doors: [
    {
      id: 'hour-slab',
      kind: 'door',
      opens: { slab: true },
      shut: 'Too heavy to push. A wheel on either side lifts it: two people at once, or one with patience.',
      a: {
        x: slab.x,
        z: slab.z + 1,
        reach: 1.7,
        label: 'Go under the slab',
        stand: { x: slab.x, z: slab.z + 2.2, facing: 0 },
      },
      b: {
        room: 'glass-works',
        x: 0,
        z: 6.9,
        reach: 1,
        label: 'Up into the sun',
        stand: { x: 0, z: 5.2, facing: 180 },
      },
    },
  ],
};
