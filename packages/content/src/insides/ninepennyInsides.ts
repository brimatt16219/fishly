/**
 * The three levels of the Ninepenny Line (task 5.17): a hall for each colour that was dug
 * there, with the pool that the pigment ran into and the rails over it. Nobody walks here:
 * a car carries whoever is in it from one to the next (`lines.ts`). Outlines and rails are
 * in `ninepennyInsides.json`, which Blender reads too (tools/models/place_ninepenny_insides.py).
 */

import type { Inside, InsideRoom, RoomLook, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import shapes from './ninepennyInsides.json' with { type: 'json' };

type Level = keyof typeof shapes.rooms;
const F = 0.5;

const level = (
  id: Level,
  name: string,
  habitat: string,
  glow: { rim: number; deep: number; light: number },
  look: RoomLook,
  things: readonly Row[],
): InsideRoom => ({
  id,
  name,
  shape: shapes.rooms[id] as unknown as RoomShape,
  look,
  pools: [{ area: 'midway-isles', habitat, pool: 'sump', glow, shines: [] }],
  things,
});

export const NINEPENNY_INSIDE: Inside = {
  id: 'inside-ninepenny',
  name: 'The Ninepenny Line',
  of: 'ninepenny-line',
  noWayOut: 'line',
  pack: 'ninepenny',
  rooms: [
    level(
      'mine-blue',
      'The Blue Level',
      'blue-sump',
      { rim: 0x88b8ff, deep: 0x142464, light: 0x5080d8 },
      {
        rules: 0x3c60b8,
        breaks: 0xffc050,
        wears: 'the lamps, and one helmet left on a hook',
        light: { color: 0xd0e0ff, strength: 0.85 },
        soft: { above: 0x6c8cd8, below: 0x2c3c84, strength: 1.3 },
        lamps: 0xffc870,
        dark: 0x080e24,
        motes: [{ colors: [0xffffff, 0xa8c8ff, 0x5078d0], rise: -0.3, every: 2, shape: 'dot' }],
        sounds: [
          { effect: 'drip', every: [2, 6] },
          { effect: 'tinyAnvil', every: [12, 26] },
        ],
      },
      [
        ['nl-hook', 5, F, 8, 180],
        ['nl-seam', -13, F, -8.6, 10, 0],
        ['nl-seam', 6.4, F, -9, 60, 0],
        ['nl-seam', 16, F, -9.4, 200, 0],
        ['nl-props', -10, F, 9.8, 0],
        ['nl-props', 12, F, 9.8, 0],
        ['nl-tub', -4, F, 10.4, 20, 0],
        ['nl-lamp', -14.6, F, 9.6, 0],
        ['nl-lamp', 1.4, F, 9.6, 0],
        ['nl-lamp', 16.8, F, 9.4, 0],
        ['bit-crate', -16.6, F, 10.2, 30, 0],
        ['bit-bucket', 8.6, F, 10.2, 0, 1],
      ],
    ),
    level(
      'mine-yellow',
      'The Yellow Level',
      'yellow-sump',
      { rim: 0xffe890, deep: 0x6c4810, light: 0xd8a840 },
      {
        rules: 0xd8a430,
        breaks: 0x4c5cc0,
        wears: 'a blue door that is only painted on',
        light: { color: 0xfff0c0, strength: 0.95 },
        soft: { above: 0xd8b058, below: 0x806020, strength: 1.2 },
        lamps: 0xffe090,
        dark: 0x201606,
        motes: [{ colors: [0xffffff, 0xffe890, 0xd8a840], rise: 0.25, every: 2.4, shape: 'dot' }],
        sounds: [
          { effect: 'drip', every: [4, 9] },
          { effect: 'squeak', every: [10, 22] },
        ],
      },
      [
        ['nl-hook', 0, F, -10.8, 0],
        ['nl-seam', -12, F, 9.4, 10, 1],
        ['nl-seam', 2, F, 10, 100, 1],
        ['nl-seam', -16.4, F, 3.4, 200, 1],
        ['nl-props', -9, F, -11.2, 0],
        ['nl-props', 8, F, -10.4, 0],
        ['nl-tub', 14.6, F, -8.6, 40, 1],
        ['nl-lamp', -14, F, -11, 0],
        ['nl-lamp', 4, F, -11, 0],
        ['nl-lamp', 17.6, F, -5.2, 0],
        ['nl-door', -4, F, -12.6, 0],
        ['bit-crate', 11.4, F, -10.8, 10, 1],
      ],
    ),
    level(
      'mine-red',
      'The Red Level',
      'red-sump',
      { rim: 0xffa088, deep: 0x541018, light: 0xd05848 },
      {
        rules: 0xb03c34,
        breaks: 0xf8f4e8,
        wears: 'the white line that says how far they dug',
        light: { color: 0xffd8c8, strength: 0.9 },
        soft: { above: 0xc86458, below: 0x702830, strength: 1.3 },
        lamps: 0xffd090,
        dark: 0x1c0808,
        motes: [{ colors: [0xffffff, 0xffa890, 0xd05848], rise: 0.3, every: 2, shape: 'dot' }],
        sounds: [
          { effect: 'drip', every: [3, 8] },
          { effect: 'tackHammer', every: [12, 26] },
        ],
      },
      [
        ['nl-hook', 9.4, F, 4.2, 180],
        ['nl-seam', -14, F, 9.4, 10, 2],
        ['nl-seam', 3, F, 10.4, 80, 2],
        ['nl-seam', 14.6, F, -9.4, 200, 2],
        ['nl-props', -10, F, -10.8, 0],
        ['nl-props', 11, F, 10.6, 0],
        ['nl-tub', -16.6, F, 5.2, 60, 2],
        ['nl-tub', 16.4, F, 6, 10, 2],
        ['nl-lamp', -16.8, F, -5.4, 0],
        ['nl-lamp', 6.4, F, 5.6, 0],
        ['nl-lamp', 17.2, F, 4, 0],
      ],
    ),
  ],
  doors: [],
};
