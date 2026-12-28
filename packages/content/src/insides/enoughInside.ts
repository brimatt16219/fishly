import { ENOUGH } from '../enough.ts';
import type { Inside, RoomShape } from '../insideTypes.ts';
import { MOON_AT } from '../places/lateAt.ts';
import { PLANNED_BELOW } from '../planned.ts';
import shapes from './enoughInside.json' with { type: 'json' };

/**
 * Enough (task 5.123.2): an island where all is gold, in a haze that lets by whoever has the map
 * in five corners. One sails into it as into Doubtful Isle (`apps/server/src/room/Enough.ts`),
 * and whoever has no boat goes home by the gate. The water is gold too, but for that behind
 * the island. Its outlines are in `enoughInside.json`, which Blender reads too
 * (tools/models/inside_enough.py).
 */
export const ENOUGH_SPOTS = shapes.spots;
/** How high one stands on it. */
export const ENOUGH_GROUND = shapes.rooms.enough.raised.isle.y;
const G = ENOUGH_GROUND;
const { x: planX, z: planZ } = PLANNED_BELOW.find(({ id }) => id === ENOUGH.room) ?? { x: 0, z: 0 };
/** Where it lies, past the edge of the sea. */
export const ENOUGH_AT = { x: planX, z: planZ } as const;
const { house, scales, cow, patch, well, gate, heap } = shapes.spots;
/** Where whoever goes home without a boat comes out: on the rim of the Moon Basin, the nearest land there is. */
const HOME = { x: MOON_AT.x + 5.6, z: MOON_AT.z + 8.4 } as const;

export const ENOUGH_INSIDE: Inside = {
  id: 'enough',
  name: 'Enough',
  of: 'moon-basin',
  pack: 'enough',
  rooms: [
    {
      id: 'enough',
      name: 'Enough',
      shape: shapes.rooms.enough as unknown as RoomShape,
      look: {
        rules: 0xf2c14e,
        breaks: 0x8c6a4c,
        wears: 'a patch of earth under glass, and whatever visitors bring',
        light: { color: 0xffe9b8, strength: 1.5 },
        soft: { above: 0xffe08c, below: 0xb87c30, strength: 1.2 },
        lamps: 0xffd21f,
        lampsLit: 0.4,
        dark: 0xe8bc64,
        underfoot: 'grass',
        motes: [{ colors: [0xffffff, 0xffe9a8, 0xf2c14e], rise: 0.05, every: 2.2, shape: 'plus' }],
        sounds: [
          { effect: 'ropeCreak', every: [14, 30] },
          { effect: 'lineSings', every: [16, 34] },
        ],
      },
      pools: [
        {
          area: ENOUGH.area,
          habitat: 'gilt-water',
          pool: 'gilt',
          glow: { rim: 0xffe9a8, deep: 0xb87c30, light: 0xfff2c4 },
          shines: [],
        },
        {
          area: ENOUGH.area,
          habitat: 'plain-water',
          pool: 'plain',
          glow: { rim: 0x9cc4c8, deep: 0x2c5c74, light: 0xcfe4ff },
          shines: [],
        },
      ],
      things: [
        ['enough-house', house.x, G, house.z, 14],
        ['enough-scales', scales.x, G, scales.z, -12],
        ['enough-cow', cow.x, G, cow.z, -56],
        ['enough-patch', patch.x, G, patch.z, 0],
        ['enough-well', well.x, G, well.z, 0],
        ['enough-gate', gate.x, G, gate.z, 78],
        ['enough-heap', heap.x, G, heap.z, 30],
        ['enough-lamp', 2.1, G, 9.2, 0],
        ['enough-tree', 13.4, G, 2.8, 0, 0],
        ['enough-tree', -13.2, G, -9, 70, 1],
        ['enough-tree', 14, G, -9.6, 140, 1],
        ['enough-tuft', 6.6, G, -1, 0, 0],
        ['enough-tuft', -7.4, G, 5.4, 50, 1],
        ['enough-tuft', 9.8, G, 6.2, 90, 0],
        ['enough-tuft', -10.6, G, 2.6, 10, 0],
        ['enough-tuft', 5.6, G, -8.4, 130, 1],
        ['enough-tuft', -1.6, G, -16.2, 200, 0],
        ['enough-tuft', 12, G, -6.6, 260, 1],
      ],
      blocking: {
        'enough-house': 0.94,
        'enough-scales': 0.8,
        'enough-cow': 0.8,
        'enough-patch': 0.85,
        'enough-well': 0.85,
        'enough-gate': 0.8,
        'enough-heap': 0.7,
        'enough-lamp': 0.5,
        'enough-tree': 0.35,
      },
    },
  ],
  doors: [
    {
      id: 'enough-gate',
      kind: 'door',
      oneWay: true,
      a: {
        room: 'enough',
        x: gate.x + 0.7,
        z: gate.z + 0.2,
        reach: 1.3,
        label: 'Home by the gold gate',
        stand: { x: gate.x + 3, z: gate.z + 0.4, facing: 90 },
      },
      b: {
        ...HOME,
        reach: 1,
        label: 'Out of the haze',
        stand: { ...HOME, facing: 0 },
      },
    },
  ],
};
