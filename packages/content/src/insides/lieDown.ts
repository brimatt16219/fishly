import type { Inside, RoomShape } from '../insideTypes.ts';
import { at } from '../maps/quayPlaces.ts';
import shapes from './lieDown.json' with { type: 'json' };

/**
 * The Lie-Down, a net shed in the west wood of Lanternquay (task 5.52): twenty small beds in
 * three rows, each made for somebody who has not come yet. Who lies in them is each player's
 * own matter, and only their page draws it (`shelter.ts`). The outline is in `lieDown.json`,
 * which Blender builds the shell from (`tools/models/inside_lie_down.py`).
 */

const shape = shapes.rooms['lie-down'] as unknown as RoomShape;
const FLOOR = shape.floor;

/** Where the shed stands in the wood, and which way its door looks. */
export const LIE_DOWN_AT = { ...at.lieDown(), turn: 0 } as const;
/** The front of it, where its door is. */
const FRONT = LIE_DOWN_AT.z + 1.75;

const back = [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((x) => ({ x, z: -3.1, turn: 0 }));
const middle = [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((x) => ({ x, z: -0.3, turn: 0 }));
const front = [-5.4, -3.6, -1.8, 1.8, 3.6, 5.4].map((x) => ({ x, z: 2.6, turn: 0 }));
/** The beds. They fill from the door on, so that the first of them is seen at once. */
export const LIE_DOWN_BEDS: readonly { x: number; z: number; turn: number }[] = [
  ...front,
  ...middle,
  ...back,
];
/** The list of who is in, on the west wall. */
export const LIE_DOWN_LIST = { x: -6.7, z: 1.2 } as const;
/** Where the stove goes, once there is one. */
export const LIE_DOWN_STOVE = { x: 6.85, z: -1.7, y: FLOOR } as const;

export const LIE_DOWN_INSIDE: Inside = {
  id: 'the-lie-down',
  name: 'The Lie-Down',
  of: 'lanternquay',
  pack: 'lie-down',
  // Every new player walks by on the west road.
  sentWithin: 12,
  rooms: [
    {
      id: 'lie-down',
      name: 'The Lie-Down',
      shape,
      look: {
        rules: 0x5a6f8c,
        breaks: 0xe8a24a,
        wears: 'the lamp on the beam',
        light: { color: 0xc8d4ec, strength: 0.95 },
        soft: { above: 0xa8b4cc, below: 0x5a5068, strength: 1.15 },
        lamps: 0xffb868,
        lampsLit: 0.4,
        dark: 0x0c1220,
        underfoot: 'boards',
        rain: 0.7,
        motes: [{ colors: [0xdfe6f4, 0xb4bed4, 0x7c88a4], rise: 0.04, every: 1, shape: 'dot' }],
      },
      turns: [
        {
          once: { quest: { id: 'seven-and-one-snores' } },
          look: {
            light: { color: 0xffdfb4, strength: 1.05 },
            soft: { above: 0xd0c4bc, below: 0x7a5a50, strength: 1.25 },
          },
          shines: [{ x: LIE_DOWN_STOVE.x - 0.4, y: 1.6, z: LIE_DOWN_STOVE.z, color: 0xff9a4a }],
        },
      ],
      things: [
        ...LIE_DOWN_BEDS.map(({ x, z, turn }, i) => ['lie-bed', x, FLOOR, z, turn, i % 4] as const),
        ['lie-bucket', 6.9, FLOOR, 2.9, -30],
        ['lie-lamp', 0, FLOOR, 1.15, 0],
      ],
      hung: [
        ['lie-list', -7.6, FLOOR, LIE_DOWN_LIST.z, 90],
        ['lie-nets', 0, FLOOR, -4.6, 0],
      ],
      blocking: { 'lie-bed': 0.9, 'lie-bucket': 0.9 },
    },
  ],
  doors: [
    {
      id: 'lie-down-door',
      kind: 'door',
      a: {
        x: LIE_DOWN_AT.x,
        z: FRONT + 0.35,
        reach: 1.7,
        label: 'Go in',
        stand: { x: LIE_DOWN_AT.x, z: FRONT + 1.3, facing: 0 },
      },
      b: {
        room: 'lie-down',
        x: 0,
        z: 4.25,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 0, z: 3.1, facing: 180 },
      },
    },
  ],
};
