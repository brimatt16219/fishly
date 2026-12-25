import type { Inside, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { lateSpot, MOON_AT } from '../places/lateAt.ts';
import shapes from './moonInside.json' with { type: 'json' };

/**
 * What lies under the Moon Basin (tasks 5.28 and 5.123.4): a round room where the seven moons
 * that are not out tonight hang on hooks. Its door is bare only on the night without a moon,
 * and one may take a moon down and lay it in the basin, for oneself and until the morning.
 */
const shape = shapes.rooms['moon-cellar'] as unknown as RoomShape;
const FLOOR = shape.floor;

/** The seven on their hooks along the back, from the first sliver to the rind: by their place in `LATE.moon.phases`. */
export const MOON_HOOKS = [
  { phase: 1, x: -6.6, z: 2.6, turn: 90 },
  { phase: 2, x: -6.6, z: -1.2, turn: 80 },
  { phase: 3, x: -4.4, z: -4.8, turn: 45 },
  { phase: 4, x: 0, z: -5.9, turn: 0 },
  { phase: 5, x: 4.4, z: -4.8, turn: -45 },
  { phase: 6, x: 6.6, z: -1.2, turn: -80 },
  { phase: 7, x: 6.6, z: 2.6, turn: -90 },
] as const;

export const MOON_INSIDE: Inside = {
  id: 'under-the-basin',
  name: 'Under the Basin',
  of: 'moon-basin',
  pack: 'moon',
  rooms: [
    {
      id: 'moon-cellar',
      name: 'The Seven on Their Hooks',
      shape,
      look: {
        rules: 0x36437c,
        breaks: 0xe6f6ff,
        wears: 'seven moons, each on a hook',
        light: { color: 0xd4e0ff, strength: 1.05 },
        soft: { above: 0x7c8cd0, below: 0x36437c, strength: 1.35 },
        lamps: 0xd8e8ff,
        dark: 0x080c1e,
        underfoot: 'stone',
        motes: [{ colors: [0xffffff, 0xcfdcf6, 0x7c8cd0], rise: 0.05, every: 2, shape: 'plus' }],
        sounds: [{ effect: 'drip', every: [9, 20] }],
      },
      things: [
        ...MOON_HOOKS.map(
          ({ phase, x, z, turn }): Row => ['moon-hook', x, FLOOR, z, turn, phase - 1],
        ),
        ['moon-crate', 5.4, FLOOR, 5.6, 40],
      ],
      blocking: { 'moon-hook': 0.5, 'moon-crate': 0.9 },
    },
  ],
  doors: [
    {
      id: 'moon-door',
      kind: 'ladder',
      a: {
        ...lateSpot(MOON_AT, 0, 0),
        reach: 1.9,
        label: 'Open the round door',
        stand: { ...lateSpot(MOON_AT, 0, 2.6), facing: 0 },
      },
      b: {
        room: 'moon-cellar',
        x: 0,
        z: 7.2,
        reach: 1.1,
        label: 'Up into the basin',
        stand: { x: 0, z: 5.2, facing: 180 },
      },
      opens: { moonless: true },
      shut: 'Shut fast. The moon lies on it seven nights of eight. Come on the eighth, after dark.',
    },
  ],
};
