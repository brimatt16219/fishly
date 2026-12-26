import { onStage, PONDS } from '../dangles.ts';
import type {
  DoorSide,
  Inside,
  InsideDoor,
  InsideRoom,
  RoomPool,
  RoomShape,
} from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { ABOVE_AT, type Isle, levelOf, onDangles, SHAPE, seen } from '../places/dangles/at.ts';
import type { Corner, SeaPlace } from '../types.ts';

/**
 * The bobber from within, and the isles of the Dangles, which are no room at all: five
 * pieces of ground over nothing, three of which go up and down with whoever stands on them.
 * The outlines are in `danglesInsides.json`, which `tools/models/dangles_shape.mjs` writes.
 */
const rooms = SHAPE.rooms as unknown as Record<
  'dangles-isles' | 'dangles-bobber' | 'dangles-hook' | 'dangles-aslant',
  RoomShape
>;
const line = (corners: readonly (readonly number[])[]) => corners as unknown as readonly Corner[];
const ISLES = Object.keys(SHAPE.isles) as Isle[];
const LIFTS: readonly Isle[] = ['drippings', 'askew', 'sunny'];

/**
 * What the people of First Bite have there, as the first camera sees it: the scale of the fish
 * buyer, the rack of the rod maker, and the bed of the inn with where one wakes.
 */
export const STANDS = {
  scale: [-9.8, 4.6],
  rack: [7.4, 9.4],
  bed: [-8.8, 8.2],
  wakes: [-7, 6.4],
} as const;
/** The version of `inn-bed` that hangs here (`tools/models/town.py`). */
const HAMMOCK = 8;

/** The isles lie together over the edge of the sea, where the plan of the world has them. */
export const SKY: Readonly<Record<string, Pick<SeaPlace, 'x' | 'z'>>> = {
  'dangles-isles': ABOVE_AT,
};

const GLOW: Readonly<Record<Isle, RoomPool['glow']>> = {
  first: { rim: 0x9adcf0, deep: 0x3f8cc0, light: 0xd4f4ff },
  drippings: { rim: 0xa4e0d4, deep: 0x3f8f8c, light: 0xdcfff4 },
  askew: { rim: 0xc8b4e8, deep: 0x6c5cac, light: 0xf0e4ff },
  sunny: { rim: 0xffe0a0, deep: 0xd09c4c, light: 0xfff8dc },
  loose: { rim: 0xffffff, deep: 0xb4c5e8, light: 0xffffff },
};

/** Things of one isle, each a spot from its middle as the first camera sees it, on its ground. */
const on = (
  isle: Isle,
  things: readonly (readonly [
    model: string,
    right: number,
    away: number,
    turn?: number,
    variant?: number,
  ])[],
): Row[] =>
  things.map(([model, right, away, turn = 0, variant = 0]): Row => {
    const { x, z } = seen(isle, right, away);
    return [model, x, levelOf(isle), z, turn, variant];
  });
const corner = ([right, away]: readonly [number, number], isle: Isle): Corner => {
  const { x, z } = seen(isle, right, away);
  return [x, z];
};

/** An outline without the gates in it, as lines that stop whoever comes to the edge. */
function brink(isle: Isle): Corner[][] {
  const outline = line(rooms['dangles-isles'].isles?.[isle]?.outline ?? []);
  const gates = [
    ...SHAPE.bridges.flatMap(({ a, b, ends }) => [
      ...(a === isle ? [ends[0]] : []),
      ...(b === isle ? [ends[1]] : []),
    ]),
    ...(isle in SHAPE.landings
      ? [[SHAPE.landings[isle as 'first'].rail[0], SHAPE.landings[isle as 'first'].rail.at(-1)]]
      : []),
  ];
  const isAt = (spot: readonly number[] | undefined, [x, z]: Corner): boolean =>
    spot !== undefined && Math.hypot((spot[0] ?? 0) - x, (spot[1] ?? 0) - z) < 0.02;
  return outline.flatMap((from, i) => {
    const to = outline[(i + 1) % outline.length] ?? from;
    const isGate = gates.some(
      (gate) =>
        gate?.some((spot) => isAt(spot, from)) === true && gate.some((spot) => isAt(spot, to)),
    );
    return isGate ? [] : [[from, to]];
  });
}

const shut = (outline: readonly Corner[]): Corner[] => [...outline, outline[0] ?? [0, 0]];
const pool = (isle: Isle): RoomPool => ({
  area: 'the-dangles',
  habitat: PONDS[isle],
  pool: isle,
  glow: GLOW[isle],
  ...(isle === 'loose' ? { cloud: true as const } : { moves: true as const }),
});
const slide = (side: number, outwards: number) => onStage(side, outwards);

/** How far in from the edge a gutter is let into its isle, as a share of what it reaches out. */
const GUTTER_IN = 0.2;

const ISLES_ROOM: InsideRoom = {
  id: 'dangles-isles',
  name: 'The Dangles, Above',
  shape: {
    ...rooms['dangles-isles'],
    isles: Object.fromEntries(
      Object.entries(rooms['dangles-isles'].isles ?? {}).map(([id, isle]) => [
        id,
        { ...isle, ...(LIFTS.includes(id as Isle) && { lifts: true as const }) },
      ]),
    ),
  },
  // The hour and the light are those of the sky. What is written here stands in for them.
  openAir: true,
  look: {
    rules: 0x8cc4ec,
    breaks: 0xd8352c,
    wears: 'whatever the clouds have painted, so that it is noticed',
    light: { color: 0xfff8ec, strength: 1.6 },
    soft: { above: 0xd8ecf8, below: 0x9cb4d8, strength: 1.3 },
    dark: 0xb4c5e8,
    underfoot: 'grass',
    sounds: [
      { effect: 'lineSings', every: [11, 26] },
      { effect: 'ropeCreak', every: [9, 22] },
    ],
  },
  pools: ISLES.map(pool),
  walkways: [
    [
      'dangles-stage',
      SHAPE.landings.first.x,
      levelOf('first'),
      SHAPE.landings.first.z,
      SHAPE.landings.first.turn,
    ],
    [
      'dangles-jetty',
      SHAPE.landings.loose.x,
      levelOf('loose'),
      SHAPE.landings.loose.z,
      SHAPE.landings.loose.turn,
    ],
    ...SHAPE.bridges
      .filter((bridge) => 'stair' in bridge)
      .map(({ x, z, turn }): Row => ['dangles-stair', x, levelOf('loose'), z, turn]),
  ],
  // The page draws a bridge as it lies, folded or not.
  ways: SHAPE.bridges
    .filter((bridge) => !('stair' in bridge))
    .map(({ id, a, x, z, turn, ends }) => ({
      id: `bridge-${id}`,
      open: [{ by: 'level' as const, bridge: id }],
      walkways: [['dangles-bridge', x, levelOf(a as Isle), z, turn] satisfies Row],
      walls: ends.map(line),
    })),
  walls: [
    ...ISLES.flatMap(brink),
    ...SHAPE.bridges.flatMap(({ sides }) => sides.map(line)),
    ...Object.values(SHAPE.landings).map(({ rail }) => line(rail)),
    ...ISLES.filter((id) => id !== 'loose').map((id) =>
      shut(line(SHAPE.rooms['dangles-isles'].pools[id].outline)),
    ),
  ],
  things: [
    // First Bite: crowded, crooked, round the foot of a hook as tall as a church.
    ...on('first', [
      ['dangles-hook', 0, 0.6, 45],
      ['dangles-house', -8.6, -3.6, 70, 0],
      ['dangles-house', -5.4, -9.2, 40, 1],
      ['dangles-house', 8.8, -3.4, 20, 2],
      ['dangles-house', 5.8, -9.4, 50, 0],
      ['dangles-glass', -3.2, -4.4, 45],
      ['dangles-glass', 11.2, 1.6, 30],
      ['dangles-lamp', -2.4, -12.4, 45, 0],
      ['dangles-lamp', 2.4, -12.4, 45, 0],
      ['dangles-lamp', -10.6, 2.6, 45, 0],
      ['dangles-lamp', 9.8, 5, 45, 0],
      ['dangles-sign', 3.4, -5.4, 30, 0],
      ['bench', -3.4, 4.6, 225],
      ['bit-crate', -11.6, -2.2, 20, 0],
      ['bit-coil', 7, -6.2, 0],
      ['bit-keg', -7.6, -7, 0, 0],
      ['bit-basket', 11.6, -2.6, 0, 1],
      ['bit-pot-plant', -6.2, -6.2, 0, 1],
      ['dangles-scale', ...STANDS.scale, 45],
      ['dangles-rack', ...STANDS.rack, 45],
      ['inn-bed', ...STANDS.bed, 45, HAMMOCK],
      ['dangles-hook-door', 0, -1.7, 45],
      ['dangles-kite', -8.4, 0.6, 20],
    ]),
    // The Drippings: always in the cloud, always wet, and nets to walk by.
    ...on('drippings', [
      ['dangles-net', -1.6, 7.6, 45, 0],
      ['dangles-net', -8.4, 0.6, 100, 1],
      ['dangles-tuft', 6.8, -1.4, 10, 0],
      ['dangles-tuft', -3, 3.8, 80, 1],
      ['dangles-tuft', 0.8, -6.4, 150, 0],
      ['dangles-tuft', -7.4, -4.4, 200, 1],
      ['dangles-tuft', 5.2, -5.8, 250, 0],
      ['dangles-pier', 1.4, -2.6, 45],
      ['dangles-lamp', 4.6, 0.4, 45, 1],
      ['bit-bucket', -0.8, 1.2, 0, 0],
      ['bit-tub', 3.4, -3.4, 0, 0],
    ]),
    // Askew hung itself badly: its houses lie on their sides, and its lamps stand out from walls.
    ...on('askew', [
      ['dangles-askew-house', -6.6, 5.4, 60, 0],
      ['dangles-askew-house', 0.6, 6.8, 30, 1],
      ['dangles-askew-house', 7.6, 0.2, 10, 0],
      ['dangles-askew-door', -2, 0.4, 45, 0],
      ['dangles-askew-door', -6.4, -3.6, 80, 1],
      ['dangles-askew-lamp', 2.6, 1.4, 20],
      ['dangles-askew-lamp', -3, -5.6, 200],
      ['bit-pot-plant', 3.8, 4, 0, 0],
      ['bit-basket', -7.6, 2.4, 40, 0],
    ]),
    // The Sunny Side: one chair.
    ...on('sunny', [
      ['dangles-chair', 1.2, -1.6, 20],
      ['dangles-parasol', 2.8, 0.2, 0],
      ['dangles-pie', 0, -3.6, 45],
      ['dangles-tuft', -3.6, -4.6, 30, 2],
      ['dangles-tuft', 6.6, 1.8, 90, 2],
      ['dangles-tuft', 1.4, 6.8, 160, 2],
      ['dangles-tuft', -7.4, -0.8, 220, 2],
    ]),
    // The Loose End: a line with nothing on it, a jetty, a lamp.
    ...on('loose', [
      ['dangles-lamp', -1.9, -4.2, 45, 0],
      ['dangles-loose-line', 2.2, 1.8, 45],
      ['bit-stool', 1.3, 4.3, 20],
    ]),
    // The one that everybody comes up in, held against the stage, and the slide that goes back.
    [
      'dangles-bobber',
      slide(8.4, 1.6).x,
      levelOf('first') - 0.4,
      slide(8.4, 1.6).z,
      SHAPE.landings.first.turn + 180,
    ],
    [
      'dangles-slide',
      slide(-2.3, -1.6).x,
      levelOf('first'),
      slide(-2.3, -1.6).z,
      SHAPE.landings.first.turn - 90,
    ],
    ...(Object.entries(SHAPE.spots.post) as [Isle, number[]][]).map(
      ([id, [x = 0, z = 0]]): Row => ['dangles-post', x, levelOf(id), z, 45],
    ),
    ...(Object.entries(SHAPE.spots.rope) as [Isle, number[]][]).map(
      ([id, [x = 0, z = 0]]): Row => ['dangles-rope', x, levelOf(id), z, 45],
    ),
    ...SHAPE.falls.map(
      ({ from, x, z, foot: [fx = 0, fz = 0], turn }): Row => [
        'dangles-gutter',
        // A little in from the edge, so that it counts as standing on its isle and goes up with it.
        fx - (x - fx) * GUTTER_IN,
        levelOf(from as Isle),
        fz - (z - fz) * GUTTER_IN,
        turn,
      ],
    ),
  ],
  blocking: {
    'dangles-hook': 0.8,
    'dangles-house': 0.92,
    'dangles-glass': 0.7,
    'dangles-lamp': 0.6,
    'dangles-sign': 0.5,
    'dangles-net': 0.9,
    'dangles-pier': 0.9,
    'dangles-askew-house': 0.92,
    'dangles-askew-door': 0.9,
    'dangles-askew-lamp': 0.7,
    'dangles-chair': 0.9,
    'dangles-parasol': 0.2,
    'dangles-pie': 0.9,
    'dangles-loose-line': 0.7,
    'dangles-slide': 0.8,
    'dangles-post': 0.6,
    'dangles-rope': 0.6,
    'dangles-bobber': 0.9,
    'dangles-scale': 0.9,
    'dangles-rack': 0.9,
    'inn-bed': 1,
  },
};

/** Where one stands by the rope in the bobber. */
const BOBBER_ROOM: InsideRoom = {
  id: 'dangles-bobber',
  name: 'Inside the Bobber',
  shape: rooms['dangles-bobber'],
  look: {
    rules: 0xe8dcc8,
    breaks: 0xd8352c,
    wears: 'the lower half of the wall, up to the waterline',
    light: { color: 0xfff0d8, strength: 1.2 },
    soft: { above: 0xf0d8c8, below: 0x8c5c5c, strength: 1.35 },
    lampsLit: 0.6,
    dark: 0x1c1420,
    underfoot: 'boards',
    rain: 0.5,
    sounds: [
      { effect: 'hullGroan', every: [16, 34] },
      { effect: 'ropeCreak', every: [8, 18] },
    ],
  },
  things: [
    ['dangles-bell', 0, 1, -2.2, 0],
    ['dangles-bunk', -2.7, 1, 0.4, 90],
    ['dangles-stove', 2.7, 1, -0.4, -90],
    ['dangles-chalk', 2.1, 1, -2.2, -45],
    ['bit-stool', 1.6, 1, 1.8, 20],
  ],
  blocking: {
    'dangles-bell': 0.5,
    'dangles-bunk': 0.95,
    'dangles-stove': 0.95,
    'dangles-chalk': 0.8,
  },
};

/** Within the shank of the hook: rust, a white light from above, and the line. */
const HOOK_ROOM: InsideRoom = {
  id: 'dangles-hook',
  name: 'In the Hook',
  shape: rooms['dangles-hook'],
  look: {
    rules: 0xa8604c,
    breaks: 0xffffff,
    wears: 'the line, and the light that comes down along it',
    light: { color: 0xf4f8ff, strength: 1.5 },
    soft: { above: 0xe8f0ff, below: 0x8c4c3c, strength: 1.2 },
    lampsLit: 0.4,
    dark: 0x281418,
    underfoot: 'boards',
    rain: 0.2,
    motes: [
      {
        shape: 'dot',
        colors: [0xffffff, 0xd4ecff, 0x8cb4e8],
        every: 5,
        rise: 0.7,
        from: { x: 0, y: 2, z: 0, within: 2.4 },
      },
    ],
    sounds: [
      { effect: 'lineSings', every: [6, 13] },
      { effect: 'hullGroan', every: [18, 36] },
    ],
  },
  things: [
    ['dangles-line-in', 0, 1, 0, 0],
    ['dangles-ledge', 0, 1, -4.1, 0],
    ['dangles-ledge', -4, 1, 1, 105],
    ['dangles-stuck-letter', -1.9, 1, -3.7, 10],
    ['dangles-lamp', 3.4, 1, -1.6, 0],
    ['bit-stool', 3.2, 1, 1.9, 20],
    ['bit-bucket', -2.6, 1, 2.9, 0, 0],
  ],
  blocking: { 'dangles-line-in': 0.9, 'dangles-ledge': 0.9 },
};

/** At the Levels': a house on its side, with a window in the floor and the pond of Askew under it. */
const ASLANT_ROOM: InsideRoom = {
  id: 'dangles-aslant',
  name: "The Levels' House",
  shape: rooms['dangles-aslant'],
  look: {
    rules: 0xd890a4,
    breaks: 0x5cc4d8,
    wears: 'the window in the floor, and what comes up through it',
    light: { color: 0xfff0e4, strength: 1.25 },
    soft: { above: 0xffdce0, below: 0x7c4c64, strength: 1.3 },
    lampsLit: 0.6,
    dark: 0x24141c,
    underfoot: 'boards',
    rain: 0.5,
    sounds: [
      { effect: 'ropeCreak', every: [8, 18] },
      { effect: 'hullGroan', every: [20, 40] },
    ],
  },
  pools: [
    {
      area: 'the-dangles',
      habitat: PONDS.askew,
      pool: 'window',
      glow: { rim: 0xa4ecf4, deep: 0x3c8cac, light: 0xf0fcff },
    },
  ],
  things: [
    ['dangles-picture', -3.6, 1, -3.4, 0, 0],
    ['dangles-picture', 0.6, 1, -3.4, 0, 1],
    ['dangles-picture', 3.7, 1, -3.4, 0, 2],
    ['dangles-bolted-table', -3.2, 1, 2.2, 0],
    ['dangles-wall-stove', 4, 1, 1.9, -90],
    ['dangles-fallen-lamp', 1.2, 1, 2, 0],
    ['bit-pot-plant', -4, 1, -2.2, 0, 1],
  ],
  blocking: {
    'dangles-bolted-table': 0.95,
    'dangles-wall-stove': 0.95,
    'dangles-fallen-lamp': 0.8,
  },
};

const at = (isle: Isle, right: number, away: number): { x: number; z: number } => {
  const [x, z] = corner([right, away], isle);
  return { x, z };
};
const down = (isle: Isle, [right, away]: readonly [number, number]): InsideDoor => {
  const [x = 0, z = 0] = SHAPE.spots.rope[isle as 'askew'];
  const [sx, sz] = corner([right, away], 'loose');
  return {
    id: `dangles-rope-${isle}`,
    kind: 'slide',
    a: {
      ...{ room: 'dangles-isles', x, z, reach: 1.8, label: 'Slide down the rope' },
      stand: { x, z, facing: 0 },
    },
    b: {
      ...{ room: 'dangles-isles', x: sx, z: sz, reach: 0.5, label: 'Up' },
      stand: { x: sx, z: sz, facing: 45 },
    },
    oneWay: true,
  };
};
const [landing] = [onStage(0, 0.6)];
const STAND: DoorSide['stand'] = { ...landing, facing: SHAPE.landings.first.turn + 180 };

export const DANGLES_INSIDES: readonly Inside[] = [
  {
    id: 'above-the-dangles',
    name: 'The Dangles',
    of: 'the-dangles',
    pack: 'dangles',
    // Rooms lie side by side in the order of their list: a new one goes last.
    rooms: [BOBBER_ROOM, ISLES_ROOM, HOOK_ROOM, ASLANT_ROOM],
    doors: [
      {
        id: 'dangles-door',
        kind: 'door',
        a: {
          ...onDangles(0, 2.1),
          reach: 1.4,
          label: 'Into the bobber',
          stand: { ...onDangles(0, 3.4), facing: 0 },
        },
        b: {
          ...{ room: 'dangles-bobber', x: 0, z: 3.7, reach: 0.7, label: 'Out onto the float' },
          stand: { x: 0, z: 2.3, facing: 180 },
        },
      },
      {
        // Not gone through at once: the room takes twelve seconds over it (`Dangles.ts`).
        id: 'dangles-bite',
        kind: 'lift',
        a: {
          ...{ room: 'dangles-bobber', x: 0, z: -1.5, reach: 1.5, label: 'Ring for a bite' },
          stand: { x: 0, z: -0.6, facing: 0 },
        },
        b: {
          ...{ room: 'dangles-isles', ...landing, reach: 0.5, label: 'Down' },
          stand: STAND,
        },
        oneWay: true,
      },
      {
        id: 'dangles-slide',
        kind: 'slide',
        a: {
          ...{ room: 'dangles-isles', ...onStage(-1.2, -1.6), reach: 1.4 },
          label: 'Slide down to the sea',
          stand: STAND,
        },
        b: {
          ...onDangles(5.4, 5.6),
          reach: 0.5,
          label: 'Up',
          stand: { ...onDangles(5.4, 5.6), facing: 0 },
        },
        oneWay: true,
      },
      down('drippings', [1.4, -1.6]),
      down('askew', [0.2, -1.2]),
      down('sunny', [-1, -1.8]),
      {
        id: 'dangles-hook-door',
        kind: 'door',
        a: {
          ...{ room: 'dangles-isles', ...at('first', 0, -2.4), reach: 1.3 },
          label: 'Into the hook',
          stand: { ...at('first', 0, -4.2), facing: 225 },
        },
        b: {
          ...{ room: 'dangles-hook', x: 0, z: 4.4, reach: 0.8, label: 'Out onto First Bite' },
          stand: { x: 0, z: 3.2, facing: 180 },
        },
      },
      {
        // The isle it is on may hang at any height: the page puts whoever comes out on its ground.
        id: 'dangles-aslant-door',
        kind: 'door',
        a: {
          ...{ room: 'dangles-isles', ...at('askew', 0.6, 4.4), reach: 1.4 },
          label: 'Into the house, sideways',
          stand: { ...at('askew', 0.6, 2.6), facing: 225 },
        },
        b: {
          ...{
            room: 'dangles-aslant',
            x: -0.6,
            z: 3.3,
            reach: 0.8,
            label: 'Out, and mind your feet',
          },
          stand: { x: -0.6, z: 2.1, facing: 180 },
        },
      },
    ],
  },
];
