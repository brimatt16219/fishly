/**
 * Seven Alone (tasks 5.73.1 and 5.140): what still looks out of the sea of a palace's water garden,
 * seven round islets of stone in a ring, one castaway to each, ten metres of water between them. Its outlines are in
 * `sevenAlone.json`, which Blender reads too (tools/models/place_seven_alone.py).
 *
 * Nobody here knows of anybody else, or says so. A letter goes from rock to
 * rock by rod, into the net beside the next one, and whoever has had one lays
 * a plank back. The planks, and the raft in the middle with its supper, are
 * ways: each is there for a player who has got that far, and stays.
 */

import type { Dye } from '../maps/dyes.ts';
import { postWall } from '../maps/edges.ts';
import { DECK, placements, type Row, SAND } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './gracefall/at.ts';
import shape from './sevenAlone.json' with { type: 'json' };
import type { PlaceData } from './types.ts';

/** Its middle in the sea. */
export const SEVEN_AT = OLD_AT.seven;
/** The quest that the post belongs to: each letter in its net is one step of it, and each answer the next. */
export const SEVEN_QUEST = 'to-whom-it-may-concern';
/** The seven rocks, the landing first and then round towards +x: the way the post goes. */
export const SEVEN_ROCKS = shape.rocks;
/** How high the raft in the middle and the planks lie. */
export const SEVEN_RAFT_Y = 0.55;

const round = (value: number): number => Math.round(value * 100) / 100;
const rock = (index: number) => {
  const one = SEVEN_ROCKS[index % SEVEN_ROCKS.length];
  if (!one) throw new Error('There are seven rocks');
  return one;
};
/** A spot on a rock: `out` metres away from the middle of the ring, `on` metres on towards the next rock. */
export const onRock = (index: number, out: number, on: number): { x: number; z: number } => {
  const { x, z } = rock(index);
  const far = Math.hypot(x, z);
  const [ox, oz] = [x / far, z / far];
  return { x: round(x + ox * out + oz * on), z: round(z + oz * out - ox * on) };
};

/** One thing on a rock, its spot as `onRock` has it. */
interface On {
  model: string;
  out: number;
  on: number;
  turn?: number;
  variant?: number;
  scale?: number;
  y?: number;
  dye?: Dye;
}
const rows = (index: number, things: readonly On[]): Row[] =>
  things.map(({ model, out, on, turn = 0, variant = 0, scale = 1, y = SAND, dye }): Row => {
    const { x, z } = onRock(index, out, on);
    return [model, x, y, z, turn, variant, scale, 0, dye];
  });

/** How far outside a rock's shore the net for its post stands, and how far to the side of the plank. */
const NET = { out: 1.9, aside: 2.4 } as const;
/** The net beside each rock, on the side towards the one before it and the middle of the ring. */
export const SEVEN_NETS: readonly { x: number; z: number }[] = SEVEN_ROCKS.map((to, index) => {
  const from = rock(index + SEVEN_ROCKS.length - 1);
  const far = Math.hypot(from.x - to.x, from.z - to.z);
  const [dx, dz] = [(from.x - to.x) / far, (from.z - to.z) / far];
  const away = to.r + NET.out;
  const [a, b] = [-1, 1].map((side) => ({
    x: round(to.x + dx * away + dz * side * NET.aside),
    z: round(to.z + dz * away - dx * side * NET.aside),
  }));
  if (!a || !b) throw new Error('A plank has two sides');
  return Math.hypot(a.x, a.z) < Math.hypot(b.x, b.z) ? a : b;
});

const degrees = (dx: number, dz: number): number => round((Math.atan2(dx, dz) * 180) / Math.PI);
/** The plank from each rock to the next, along its own z. */
export const SEVEN_PLANKS: readonly Row[] = SEVEN_ROCKS.map((from, index): Row => {
  const to = rock(index + 1);
  return [
    'seven-planks',
    round((from.x + to.x) / 2),
    SEVEN_RAFT_Y,
    round((from.z + to.z) / 2),
    degrees(to.x - from.x, to.z - from.z),
    index % 3,
  ];
});
/** The raft of the supper, and the three long planks out to it. */
export const SEVEN_RAFT: readonly Row[] = [
  ['seven-raft', 0, SEVEN_RAFT_Y, 0],
  ...[0, 2, 5].map((index): Row => {
    const { x, z, r } = rock(index);
    const far = Math.hypot(x, z);
    // From just on the raft to just on the sand.
    const middle = (shape.raft / 2 - 0.5 + far - r + 0.7) / 2;
    return [
      'seven-spoke',
      round((x / far) * middle),
      SEVEN_RAFT_Y - 0.03,
      round((z / far) * middle),
      degrees(x, z),
    ];
  }),
];
/** Where each of them stands at the supper, round the table: nobody has sat down, as nobody would be the first. */
export const atSupper = (index: number): { x: number; z: number; turn: number } => {
  const { x, z } = rock(index);
  const far = Math.hypot(x, z);
  // A little on from the plank that some of them came by.
  const way = Math.atan2(x / far, z / far) + 0.28;
  return {
    x: round(SEVEN_AT.x + Math.sin(way) * 2.35),
    z: round(SEVEN_AT.z + Math.cos(way) * 2.35),
    turn: round((way * 180) / Math.PI) - 180,
  };
};

const LAMPS: readonly Row[] = [
  ['lantern-post', 1.2, DECK, 30.6],
  ...rows(1, [{ model: 'bit-lamp-candles', out: 1.2, on: 0.6 }]),
  ...rows(3, [{ model: 'bit-lamp-jar', out: 0.2, on: 2.5 }]),
  ...rows(4, [{ model: 'bit-lamp-stern', out: 1.9, on: -2.4 }]),
  ...rows(6, [{ model: 'bit-lamp-bottle', out: 1.9, on: -1.9 }]),
];

const THINGS: readonly Row[] = [
  // 1: Wilfred, who writes. What he laid out in stones for passing ships, after some thought.
  ...rows(0, [
    { model: 'folly-green', out: 1.2, on: 2.6, turn: 20 },
    { model: 'seven-lean-to', out: -0.6, on: 3.0, turn: 250 },
    { model: 'seven-perhaps', out: -1.3, on: -2.2, turn: 45 },
    { model: 'bit-crate', out: -1.5, on: 1.6, turn: 20, variant: 1 },
    { model: 'shells', out: -2.8, on: -2.2, turn: 30 },
  ]),
  // 2: Constance, who sings.
  ...rows(1, [
    { model: 'folly-green', out: 2.3, on: -0.8, turn: 80, variant: 2 },
    { model: 'seven-lean-to', out: 1.8, on: 1.7, turn: 200, variant: 1 },
    { model: 'bit-basket', out: 0.4, on: 2.7, turn: 10, variant: 1 },
    { model: 'bit-washing', out: -0.4, on: -2.6, turn: 60, variant: 1 },
    { model: 'shells', out: -2.4, on: 1.4, turn: 80, variant: 1 },
  ]),
  // 3: Jorum, who hears her.
  ...rows(2, [
    { model: 'folly-green', out: 2.4, on: 1.1, turn: 40 },
    { model: 'bit-keg', out: 1.6, on: -1.7, turn: 20, variant: 1 },
    { model: 'bit-keg', out: 2.3, on: -0.9, turn: 70 },
    { model: 'bit-horn', out: 0.6, on: -2.5, turn: 40 },
    { model: 'driftwood', out: -1.6, on: 2.7, turn: 30 },
    { model: 'grace-meadow', out: 0.8, on: 3.0, variant: 1 },
  ]),
  // 4: Dilys, who has laid for two.
  ...rows(3, [
    { model: 'folly-green', out: 2.4, on: -0.6, turn: 10, variant: 1 },
    { model: 'bit-table', out: 0.7, on: 1.3, turn: 45 },
    { model: 'bit-chair', out: 1.7, on: 1.9, turn: 225 },
    { model: 'bit-chair', out: -0.4, on: 1.9, turn: 90, variant: 1 },
    { model: 'grace-roses', out: 1.4, on: -2.6 },
  ]),
  // 5: Captain Booth, in command. What he would sooner not mention is behind the leaves.
  ...rows(4, [
    { model: 'folly-green', out: 0.7, on: 2.8, turn: 60 },
    { model: 'rig-wheel', out: -0.9, on: -1.4, turn: 45 },
    { model: 'bit-flag', out: 0.7, on: -3.1, turn: 45 },
    { model: 'seven-screen', out: 3.3, on: -1.3, turn: 25 },
    { model: 'seven-screen', out: 3.3, on: 1.7, turn: 28, variant: 1 },
    { model: 'bit-cannonballs', out: 1.2, on: 1.0 },
    { model: 'bit-coil', out: -2.6, on: 1.9 },
  ]),
  // 6: Nib, who is hiding.
  ...rows(5, [
    { model: 'folly-green', out: 1.5, on: 0.2, variant: 1 },
    { model: 'seven-fort', out: 0.2, on: -2.2, turn: 45 },
    { model: 'bit-bucket', out: -1.4, on: -1.9 },
    { model: 'toy-boat', out: -2.2, on: 1.2, turn: 50 },
  ]),
  // 7: The professor, who has looked into it.
  ...rows(6, [
    { model: 'folly-green', out: 2.3, on: 1.3, turn: 30, variant: 2 },
    { model: 'bit-spyglass', out: -0.8, on: -1.7, turn: 70 },
    { model: 'bit-board', out: 1.5, on: -0.9, turn: 45, variant: 1 },
    { model: 'bit-books', out: 0.4, on: 2.6, turn: 80, variant: 1 },
    { model: 'bit-stool', out: 0.2, on: -2.7 },
    { model: 'bit-map', out: -1.6, on: 1.6, turn: 45 },
  ]),
];

/** All the water a line reaches from the rocks. */
const WATER: readonly Corner[] = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return [round(Math.sin(a) * 36.5), round(Math.cos(a) * 36.5)] as const;
});

const DROWNED = [
  [76, 27, 1],
  [128, 27, 0],
  [180, 24, 2],
  [232, 27, 1],
  [283, 26, 0],
] as const;

/** Behind the captain's screen: a sound boat with seven seats, and where one looks at it from. */
const BOAT = onRock(4, 6.5, 0.2);
export const SEVEN_BOAT_FROM = onRock(4, 4.2, 0.2);

export const SEVEN_ALONE: PlaceData = {
  sea: {
    id: 'seven-alone',
    name: 'Seven Alone',
    note: 'Seven rocks, and on each somebody who is quite alone. Post goes by rod.',
    ...SEVEN_AT,
    radius: 38,
  },
  area: 'midway-isles',
  shore: [['isle-seven-alone', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 26.4],
    ['dock-end', 0, 0, 29.7],
  ],
  lamps: LAMPS,
  things: THINGS,
  afloat: [
    ...SEVEN_NETS.map(({ x, z }, index): Row => ['seven-net', x, 0, z, 45, index]),
    ['seven-boat', BOAT.x, 0, BOAT.z, 115],
    ['buoy', 9, 0, 33],
    // Pavilions of the same garden, outside the ring, with the sea halfway up their pillars.
    ...DROWNED.map(([angle, far, variant]): Row => {
      const a = (angle * Math.PI) / 180;
      return [
        'folly-drowned',
        round(Math.sin(a) * far),
        0,
        round(Math.cos(a) * far),
        angle + 180,
        variant,
      ];
    }),
  ],
  land: shape.land as unknown as Readonly<Record<string, readonly Corner[]>>,
  // Round the table of the supper. For whoever has no raft there it is only a spot in the sea.
  walls: [postWall(0, 0, 1.15)],
  waters: [{ habitat: 'between-neighbours', outline: WATER }],
  blocking: {
    'seven-lean-to': 0.8,
    'seven-screen': 0.9,
    'seven-fort': 0.9,
  },
  ways: [
    // The first answer is owed once the first letter lies in its net.
    ...SEVEN_PLANKS.map((plank, index) => ({
      id: `seven-plank-${index + 1}`,
      walkways: placements([plank]),
      open: [{ by: 'quest', quest: SEVEN_QUEST, step: index * 2 + 1 } as const],
    })),
    {
      id: 'seven-supper',
      walkways: placements(SEVEN_RAFT),
      open: [{ by: 'quest', quest: SEVEN_QUEST }],
    },
  ],
  dock: {
    x: 0,
    z: 29.2,
    reach: 2.6,
    name: 'Seven Alone',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 28.2, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 34.7, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
