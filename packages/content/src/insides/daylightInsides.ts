/**
 * The Honey Mine of Old Daylight (task 5.69.4): under the hill behind the lake the light has
 * dripped through, and set. Three halls: the first gallery, where it comes through the walls and
 * things stand in them; the pool, amber all the way down; and the last wall, in which the
 * thirteenth stands.
 *
 * The outlines are in `daylightInsides.json`, which Blender builds the shells from
 * (`tools/models/place_old_daylight_insides.py`).
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { onDaylight } from '../places/oldDaylight/at.ts';
import { MINE_DOOR } from '../places/oldDaylight/lake.ts';
import shapes from './daylightInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of all three halls. */
export const MINE_FLOOR = 1;
const F = MINE_FLOOR;

const AMBER = 0xd98a2b;

const GALLERY: InsideRoom = {
  id: 'first-gallery',
  name: 'The Honey Mine',
  shape: shapeOf('first-gallery'),
  look: {
    rules: AMBER,
    breaks: 0xfff6d8,
    wears: 'a drop that has been falling since before there were people',
    light: { color: 0xffe2a8, strength: 1.25 },
    soft: { above: 0xf6b850, below: 0x7c4416, strength: 1.4 },
    lamps: 0xffd070,
    lampsLit: 0.55,
    dark: 0x1c0d04,
    motes: [{ colors: [0xffffff, 0xffe9a8, 0xf0b040], rise: -0.12, every: 1.4, shape: 'dot' }],
    sounds: [{ effect: 'deepDrop', every: [6, 13], at: { x: 0, z: -3 } }],
  },
  things: [
    ['honey-drop', 0, F, -1.6, 0],
    ['honey-lump', -3.4, F, 2.2, 30, 0],
    ['honey-lump', 3.3, F, -3.2, 160, 1],
    ['honey-jars', 3.2, F, 3.2, -40],
  ],
  hung: [
    ['honey-slab', -4.1, F + 0.7, -1, 88, 0],
    ['honey-slab', 4.5, F + 0.7, -0.6, -89, 1],
    ['honey-mouth', -0.4, F, -6.92, 0],
  ],
  blocking: { 'honey-drop': 0.8, 'honey-lump': 0.85, 'honey-jars': 0.9 },
};

const POOL: InsideRoom = {
  id: 'amber-pool',
  name: 'The Amber Pool',
  shape: shapeOf('amber-pool'),
  look: {
    rules: 0xc9741c,
    breaks: 0xfffbe8,
    wears: 'the light that lies at the bottom of the pool',
    light: { color: 0xffd890, strength: 1.1 },
    soft: { above: 0xf0a840, below: 0x743c12, strength: 1.4 },
    lamps: 0xffe08a,
    lampsLit: 0.5,
    dark: 0x180a03,
    motes: [
      {
        colors: [0xffffff, 0xffefb8, 0xffc850],
        rise: 0.3,
        every: 2,
        shape: 'dot',
        from: { x: 0, y: 1, z: -1, within: 3.6 },
      },
    ],
    sounds: [{ effect: 'deepDrop', every: [5, 11], at: { x: 0, z: -1 } }],
  },
  pools: [
    {
      area: 'old-daylight',
      habitat: 'daylight-lake',
      pool: 'amber',
      glow: { rim: 0xffe08a, deep: 0xd98a2b, light: 0xfff6d8 },
      shines: [
        { x: -2.4, y: 1.4, z: -1.4 },
        { x: 2, y: 1.4, z: -1.8 },
        { x: 0.4, y: 1.4, z: 0.8 },
      ],
    },
  ],
  things: [
    ['honey-lump', -6.6, F, -2.4, 70, 1],
    ['honey-lump', 6.8, F, 1.4, 200, 0],
    ['honey-lump', -5.6, F, -4.4, 120, 1],
    ['honey-steps', -5.2, F, 3.6, 40],
  ],
  hung: [
    ['honey-slab', -1, F + 0.9, -6.3, 0, 2],
    ['honey-mouth', 4.1, F, -6.32, 0],
  ],
  blocking: { 'honey-lump': 0.85, 'honey-steps': 0.85 },
};

const LAST: InsideRoom = {
  id: 'last-wall',
  name: 'The Last Wall',
  shape: shapeOf('last-wall'),
  // One dark shape in a hall of light, and hardly anything beside it.
  look: {
    rules: 0xe0a040,
    breaks: 0x3a1c08,
    wears: 'her, in the wall',
    light: { color: 0xffe0a0, strength: 1.2 },
    soft: { above: 0xf8c868, below: 0x6c3a14, strength: 1.4 },
    lamps: 0xffe49c,
    lampsLit: 0.5,
    dark: 0x180a03,
    motes: [{ colors: [0xffffff, 0xffefb8, 0xf0b040], rise: -0.05, every: 2.4, shape: 'dot' }],
    sounds: [{ effect: 'deepDrop', every: [10, 20], at: { x: 4, z: -3 } }],
  },
  things: [
    ['honey-lump', -6, F, -0.6, 40, 1],
    ['honey-lump', 6.2, F, 1.6, 220, 0],
    ['bare-ground', 2.7, F, -2.4, 0],
  ],
  hung: [['honey-thirteenth', 0, F, -4.7, 0]],
  blocking: { 'honey-lump': 0.85 },
};

const side = (
  room: string,
  [x, z, reach]: readonly [number, number, number],
  label: string,
  [standX, standZ, facing]: readonly [number, number, number],
) => ({ room, x, z, reach, label, stand: { x: standX, z: standZ, facing } });

const [DOOR_X, DOOR_Z] = MINE_DOOR;

export const DAYLIGHT_INSIDES: readonly Inside[] = [
  {
    id: 'honey-mine',
    name: 'The Honey Mine',
    of: 'old-daylight',
    pack: 'old-daylight',
    rooms: [GALLERY, POOL, LAST],
    doors: [
      {
        id: 'honey-mine',
        kind: 'door',
        a: {
          ...onDaylight(DOOR_X, DOOR_Z + 0.6),
          reach: 1.6,
          label: 'Into the Honey Mine',
          stand: { ...onDaylight(DOOR_X, DOOR_Z + 2.2), facing: 0 },
        },
        b: side('first-gallery', [0, 5.5, 0.7], 'Out to the lake', [0, 4.2, 180]),
      },
      {
        id: 'honey-pool',
        kind: 'door',
        a: side('first-gallery', [-0.4, -6.4, 0.8], 'On, to the pool', [-0.4, -5.1, 0]),
        b: side('amber-pool', [0, 5.3, 0.7], 'Back to the gallery', [0, 4, 180]),
      },
      {
        id: 'honey-last',
        kind: 'door',
        a: side('amber-pool', [4.1, -5.8, 0.8], 'On, to the end', [4.6, -4.5, 0]),
        b: side('last-wall', [0, 4.5, 0.7], 'Back to the pool', [0, 3.2, 180]),
      },
    ],
  },
];
