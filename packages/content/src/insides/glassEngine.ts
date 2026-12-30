import type { Inside, InsideRoom, RoomShape } from '../insideTypes.ts';
import { LEVEL, onBurnishaw, SPOTS } from '../places/burnishaw/at.ts';
import shapes from './glassEngine.json' with { type: 'json' };

/**
 * Within the Glass Engine of Burnishaw (task 5.138): a winter garden with an engine in it, or the
 * other way round. The warm engine keeps the palms, and its water comes from the Basin and goes
 * back there. The wheels turn by the page (`COGS` in `places/burnishaw/dress.ts`). The outline is
 * in `glassEngine.json`, which Blender builds the shell from (`tools/models/inside_glass_engine.py`).
 */
const shape = shapes.rooms['glass-engine'] as unknown as RoomShape;
export const ENGINE_FLOOR = shape.floor;
const FLOOR = ENGINE_FLOOR;
export const ENGINE_ROOM = 'glass-engine';
/** The middle one of its three doors, up on the terrace. */
const door = onBurnishaw(SPOTS.engine.x, SPOTS.engine.z + 9);

const hall: InsideRoom = {
  id: ENGINE_ROOM,
  name: 'The Glass Engine',
  shape,
  look: {
    rules: 0xd8a850,
    breaks: 0x4aa070,
    wears: 'the palms, and the glass behind them',
    light: { color: 0xfff0d0, strength: 1.05 },
    soft: { above: 0xf0dcb0, below: 0x8a6440, strength: 1.35 },
    lamps: 0xffd890,
    lampsLit: 0.6,
    dark: 0x14100a,
    underfoot: 'stone',
    rain: 0.5,
    motes: [{ colors: [0xfffaf0, 0xf0e4cc, 0xd8c8a8], rise: 0.35, every: 2.2, shape: 'dot' }],
    sounds: [{ effect: 'steamSigh', every: [14, 26], at: { x: 4.6, z: -5.6 } }],
  },
  pools: [
    {
      area: 'midway-isles',
      habitat: 'the-basin',
      pool: 'well',
      glow: { rim: 0xc8f4dc, deep: 0x1c5c5c, light: 0x7cd8b8 },
      shines: [],
    },
  ],
  things: [
    ['engine-bed', -1.4, FLOOR, -6.3, 0],
    ['engine-boiler', 6.6, FLOOR, -5.5, 0],
    ['engine-palm', -8.7, FLOOR, -4.6, 0, 0],
    ['engine-palm', 9.5, FLOOR, -2.6, 40, 1],
    ['engine-palm', -9.7, FLOOR, 3.8, 110, 1],
    ['engine-palm', 9.3, FLOOR, 4.6, 200, 0],
    ['engine-bench', -9.8, FLOOR, -0.4, 90],
    ['engine-bench', 9.8, FLOOR, 1, -90],
    ['engine-table', -6.6, FLOOR, 5.2, 20],
    ['engine-table', 6.8, FLOOR, 5.4, -30],
    ['engine-carpet', 0, FLOOR, 5.6, 0],
  ],
  hung: [
    ['engine-lamp', -10.9, FLOOR, 0, 90],
    ['engine-lamp', 10.9, FLOOR, -1, -90],
    ['engine-lamp', -7.6, FLOOR, -7.3, 0],
  ],
  blocking: {
    'engine-bed': 1,
    'engine-boiler': 0.9,
    'engine-palm': 0.6,
    'engine-bench': 0.9,
    'engine-table': 0.7,
  },
};

export const GLASS_ENGINE: Inside = {
  id: 'within-the-engine',
  name: 'Burnishaw, within',
  of: 'burnishaw',
  pack: 'glass-engine',
  rooms: [hall],
  doors: [
    {
      id: 'engine-doors',
      kind: 'door',
      a: {
        ...door,
        reach: 2,
        label: 'Into the glass hall',
        stand: { x: door.x, z: door.z + 1.6, facing: 0 },
      },
      b: {
        room: ENGINE_ROOM,
        x: 0,
        z: 6.9,
        reach: 1,
        label: 'Out to the terrace',
        stand: { x: 0, z: 5.2, facing: 180 },
      },
    },
  ],
};

/** Its two wheels, round the middle of the room: x, y, z, which of the two, and how fast it turns. */
export const ENGINE_WHEELS = [
  [-3.1, FLOOR + 2.8, -5.9, 1, 0.42],
  [0.9, FLOOR + 2.9, -5.9, 0, -0.7],
] as const;
/** Where the boiler breathes out. */
export const ENGINE_VALVE = [6.6, FLOOR + 4.9, -5.5] as const;
