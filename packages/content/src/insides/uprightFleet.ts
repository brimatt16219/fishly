/**
 * The Upright Fleet (task 5.26): three ships that went down stern first and stand there
 * still, each held by its own anchor, with their lamps lit and nobody aboard. One fishes
 * from landings of planks before them, into the light of whichever window is at the water,
 * and hauls the ships up and down for another (`undertow.ts`). It is a room of the drowned
 * city (`choirInsides.ts`), let down on a chain from the Dry Dock. Its outline is in
 * `uprightFleet.json`, which Blender reads too (tools/models/place_upright_fleet.py).
 */

import type { InsideDoor, InsideRoom, RoomLook, RoomPool, RoomShape } from '../insideTypes.ts';
import { sideWalls } from '../maps/edges.ts';
import type { Row } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import shapes from './uprightFleet.json' with { type: 'json' };

const SHAPE = shapes.rooms['upright-fleet'];
const Y = SHAPE.floor;
export const FLEET_FLOOR = Y;
/** Off every chart, where the plan of the sea has it (`planned.ts`). */
export const FLEET_AT = { x: -180, z: 2280 } as const;
/** How far back the hulls stand, past the water that one can cast into, and the capstans before them. */
export const FLEET_LINES = { hulls: -13.6, capstans: -2.6 } as const;

export const FLEET_SHIPS = [
  { id: 'obedience', name: 'the Obedience', x: -17.5, deck: 0 },
  { id: 'prudence', name: 'the Prudence', x: 0, deck: 2 },
  { id: 'clemency', name: 'the Clemency', x: 17.5, deck: 1 },
] as const;
type ShipId = (typeof FLEET_SHIPS)[number]['id'];

const outlineOf = (id: keyof typeof SHAPE.pools): readonly Corner[] =>
  SHAPE.pools[id].outline as unknown as readonly Corner[];
export const FLEET_POOLS: Readonly<Record<ShipId, readonly Corner[]>> = {
  obedience: outlineOf('obedience'),
  prudence: outlineOf('prudence'),
  clemency: outlineOf('clemency'),
};

const BUBBLES = [0xffffff, 0xb4f0d4, 0x58b090] as const;
/** The head of the chain in the Dry Dock. */
const HEAD = { x: -6.6, z: 18.4 } as const;
export const FLEET_HEAD: Row = ['fleet-chain-head', HEAD.x, 1, HEAD.z, 180];

const pool = (id: keyof typeof SHAPE.pools, x: number, habitat: string): RoomPool => ({
  area: 'undertow',
  habitat,
  pool: id,
  glow: { rim: 0x8cd8b4, deep: 0x1c5c50, light: 0x68b898 },
  shines: [{ x, y: 1.2, z: habitat === 'fleet-dark' ? 3 : -6 }],
});
/** A walk of planks on two ropes, over the gap between two landings. */
const rope = (x: number): Row => ['fleet-rope-walk', x, Y, 5.4, 0];
const beside = (x: number): Corner[][] => sideWalls({ x, z: 5.4, width: 4.2, depth: 2.2 }, 'x');

export const fleetRoom = (look: RoomLook): InsideRoom => ({
  id: 'upright-fleet',
  name: 'The Upright Fleet',
  shape: SHAPE as unknown as RoomShape,
  look: {
    ...look,
    rules: 0x3c8c74,
    breaks: 0xffb84c,
    wears: 'the lamps, which are all still lit',
    light: { color: 0xd4fff0, strength: 1.3 },
    soft: { above: 0x84d0b0, below: 0x24544c, strength: 1.4 },
    dark: 0x06201c,
    underfoot: 'boards',
    motes: [{ colors: BUBBLES, rise: 0.9, every: 5, shape: 'ring' }],
    sounds: [
      { effect: 'hullGroan', every: [8, 18] },
      { effect: 'drip', every: [6, 14] },
    ],
  },
  pools: [
    ...FLEET_SHIPS.map(({ id, x }) => pool(id, x, 'galley-window')),
    pool('west-gap', -9, 'fleet-dark'),
    pool('east-gap', 9, 'fleet-dark'),
  ],
  walkways: [rope(-9), rope(9)],
  walls: [...beside(-9), ...beside(9)],
  things: [
    ['fleet-sea', 0, 0, 0, 0],
    ...FLEET_SHIPS.map(({ x }): Row => ['fleet-capstan', x, Y, FLEET_LINES.capstans, 0]),
    ['fleet-chain-foot', -23, Y, 6.4, 90],
    ['fleet-chest', 23.4, Y, 5.6, -70],
    ['fleet-log', 2.6, Y, 6.6, 160],
    ['bit-lamp-post', -12.4, Y, -2.8, 0, 0],
    ['bit-lamp-post', -5.8, Y, 7.6, 0, 1],
    ['bit-lamp-post', 5.8, Y, -2.8, 0, 0],
    ['bit-lamp-post', 12.4, Y, 7.6, 0, 1],
    ['bit-coil', -14, Y, 7.2],
    ['bit-crate', -4, Y, 7.4, 20, 0],
    ['bit-net-heap', 15.4, Y, 7, 20],
    ['bit-keg', 24.4, Y, -2.4, 0, 1],
    ['bit-lifebelt', -24.6, Y, -2.6, 60],
  ],
  blocking: {
    'fleet-capstan': 0.7,
    'fleet-chain-foot': 0.6,
    'fleet-chest': 0.9,
    'fleet-log': 0.8,
  },
  hazards: [
    {
      kind: 'depth',
      grade: 1,
      name: 'the Upright Fleet',
      outline: SHAPE.shell as unknown as readonly Corner[],
    },
  ],
});

export const FLEET_DOOR: InsideDoor = {
  id: 'upright-fleet-chain',
  kind: 'lift',
  a: {
    room: 'choir-dock',
    ...HEAD,
    reach: 1.8,
    label: 'Let yourself down',
    stand: { x: HEAD.x, z: HEAD.z - 3, facing: 180 },
  },
  b: {
    room: 'upright-fleet',
    x: -22,
    z: 6.2,
    reach: 1.8,
    label: 'Up to the Dry Dock',
    stand: { x: -19.4, z: 4.4, facing: 120 },
  },
};
