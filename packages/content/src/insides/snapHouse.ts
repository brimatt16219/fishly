/**
 * The Snap House (task 5.73.4): the hut on the third ledge of the Lowering, where the
 * quarrymen ate. Its door is under water until twenty-three fish have been landed there in one
 * day; its ladder goes up to a hatch on the rim, which opens for ever to whoever has
 * been in it once. The hole in its floor has the oldest water of the quarry in it, at
 * any hour, and what is landed there lowers nothing.
 *
 * The outline is in `snapHouse.json`, which Blender builds the shell from
 * (`tools/models/inside_snap_house.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { LOWERING_AT, SNAP_HATCH, SNAP_HUT } from '../places/theLowering.ts';
import shapes from './snapHouse.json' with { type: 'json' };

export const SNAP_FLOOR = 1;
/** Finding this opens the hatch. */
export const SNAP_FOUND = 'snap-house';
const at = (x: number, z: number) => ({ x: LOWERING_AT.x + x, z: LOWERING_AT.z + z });

export const SNAP_HOUSE: Inside = {
  id: 'snap-house',
  name: 'The Snap House',
  of: 'the-lowering',
  pack: 'snap-house',
  rooms: [
    {
      id: 'snap-house',
      name: 'The Snap House',
      shape: shapes.rooms['snap-house'] as unknown as RoomShape,
      look: {
        rules: 0x3c5a58,
        breaks: 0xffc858,
        wears: 'one lamp, which nobody has put out',
        light: { color: 0xd8f0e4, strength: 0.86 },
        soft: { above: 0x7ca49c, below: 0x34504c, strength: 1.3 },
        lamps: 0xffc050,
        lampsLit: 0.75,
        dark: 0x061210,
        motes: [{ colors: [0xe8fff4, 0x8cd0c0, 0x3c6c64], rise: 0.4, every: 1.6, shape: 'ring' }],
        sounds: [
          { effect: 'drip', every: [4, 9] },
          { effect: 'drip', every: [7, 15], at: { x: 0, z: 0 } },
        ],
      },
      pools: [
        {
          area: 'midway-isles',
          habitat: 'snap-hole',
          pool: 'hole',
          glow: { rim: 0x9ce8d4, deep: 0x12403c, light: 0xe8fff8 },
          shines: [{ x: 0, y: 1.6, z: 0.4 }],
        },
      ],
      things: [
        ['snap-bench', -3.9, SNAP_FLOOR, -1, 90],
        ['snap-table', -1.6, SNAP_FLOOR, -2.7, 0],
        ['snap-ladder', 3.4, SNAP_FLOOR, -3, 0],
        ['bit-mugs', -1.8, SNAP_FLOOR + 0.8, -2.7, 0],
        ['bit-lamp-hand', -0.9, SNAP_FLOOR + 0.8, -2.8, 0],
        ['bit-boot', 4, SNAP_FLOOR, 1.4, 200, 0],
        ['bit-bucket', 4, SNAP_FLOOR, 2.6, 0, 1],
        ['snap-mat', -2.8, SNAP_FLOOR, 3, 0],
      ],
      hung: [['snap-pegs', 0.8, SNAP_FLOOR, -3.5, 0]],
      blocking: { 'snap-bench': 0.9, 'snap-table': 0.94, 'snap-ladder': 0.7 },
    },
  ],
  doors: [
    {
      id: 'snap-door',
      kind: 'door',
      oneWay: true,
      a: {
        ...at(SNAP_HUT.x, SNAP_HUT.z + 1.7),
        reach: 1.4,
        label: 'Open the wet door',
        stand: { ...at(SNAP_HUT.x, SNAP_HUT.z + 2.4), facing: 0 },
      },
      b: {
        room: 'snap-house',
        x: -2.8,
        z: 3,
        reach: 1,
        label: 'The wet door',
        stand: { x: -2.8, z: 2.2, facing: 180 },
      },
    },
    {
      id: 'snap-hatch',
      kind: 'ladder',
      opens: { found: SNAP_FOUND },
      shut: 'An iron hatch, bolted from below. Something drips, a long way down.',
      a: {
        ...at(SNAP_HATCH.x + 1.3, SNAP_HATCH.z),
        reach: 1.4,
        label: 'Down the hatch',
        stand: { ...at(SNAP_HATCH.x + 2, SNAP_HATCH.z), facing: 90 },
      },
      b: {
        room: 'snap-house',
        x: 3.4,
        z: -2.3,
        reach: 1.1,
        label: 'Up the ladder',
        stand: { x: 3.2, z: -1.1, facing: 0 },
      },
    },
  ],
};
