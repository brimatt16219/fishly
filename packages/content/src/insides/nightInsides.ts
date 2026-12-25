import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import shapes from './nightInsides.json' with { type: 'json' };

/**
 * Where the Unquiet Night is dreamt (task 5.30, `unquietNight.ts`): a round pool in the
 * dark, with a bank to walk round it. There are as many of them as parties may sleep at
 * once, and all are alike. Whoever wants to wake up walks to the lit window. The outline
 * is in `nightInsides.json`, which Blender builds the shell from (`tools/models/inside_night.py`).
 */

/** As many as parties may dream at once in one sea. */
const ROOMS = [1, 2, 3, 4, 5] as const;
const shapeOf = (n: number): RoomShape =>
  (shapes.rooms as unknown as Record<string, RoomShape>)[`unquiet-night-${n}`] as RoomShape;
const FLOOR = shapeOf(1).floor;

/** How far from the middle of the pool the lamps stand, and where the anvils do, in metres. */
export const NIGHT_LAMPS = 13.9;
export const NIGHT_ANVILS: readonly [readonly [number, number], readonly [number, number]] = [
  [-14.6, -3.4],
  [-14.6, 3.4],
];

/** The pillow on the highest of the Coral Steps, on the chart of the sea, and where one gets up from it. */
export const PILLOW = {
  // The sea's whole map goes by this name, as for every place one uses.
  area: 'lanternquay' as const,
  x: 145,
  z: 356.2,
  reach: 4.2,
  wakes: { x: 145, z: 359.6, facing: 0 },
};

const roomOf = (n: number): InsideRoom => ({
  id: `unquiet-night-${n}`,
  name: 'The Unquiet Night',
  shape: shapeOf(n),
  look: {
    rules: 0x4c4a78,
    breaks: 0xf2c868,
    wears: 'the window that is lit for whoever wants to wake',
    light: { color: 0xc8d0ff, strength: 1.05 },
    soft: { above: 0x9c9cd0, below: 0x504c84, strength: 1.35 },
    lamps: 0xffc870,
    lampsLit: 0.9,
    dark: 0x0c0a1c,
    underfoot: 'stone',
    motes: [{ colors: [0xffffff, 0xc8d0ff, 0x9c9cd0], rise: 0.12, every: 1.4, shape: 'dot' }],
    sounds: [{ effect: 'clockTick', every: [6, 13] }],
  },
  pools: [
    {
      // Whose water it is on a chart. Nothing bites in it but what is dreamt (`Night.ts`).
      area: 'open-sea',
      habitat: 'deep',
      pool: 'dream',
      glow: { rim: 0xa8b4ff, deep: 0x2c3488, light: 0x6470c8 },
      shines: [
        { x: 0, y: 1.8, z: -12 },
        { x: 11, y: 1.8, z: 5 },
        { x: -11, y: 1.8, z: 5 },
      ],
    },
  ],
  things: [
    ['night-lamp', 0, FLOOR, -NIGHT_LAMPS, 0],
    ['night-lamp', NIGHT_LAMPS, FLOOR, 0, -90],
    ['night-lamp', 0, FLOOR, NIGHT_LAMPS, 180],
    ['night-lamp', -NIGHT_LAMPS, FLOOR, 0, 90],
    ['night-anvil', NIGHT_ANVILS[0][0], FLOOR, NIGHT_ANVILS[0][1], 90],
    ['night-anvil', NIGHT_ANVILS[1][0], FLOOR, NIGHT_ANVILS[1][1], 90],
    ['night-window', 3, FLOOR, -16.8, -8],
    ['night-cushion', 12, FLOOR, -11.4, -48, 0],
    ['night-cushion', 12.4, FLOOR, 11, -130, 1],
    ['night-cushion', -11.4, FLOOR, 12, 136, 0],
    ['night-cushion', -11.8, FLOOR, -11.6, 46, 1],
  ],
  blocking: { 'night-lamp': 0.5, 'night-anvil': 0.8, 'night-window': 0.9, 'night-cushion': 0.7 },
});

export const NIGHT_INSIDES: readonly Inside[] = [
  {
    id: 'the-unquiet-night',
    name: 'The Unquiet Night',
    of: 'coral-steps',
    pack: 'night',
    rooms: ROOMS.map(roomOf),
    // In one goes by lying down, which the room sees to: there is only a way out.
    doors: ROOMS.map((n) => ({
      id: `wake-up-${n}`,
      kind: 'crawl' as const,
      oneWay: true as const,
      a: {
        room: `unquiet-night-${n}`,
        x: 3,
        z: -16,
        reach: 1.5,
        label: 'Wake up',
        stand: { x: 2.6, z: -14.6, facing: 0 },
      },
      b: { x: PILLOW.x, z: PILLOW.z, reach: 1, label: 'Lie down', stand: PILLOW.wakes },
    })),
  },
];
