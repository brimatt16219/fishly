/**
 * The lake on top of the Overlock (task 5.17), twelve metres over the sea and under the
 * open sky. Boats come up to it in the tub (`overlock.ts`), and whoever has none takes the
 * stair. Outlines are in `overlockInsides.json`, which Blender reads too
 * (tools/models/place_overlock.py).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { OVERLOCK_AT, OVERLOCK_STAIR } from '../places/overlock.ts';
import shapes from './overlockInsides.json' with { type: 'json' };

const LAKE = shapes.rooms['overlock-lake'];
export const OVERLOCK_LEDGE = LAKE.raised.ledge.y;
const L = OVERLOCK_LEDGE;
const STAIR = { x: OVERLOCK_AT.x + OVERLOCK_STAIR.x, z: OVERLOCK_AT.z + OVERLOCK_STAIR.z };

export const OVERLOCK_INSIDE: Inside = {
  id: 'inside-overlock',
  name: 'The Overlock',
  of: 'overlock',
  pack: 'overlock',
  rooms: [
    {
      id: 'overlock-lake',
      name: 'The Upper Lake',
      shape: LAKE as unknown as RoomShape,
      openAir: true,
      look: {
        rules: 0x5c9c78,
        breaks: 0xe8784c,
        wears: 'the roof of the upper hut and the buoys of the brink',
        light: { color: 0xfff8ec, strength: 1.6 },
        soft: { above: 0xd8ecf8, below: 0x8a9aa8, strength: 1.3 },
        dark: 0x1f5f7c,
        underfoot: 'grass',
        sounds: [
          { effect: 'gutterRuns', every: [6, 14] },
          { effect: 'gull', every: [18, 40] },
        ],
      },
      pools: [
        {
          area: 'far-isles',
          habitat: 'upper-lake',
          pool: 'lake',
          glow: { rim: 0xa8e4e0, deep: 0x1c5c70, light: 0x70b8b8 },
          shines: [],
        },
      ],
      things: [
        ['ol-below', 0, 0, 0, 0],
        ['ol-stairhead', 25, L, -5.4, 0],
        ['ol-upper-hut', 24.6, L, 13.6, -90],
        ['bit-lamp-post', 21.6, L, -2.6, 0, 0],
        ['bit-lamp-post', 20.4, L, 14.6, 0, 1],
        ['bit-stool', 22.6, L, 6.4, 0, 0],
        ['bit-coil', 24.8, L, 9.8, 0, 0],
        ['bit-crate', 26.2, L, 1.2, 20, 0],
        ['tree-pine', 26.2, L, -9.6, 0, 0],
        ['tree-pine', 26.4, L, 17.2, 60, 1],
        ['tree-round', 13.4, L, 17.4, 0, 1],
        ['dawn-fern', 23.4, L, -8.6, 0, 1],
        ['dawn-cushion', 17.8, L, 16.8, 0, 0],
        ['dawn-rush', 19.4, L, 11.2, 0, 0],
        ['steam-pad', -20, 0, -12, 0, 0],
        ['steam-pad', -17.6, 0, -13.6, 60, 1],
        ['steam-pad', 4.6, 0, -15.4, 120, 0],
        ['steam-pad', 13.6, 0, -14, 30, 1],
      ],
      blocking: {
        'ol-stairhead': 0.8,
        'ol-upper-hut': 0.95,
      },
    },
  ],
  doors: [
    {
      id: 'overlock-stair',
      kind: 'stairs',
      a: {
        x: STAIR.x,
        z: STAIR.z + 1.7,
        reach: 1.5,
        label: 'Up the stair',
        stand: { x: STAIR.x, z: STAIR.z + 4, facing: 0 },
      },
      b: {
        room: 'overlock-lake',
        x: 25,
        z: -4,
        reach: 1.3,
        label: 'Down to the landing',
        stand: { x: 24.4, z: -1.6, facing: 0 },
      },
    },
  ],
};
