/**
 * What is inside Dullstone (task 5.73.6): one hall, violet from floor to roof, which
 * rings. Six great crystals stand round a pool, and light runs from one to the next
 * (`src/geode.ts`). Gems are chipped out of its walls (`src/gems.ts`).
 *
 * The outline is in `geode.json`, which Blender builds the shell from
 * (`tools/models/inside_geode.py`); who is there in `geodeFolk.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { CRACK, DULLSTONE_AT } from '../places/dullstone.ts';
import shapes from './geode.json' with { type: 'json' };

const shape = shapes.rooms.geode as unknown as RoomShape;
export const GEODE_FLOOR = shape.floor;
const out = { x: DULLSTONE_AT.x + CRACK.x, z: DULLSTONE_AT.z + CRACK.z };

/** The crystals that ring when tapped, round the middle of the room, from the way in to the back. */
export const CRYSTALS = [
  { id: 'near-left', x: -5.2, z: 4.8 },
  { id: 'near-right', x: 5.2, z: 4.8 },
  { id: 'mid-left', x: -8.4, z: 0 },
  { id: 'mid-right', x: 8.4, z: 0 },
  { id: 'far-left', x: -6.6, z: -7 },
  { id: 'far-right', x: 6.6, z: -7 },
] as const;
/** The points that hang over the pool, where a light comes to rest: how high the tip of each is. */
export const POINTS = [
  { id: 'violet', x: -3, y: 2.7, z: -3.2 },
  { id: 'amber', x: 3, y: 2.7, z: -3.2 },
  { id: 'green', x: 0, y: 2.5, z: -5 },
] as const;
/** The one small crystal that is glass, and rings a little flat. */
export const FLAT_ONE = { x: 9.3, z: 4.7 } as const;

const geode: InsideRoom = {
  id: 'geode',
  name: 'Inside Dullstone',
  shape,
  look: {
    rules: 0x6a4c9c,
    breaks: 0xf4c860,
    wears: 'the light that runs from crystal to crystal',
    light: { color: 0xd8c8ff, strength: 0.8 },
    soft: { above: 0x9878d0, below: 0x503880, strength: 1.35 },
    lamps: 0xe0b8ff,
    lampsLit: 0.6,
    dark: 0x120a20,
    underfoot: 'stone',
    motes: [
      { colors: [0xffffff, 0xe0c8ff, 0x9c78d8], rise: 0.12, every: 1.4, shape: 'plus' },
      { colors: [0xffffff, 0xffe8a8, 0xc8a0f0], rise: 0, every: 2.6, shape: 'dot' },
    ],
    sounds: [{ effect: 'crystalHum', every: [7, 16] }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'dull-pool',
      pool: 'ringing',
      glow: { rim: 0xc8a8f8, deep: 0x2c1850, light: 0x9c78d8 },
      shines: [],
    },
  ],
  things: [
    ...CRYSTALS.map(({ x, z }, i) => ['geode-crystal', x, GEODE_FLOOR, z, 0, i] as const),
    ['geode-cluster', -10.3, GEODE_FLOOR, 1.6, 70, 0],
    ['geode-cluster', 10.3, GEODE_FLOOR, 2, 250, 1],
    ['geode-cluster', -2.8, GEODE_FLOOR, -9.9, 0, 1],
    ['geode-cluster', 2.4, GEODE_FLOOR, -10, 20, 0],
    ['geode-cluster', -9.9, GEODE_FLOOR, -5.4, 60, 2],
    ['geode-cluster', 9.9, GEODE_FLOOR, -5.2, 300, 2],
    ['geode-cluster', -5.6, GEODE_FLOOR, 8.4, 150, 2],
    ['geode-flat-one', FLAT_ONE.x, GEODE_FLOOR, FLAT_ONE.z, -120],
    ['geode-bench', -8.6, GEODE_FLOOR, 5, 120],
    ['geode-mat', 0, GEODE_FLOOR, 9.1, 0],
  ],
  blocking: {
    'geode-crystal': 0.8,
    'geode-cluster': 0.7,
    'geode-flat-one': 0.7,
    'geode-bench': 0.9,
  },
};

export const GEODE_INSIDE: Inside = {
  id: 'inside-dullstone',
  name: 'Dullstone',
  of: 'dullstone',
  pack: 'geode',
  rooms: [geode],
  doors: [
    {
      id: 'dull-crack',
      kind: 'crawl',
      a: {
        x: out.x,
        z: out.z + 0.7,
        reach: 1.5,
        label: 'Look into the crack',
        stand: { x: out.x, z: out.z + 1.5, facing: 0 },
      },
      b: {
        room: 'geode',
        x: 0,
        z: 9.2,
        reach: 1,
        label: 'Out into the grey',
        stand: { x: 0, z: 7.6, facing: 180 },
      },
    },
  ],
};
