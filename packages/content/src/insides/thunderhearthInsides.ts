import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { onThunderhearth, SPLASH } from '../places/thunderhearth/at.ts';
import shapes from './thunderhearthInsides.json' with { type: 'json' };

/**
 * Within the great splash of Thunderhearth (task 5.142): the Ringing Room, a hollow in the glass
 * that opens for whoever plays the tune of the mountain on its trees. Its outline is in
 * `thunderhearthInsides.json`, which Blender reads too (`tools/models/inside_thunderhearth.py`).
 */
export const RINGING_ROOM = 'the-ringing-room';

const ringing: InsideRoom = {
  id: RINGING_ROOM,
  name: 'The Ringing Room',
  shape: shapes.rooms[RINGING_ROOM] as unknown as RoomShape,
  look: {
    rules: 0x74dcbc,
    breaks: 0xff9cc0,
    wears: 'the bowls, the water and the edges of the glass',
    light: { color: 0xd8fff0, strength: 1.2 },
    soft: { above: 0xa8f0dc, below: 0x5c4480, strength: 1.35 },
    lamps: 0xffb0cc,
    lampsLit: 0.7,
    dark: 0x14283c,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xc4f4e0, 0xff9cc0], rise: 0.12, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'glassHum', every: [6, 12], at: { x: 2, z: -3 } }],
  },
  pools: [
    {
      area: 'ember-isles',
      habitat: 'ringing-pool',
      pool: 'ringing',
      glow: { rim: 0xc8fff0, deep: 0x1c5c68, light: 0x74dcbc },
      shines: [{ x: 1.8, y: 1.6, z: -2.8 }],
    },
  ],
  things: [
    ['ringing-crown', 0, 1, -8.6, 0],
    ['ringing-bolt', -6.4, 1, -4.6, 20],
    ['ringing-bowls', -7.4, 1, 1.4, 60],
    ['ringing-shard', 8.4, 1, -5.2, 0, 0],
    ['ringing-shard', 9.2, 1, 1.8, 80, 1],
    ['ringing-shard', -8.4, 1, -1.4, 200, 2],
    ['ringing-shard', -5.6, 1, 6.2, 140, 1],
    ['ringing-shard', 5.6, 1, 7, 30, 2],
    ['ringing-shard', -4.4, 1, -7.4, 300, 0],
    ['ringing-shard', 7.8, 1, 5, 250, 0],
    ['ringing-lamp', -2.8, 1, 2.8, 0],
    ['ringing-lamp', 7.6, 1, 1.4, 0],
    ['ringing-lamp', -4.6, 1, -2.4, 0],
    ['ringing-door', 0.4, 1, 8.7, 180],
  ],
  hung: [
    ['ringing-drops', 4.4, 6.2, -5, 0, 0],
    ['ringing-drops', -4, 6.6, -3, 70, 1],
    ['ringing-drops', 0.6, 7, -7.4, 130, 0],
  ],
  blocking: {
    'ringing-bolt': 0.7,
    'ringing-bowls': 0.85,
    'ringing-shard': 0.7,
    'ringing-lamp': 0.35,
  },
};

const door = onThunderhearth(SPLASH.x, SPLASH.z + 4.6);

export const THUNDERHEARTH_INSIDE: Inside = {
  id: 'within-the-splash',
  name: 'The Ringing Room',
  of: 'thunderhearth',
  pack: 'thunderhearth',
  rooms: [ringing],
  doors: [
    {
      id: 'splash-door',
      kind: 'door',
      opens: { tune: true },
      shut: 'Glass, as thick as a wall, and something hollow behind it. It hums a little, as if it had forgotten how it goes on.',
      a: {
        ...door,
        reach: 2.2,
        label: 'Into the glass',
        stand: { x: door.x, z: door.z + 1.8, facing: 0 },
      },
      b: {
        room: RINGING_ROOM,
        x: 0.4,
        z: 8.4,
        reach: 1.2,
        label: 'Out of the glass',
        stand: { x: 0.4, z: 6.2, facing: 180 },
      },
    },
  ],
};
