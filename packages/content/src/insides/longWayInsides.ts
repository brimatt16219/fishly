/**
 * The river of the Long Way Down (task 5.17), seven rooms of it under the open sky, but for
 * one. Nobody walks here: a raft carries whoever is on it from one to the next (`lines.ts`),
 * and they may wade ashore at any time. Outlines and the way of the raft are in
 * `longWayInsides.json`, which Blender reads too (tools/models/place_long_way_insides.py).
 */

import type { Inside, InsideRoom, RoomLook, RoomShape } from '../insideTypes.ts';
import { type Row, seeded } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shapes from './longWayInsides.json' with { type: 'json' };

type RiverRoom = keyof typeof shapes.rooms;
const F = 0.5;

/** What grows by the water, from its edge to `far` metres from the middle of the stream. */
function banks(
  id: RiverRoom,
  seed: number,
  most: number,
  kinds: readonly (readonly [model: string, variants: number, near: number, far: number])[],
): Row[] {
  const random = seeded(seed);
  const ways: Partial<Record<'path' | 'left' | 'right', number[][]>> = shapes.rooms[id].ways;
  const stream = [...(ways.path ?? []), ...(ways.left ?? []), ...(ways.right ?? [])];
  const from = (x: number, z: number) =>
    Math.min(...stream.map(([px = 0, pz = 0]) => Math.hypot(px - x, pz - z)));
  const rows: Row[] = [];
  const stands: Corner[] = [];
  for (let tries = 0; tries < most * 30 && rows.length < most; tries++) {
    const x = Math.round((random() * 45 - 22.5) * 10) / 10;
    const z = Math.round((random() * 31 - 15.5) * 10) / 10;
    const kind = kinds[Math.floor(random() * kinds.length)];
    const turn = Math.floor(random() * 360);
    if (!kind) continue;
    const [model, variants, near, far] = kind;
    const away = from(x, z);
    if (away < near || away > far) continue;
    if (stands.some(([ax, az]) => Math.hypot(ax - x, az - z) < 1.7)) continue;
    stands.push([x, z]);
    rows.push([model, x, F, z, turn, Math.floor(random() * variants)]);
  }
  return rows;
}

const SKY: RoomLook['light'] = { color: 0xfff4e0, strength: 1.5 };

const room = (
  id: RiverRoom,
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
  ...(id !== 'river-dark' && { openAir: true as const }),
  pools: [{ area: 'near-isles', habitat, pool: 'river', glow, shines: [] }],
  things,
});

/** Out of doors only what lies past the banks and what is heard is its own. */
const outside = (
  rules: number,
  breaks: number,
  wears: string,
  dark: number,
  sounds: RoomLook['sounds'],
): RoomLook => ({
  rules,
  breaks,
  wears,
  light: SKY,
  soft: { above: 0xd8ecf0, below: 0x889878, strength: 1.2 },
  dark,
  underfoot: 'grass',
  ...(sounds && { sounds }),
});

const CLEAR = { rim: 0xa8e0d8, deep: 0x2c6c74, light: 0x78c0b8 };

export const LONG_WAY_INSIDE: Inside = {
  id: 'inside-long-way',
  name: 'The Long Way Down',
  of: 'long-way-down',
  noWayOut: 'line',
  pack: 'long-way',
  rooms: [
    room(
      'river-trickle',
      'The Trickle',
      'the-trickle',
      CLEAR,
      outside(0x5c8c48, 0xf0d868, 'the two arrows at the fork', 0x24402c, [
        { effect: 'gutterRuns', every: [4, 9] },
      ]),
      [
        ['lw-fork', 7.6, F, 0, 0, 0],
        ...banks('river-trickle', 51, 34, [
          ['tree-round', 3, 7, 20],
          ['tree-pine', 2, 8, 20],
          ['dawn-fern', 2, 5, 9],
          ['dawn-cushion', 2, 5, 9],
          ['flowers', 1, 5, 12],
        ]),
      ],
    ),
    room(
      'river-reeds',
      'The Idle Reeds',
      'idle-reeds',
      { rim: 0xb8d8a0, deep: 0x3c5c3c, light: 0x88a868 },
      outside(0x9ca850, 0xb85c38, 'the heads of the reeds', 0x3c4c28, [
        { effect: 'beeLazy', every: [8, 18] },
      ]),
      banks('river-reeds', 52, 60, [
        ['lw-reeds', 3, 4.6, 9],
        ['lw-reeds', 3, 4.6, 14],
        ['dawn-rush', 2, 4.6, 8],
        ['tree-round', 3, 11, 22],
      ]),
    ),
    room(
      'river-chatter',
      'The Chatter',
      'the-chatter',
      { rim: 0xc0e8f0, deep: 0x346880, light: 0x90c8d8 },
      outside(0x88948c, 0xe88c50, 'the lichen on the stones', 0x34444c, [
        { effect: 'gutterRuns', every: [2, 5] },
      ]),
      [
        ...banks('river-chatter', 53, 34, [
          ['lw-stones', 3, 4.8, 8],
          ['boulder', 2, 6, 14],
          ['rock', 2, 5, 12],
          ['tree-pine', 2, 8, 22],
          ['dawn-cushion', 2, 5, 12],
        ]),
      ],
    ),
    room(
      'river-broad',
      'The Broad',
      'the-broad',
      { rim: 0xa8d8d0, deep: 0x204c5c, light: 0x70a8a8 },
      outside(0x4c7c64, 0xc8483c, 'the door of the mill', 0x203c38, [
        { effect: 'ropeCreak', every: [5, 11] },
      ]),
      [
        ['lw-fork', 7.6, F, 0, 0, 1],
        ['lw-mill', -5, F, -4.6, 0],
        ...banks('river-broad', 54, 26, [
          ['tree-round', 3, 7, 20],
          ['dawn-rush', 2, 5, 8],
          ['bush', 2, 6, 14],
          ['flowers', 1, 5, 14],
        ]).filter(([, x, , z]) => Math.hypot(x + 5, z + 4.6) > 5),
      ],
    ),
    room(
      'river-dark',
      'The Short Dark',
      'short-dark',
      { rim: 0xa8a0e8, deep: 0x201c44, light: 0x7068b0 },
      {
        rules: 0x5c5484,
        breaks: 0xf4d858,
        wears: 'two eyes, now and then, and the caps',
        light: { color: 0xd0ccff, strength: 0.75 },
        soft: { above: 0x8478c0, below: 0x403868, strength: 1.35 },
        lamps: 0xffd070,
        dark: 0x100e1c,
        motes: [{ colors: [0xffffff, 0xc8c0f0, 0x7068b0], rise: 0.4, every: 1.6, shape: 'dot' }],
        sounds: [
          { effect: 'drip', every: [3, 8] },
          { effect: 'mumble', every: [14, 30] },
        ],
      },
      banks('river-dark', 55, 30, [
        ['glim-cap', 3, 5, 14],
        ['glim-puffs', 2, 5, 12],
        ['glim-bells', 2, 5, 12],
        ['lw-stones', 3, 5, 12],
        ['ruin-rubble', 2, 7, 16],
      ]),
    ),
    room(
      'river-meadow',
      'The Long Meadow',
      'long-meadow',
      { rim: 0xb0e4d8, deep: 0x2c7078, light: 0x80c4c0 },
      outside(0x88b04c, 0xf8d030, 'buttercups, all of it', 0x3c5c28, [
        { effect: 'beeLazy', every: [5, 12] },
      ]),
      banks('river-meadow', 56, 58, [
        ['lw-buttercups', 3, 4.8, 22],
        ['lw-buttercups', 3, 4.8, 22],
        ['flowers', 1, 5, 20],
        ['bush', 2, 12, 22],
      ]),
    ),
    room(
      'river-mouth',
      'The Brackish',
      'the-brackish',
      { rim: 0xb0e0f0, deep: 0x1c5878, light: 0x78b8d0 },
      outside(0xc8b888, 0xf4f4ec, 'the gulls and the foam', 0x2c6480, [
        { effect: 'gull', every: [6, 16] },
      ]),
      banks('river-mouth', 57, 34, [
        ['shore-grass', 2, 5, 18],
        ['shore-grass', 2, 5, 18],
        ['lw-stones', 3, 4.8, 10],
        ['rock', 2, 6, 18],
        ['lw-reeds', 3, 5, 9],
      ]),
    ),
  ],
  doors: [],
};
