/**
 * The Ice Larder (task 5.117.3), the fifth cave under the old islands. It lies
 * behind the wall of the Shin Road, in the dark of the ice: whoever built the
 * great boat kept what was left of supper here. A rod stands upright in a block
 * of ice in the middle, and an ember in its grip is the only warm thing in it.
 *
 * The outline is in `caveInsides.json` with those of the other caves, the
 * models in `tools/models/inside_larder.py`, and what is done here in `caves.ts`.
 */

import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { onReach } from '../places/frostspireReach/at.ts';
import { LARDER_DOOR } from '../places/larderDoor.ts';
import shapes from './caveInsides.json' with { type: 'json' };

const FLOOR = 1;
/** Where the rod stands in its ice. */
export const ICE_BLOCK = { x: -4.4, z: -0.6 } as const;
/** Where the bow of the boat comes in through the wall. */
export const BOW_WITHIN = { x: 3.2, z: -5.4 } as const;

const larder: InsideRoom = {
  id: 'ice-larder',
  name: 'The Ice Larder',
  shape: shapes.rooms['ice-larder'] as unknown as RoomShape,
  look: {
    rules: 0x24365e,
    breaks: 0xff9a4a,
    wears: 'one ember, in the grip of a rod that is frozen in',
    light: { color: 0xb8ccf4, strength: 0.72 },
    soft: { above: 0x7088bc, below: 0x2c3c68, strength: 1.25 },
    lamps: 0xffa458,
    lampsLit: 0.75,
    dark: 0x060a16,
    motes: [{ colors: [0xffffff, 0xb8d0f0, 0x6a84b8], rise: -0.12, every: 1.6, shape: 'dot' }],
    sounds: [
      { effect: 'drip', every: [7, 15], at: { x: ICE_BLOCK.x, z: ICE_BLOCK.z } },
      { effect: 'ropeCreak', every: [24, 50], at: { x: BOW_WITHIN.x, z: BOW_WITHIN.z } },
    ],
  },
  pools: [
    {
      area: 'one-root',
      habitat: 'larder-melt',
      pool: 'melt',
      glow: { rim: 0x9cc4ec, deep: 0x1c3c7c, light: 0xe4f4ff },
    },
  ],
  things: [
    ['root-larder', 0, FLOOR, 0, 0],
    ['bow-within', BOW_WITHIN.x, FLOOR, BOW_WITHIN.z - 1.4, 0],
    ['larder-shelf', -9.1, FLOOR, 2.7, 98, 0],
    ['larder-shelf', -8.7, FLOOR, -3.4, 62, 1],
    ['larder-shelf', -4.8, FLOOR, -6.6, 12, 2],
    ['larder-jars', -7.6, FLOOR, 5.2, 30, 0],
    ['larder-jars', 8.4, FLOOR, 4.6, -40, 1],
    ['larder-rack', 8.9, FLOOR, -4.4, -52],
    ['larder-cheese', -1.6, FLOOR, -6.3, 0],
    ['larder-slate', -6.9, FLOOR, 0.9, 62],
    ['larder-lump', 1.4, FLOOR, 5.4, 0, 0],
    ['larder-lump', 9.6, FLOOR, 1.2, 80, 1],
    ['larder-lump', -2.9, FLOOR, 6.2, 140, 1],
    ['larder-mat', 0, FLOOR, 7.1, 0],
  ],
  walls: [
    // Along the root, and round the bow it holds.
    [
      [11, -3.4],
      [7.4, -5.2],
      [5.4, -4.3],
      [1.2, -4.3],
      [0, -5.6],
      [-4, -7.4],
    ],
  ],
  blocking: {
    'larder-shelf': 0.9,
    'larder-jars': 0.8,
    'larder-rack': 0.85,
    'larder-cheese': 0.8,
    'larder-slate': 0.7,
    'larder-lump': 0.7,
  },
};
/** Nobody walks through the block, whatever is left of it: some of it always is. */
const BLOCK_WALL = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return [ICE_BLOCK.x + 0.85 * Math.cos(a), ICE_BLOCK.z + 0.85 * Math.sin(a)] as const;
});

export const LARDER_INSIDE: Inside = {
  id: 'behind-the-shin',
  name: 'Behind the ice of the Shin Road',
  of: 'frostspire-reach',
  pack: 'ice-larder',
  sentWithin: 14,
  rooms: [{ ...larder, walls: [...(larder.walls ?? []), BLOCK_WALL] }],
  doors: [
    {
      id: 'larder-door',
      kind: 'crawl',
      opens: { warm: 'cold' },
      shut: 'A hatch in the snow, with a slate: "Nobody in without a coat. You know who you are."',
      a: {
        ...onReach(LARDER_DOOR.x, LARDER_DOOR.z + 1.3),
        reach: 1.6,
        label: 'Show your coat',
        stand: { ...onReach(LARDER_DOOR.x, LARDER_DOOR.z + 2.1), facing: 0 },
      },
      b: {
        room: 'ice-larder',
        x: 0,
        z: 7.2,
        reach: 1,
        label: 'Up to the Shin Road',
        stand: { x: 0, z: 5.7, facing: 180 },
      },
    },
  ],
};
