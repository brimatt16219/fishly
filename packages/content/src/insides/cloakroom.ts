import { placeNamed } from '../districts.ts';
/**
 * The Cloakroom (task 5.73.8): a door in the shrine's foot on Tidelight Knoll, across
 * from the way down to the altar. What a rod gives up when it is enchanted anew hangs
 * here on a peg as a small light, with a ticket, and goes for a swim when one rings
 * (`src/cloakroom.ts`). Its outline is in `cloakroom.json`, which Blender builds the
 * shell from (`tools/models/inside_cloakroom.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { SEA } from '../sea.ts';
import shapes from './cloakroom.json' with { type: 'json' };

const shape = shapes.rooms.cloakroom as unknown as RoomShape;
export const CLOAK_FLOOR = shape.floor;

const knoll = placeNamed(SEA, 'tidelight-knoll') ?? { x: 0, z: 0 };
/** The door, round the middle of the knoll. */
export const CLOAK_DOOR = { x: -2.05, z: -3.2 } as const;

/** Round the middle of the room: the counter with the bell, and where the light of the pegs is. */
export const COUNTER = { x: -4.1, z: 0.6 } as const;
export const PEGS = {
  /** The first peg, the one highest up on the left, just off the back wall. */
  x: -5.9,
  y: 3.9,
  z: -4.3,
  across: 13,
  apart: 0.98,
  down: 0.62,
} as const;

export const CLOAKROOM_INSIDE: Inside = {
  id: 'the-cloakroom',
  name: 'The Cloakroom',
  of: 'tidelight-knoll',
  pack: 'cloakroom',
  rooms: [
    {
      id: 'cloakroom',
      name: 'The Cloakroom',
      shape,
      look: {
        rules: 0x8c2f42,
        breaks: 0x7fe0d8,
        wears: 'the lights on the pegs',
        light: { color: 0xffe4c8, strength: 0.9 },
        soft: { above: 0xc88878, below: 0x5c2c3c, strength: 1.3 },
        lamps: 0xffd8a0,
        lampsLit: 0.6,
        dark: 0x180a10,
        underfoot: 'boards',
        motes: [{ colors: [0xffffff, 0xffe0b0, 0xb0f0e8], rise: 0.05, every: 1.6, shape: 'dot' }],
      },
      pools: [
        {
          area: 'near-isles',
          habitat: 'cloak-pool',
          pool: 'cloaks',
          glow: { rim: 0xe0b060, deep: 0x1c2c4c, light: 0x5cb8c0 },
          shines: [],
        },
      ],
      things: [
        ['cloak-counter', COUNTER.x, CLOAK_FLOOR, COUNTER.z, 90],
        ['cloak-rack', -2.6, CLOAK_FLOOR, -2.9, 10, 0],
        ['cloak-rack', -5.2, CLOAK_FLOOR, 3.5, 90, 1],
        ['cloak-lamp', -0.7, CLOAK_FLOOR, -3.6, 0],
        ['cloak-lamp', 6.3, CLOAK_FLOOR, -3.7, 0],
        ['cloak-seat', 3.4, CLOAK_FLOOR, 3.8, 180],
        ['cloak-mat', 0, CLOAK_FLOOR, 4, 0],
      ],
      hung: [0, 1, 2, 3].map((row): Row => ['cloak-pegs', 0, CLOAK_FLOOR, -4.6, 0, row]),
      blocking: {
        'cloak-counter': 0.9,
        'cloak-rack': 0.9,
        'cloak-lamp': 0.5,
        'cloak-seat': 0.8,
      },
    },
  ],
  doors: [
    {
      id: 'cloakroom-door',
      kind: 'door',
      a: {
        x: knoll.x + CLOAK_DOOR.x - 0.6,
        z: knoll.z + CLOAK_DOOR.z,
        reach: 1.6,
        label: 'Go into the cloakroom',
        stand: { x: knoll.x + CLOAK_DOOR.x - 1.4, z: knoll.z + CLOAK_DOOR.z, facing: -90 },
      },
      b: {
        room: 'cloakroom',
        x: 0,
        z: 4,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 0, z: 2.7, facing: 180 },
      },
    },
  ],
};
