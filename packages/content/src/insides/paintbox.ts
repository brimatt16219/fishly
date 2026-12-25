import type { InsideRoom, RoomLook, RoomPool, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';

/**
 * The Paintbox (task 5.123.3), the last ledge of the Godsdeep before the Dormitory: after
 * the dark, and before the quiet, a rest. The smallest of the eight washed the brushes
 * here. Six colours lie about a basin like the slices of a cake, and the water in the
 * middle is where all of them meet. The colour under the bobber decides who bites.
 */
const FLOOR = 1;
/** The middle of the basin. */
export const PAINT_AT = { x: 0, z: 2 } as const;
/** From the back round to the left, as `godsdeepInsides.json` has them: at its rim, over its depth, and of its light. */
export const PAINTS = [
  { id: 'red', rim: 0xffb0b0, deep: 0xc03048, light: 0xff6070 },
  { id: 'orange', rim: 0xffd8a8, deep: 0xd86c28, light: 0xffa050 },
  { id: 'yellow', rim: 0xfff4b8, deep: 0xd8ac30, light: 0xffe068 },
  { id: 'green', rim: 0xc4f8c8, deep: 0x349c58, light: 0x70e08c },
  { id: 'blue', rim: 0xb8dcff, deep: 0x2c60c0, light: 0x64a4ff },
  { id: 'violet', rim: 0xe4c8ff, deep: 0x7444b0, light: 0xb880f0 },
] as const;

interface Made {
  shapeOf: (id: string) => RoomShape;
  look: RoomLook;
  water: (room: string, pool: string, habitat: string, glow: RoomPool['glow']) => RoomPool;
}

const to = (value: number): number => Math.round(value * 100) / 100;

export const paintbox = ({ shapeOf, look, water }: Made): InsideRoom => ({
  id: 'deep-paintbox',
  name: 'The Paintbox',
  shape: shapeOf('deep-paintbox'),
  look: {
    ...look,
    rules: 0xc8bcd8,
    breaks: 0xffe068,
    wears: 'six colours, and the water that they were washed in',
    light: { color: 0xfff4e8, strength: 1.2 },
    soft: { above: 0xd8d0f0, below: 0x6c5c84, strength: 1.35 },
    lamps: 0xfff0c8,
    dark: 0x140f20,
    motes: [
      { colors: [0xff6070, 0xffe068, 0x64a4ff], rise: 0.12, every: 3, shape: 'dot' },
      { colors: [0xffa050, 0x70e08c, 0xb880f0], rise: 0.12, every: 3, shape: 'dot' },
    ],
  },
  things: [
    ...PAINTS.map(({ id: _ }, i): Row => {
      const angle = (i * Math.PI) / 3;
      return [
        'paint-jar',
        to(PAINT_AT.x + Math.sin(angle) * 12),
        FLOOR,
        to(PAINT_AT.z - Math.cos(angle) * 12),
        // Its mouth to the middle.
        to(-i * 60),
        i,
      ];
    }),
    ['paint-brush', -14, FLOOR, -11.6, 14, 0],
    ['paint-brush', 14.6, FLOOR, -11.4, -20, 1],
    ['paint-rack', 21.4, FLOOR, 14.2, -30],
    ['paint-dab', -19, FLOOR, 8, 0, 0],
    ['paint-dab', -17.2, FLOOR, -6, 60, 1],
    ['paint-dab', 17.6, FLOOR, -4.4, 130, 2],
    ['paint-dab', 14.4, FLOOR, 12.8, 220, 0],
  ],
  blocking: { 'paint-jar': 0.86, 'paint-brush': 0.7, 'paint-rack': 0.85 },
  pools: [
    ...PAINTS.map(({ id, rim, deep, light }) =>
      water('deep-paintbox', id, `paint-${id}`, { rim, deep, light }),
    ),
    water('deep-paintbox', 'rinse', 'paint-rinse', {
      rim: 0xffffff,
      deep: 0xa89cc0,
      light: 0xf0e8ff,
    }),
  ],
  hazards: [
    { kind: 'depth', grade: 3, name: 'the Paintbox', outline: shapeOf('deep-paintbox').shell },
  ],
});
