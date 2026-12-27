import { FLEETING } from '../fleeting.ts';
import type { Inside, RoomShape } from '../insideTypes.ts';
import type { Corner } from '../types.ts';
import shapes from './fleetingInsides.json' with { type: 'json' };

/**
 * Two isles that are there at times only (tasks 5.14 and 5.55), and so are rooms and not places
 * of the sea. Doubtful Isle has fog for walls and water for a floor: one sails into it
 * (`apps/server/src/room/Doubtful.ts`), and whoever has no boat goes home by the garden gate.
 * Brightfoot lies over nothing at the top of the rainbow, whose foot is its only door.
 *
 * The outlines are in `fleetingInsides.json`, which Blender reads too
 * (tools/models/inside_fleeting.py).
 */
const rooms = shapes.rooms as unknown as Record<'doubtful-isle' | 'brightfoot', RoomShape>;
const { doubtful, bright } = FLEETING;
/** How high one stands on each. */
export const DOUBTFUL_GROUND = shapes.rooms['doubtful-isle'].raised.isle.y;
export const BRIGHT_GROUND = shapes.rooms.brightfoot.isles.bow.y;
/** The water of Brightfoot, for the page to lay its light on. */
export const BRIGHT_POOL = shapes.rooms.brightfoot.pools.light as unknown as {
  y: number;
  outline: readonly Corner[];
};
const G = DOUBTFUL_GROUND;
const B = BRIGHT_GROUND;
const bow = shapes.rooms.brightfoot.isles.bow.outline as unknown as readonly Corner[];
/** Where whoever goes home without a boat comes out: at Drizzle End, on the grass. */
const HOME = { x: -151, z: -25 } as const;

export const DOUBTFUL_INSIDE: Inside = {
  id: 'doubtful-isle',
  name: 'Doubtful Isle',
  of: 'drizzle-end',
  pack: 'doubtful',
  rooms: [
    {
      id: 'doubtful-isle',
      name: 'Doubtful Isle',
      shape: rooms['doubtful-isle'],
      look: {
        rules: 0x98a4b8,
        breaks: 0xffc860,
        wears: 'one window, one lamp, and the steam over a cup',
        light: { color: 0xd4dcf0, strength: 0.8 },
        soft: { above: 0x9aa8c4, below: 0x4c5870, strength: 1.35 },
        lamps: 0xffc860,
        lampsLit: 0.9,
        dark: 0x5c6880,
        underfoot: 'grass',
        motes: [{ colors: [0xe0e8f4, 0xb8c4d8, 0x8c9ab4], rise: 0.06, every: 2.4, shape: 'dot' }],
        sounds: [
          { effect: 'ropeCreak', every: [10, 24] },
          { effect: 'drip', every: [8, 18] },
        ],
      },
      pools: [
        {
          area: doubtful.area,
          habitat: doubtful.habitat,
          pool: 'sea',
          glow: { rim: 0xb4c4d8, deep: 0x38485c, light: 0xc8d4e4 },
          shines: [],
        },
      ],
      things: [
        ['doubtful-house', -3.4, G, -7.2, 14],
        ['doubtful-table', doubtful.plate.x, G, doubtful.plate.z, -18],
        ['doubtful-lamp', 1.9, G, 1.5, 0],
        ['doubtful-gate', -6.9, G, -1.4, 60],
        ['bit-washing', 6.2, G + 1.5, -6.4, 35, 1],
        ['bit-pot-plant', -0.4, G, -4.6, 0, 0],
        ['bit-bucket', -6.2, G, -4.4, 0, 1],
        ['shore-grass', 7.4, G, -1.4, 0, 0],
        ['shore-grass', -4.6, G, 1.4, 40, 1],
        ['shore-grass', 2.6, G, -10.6, 90, 0],
        ['shore-grass', 7.2, G, -9, 140, 1],
      ],
      blocking: {
        'doubtful-house': 0.94,
        'doubtful-table': 0.8,
        'doubtful-lamp': 0.5,
        'doubtful-gate': 0.8,
      },
    },
  ],
  doors: [
    {
      id: 'doubtful-gate',
      kind: 'door',
      oneWay: true,
      a: {
        room: 'doubtful-isle',
        x: -6.4,
        z: -1.6,
        reach: 1.2,
        label: 'Home by the garden gate',
        stand: { x: -3.6, z: -1.4, facing: 90 },
      },
      b: {
        ...HOME,
        reach: 1,
        label: 'Out of the fog',
        stand: { ...HOME, facing: 0 },
      },
    },
  ],
};

export const BRIGHTFOOT_INSIDE: Inside = {
  id: 'brightfoot',
  name: 'Brightfoot',
  of: 'lanternquay',
  pack: 'brightfoot',
  rooms: [
    {
      id: 'brightfoot',
      name: 'Brightfoot',
      shape: rooms.brightfoot,
      openAir: true,
      look: {
        rules: 0xa8d4f0,
        breaks: 0xf8b0c8,
        wears: 'whatever the pool is, which is never the same for long',
        light: { color: 0xfff8ec, strength: 1.6 },
        soft: { above: 0xd8ecf8, below: 0xb4c0e0, strength: 1.35 },
        dark: 0xa8cce8,
        underfoot: 'grass',
        motes: [
          { colors: [0xffffff, 0xf8b0c8, 0x8c78e0], rise: 0.3, every: 2, shape: 'plus' },
          { colors: [0xffffff, 0xf8d850, 0x48c884], rise: 0.3, every: 2, shape: 'plus' },
        ],
        sounds: [{ effect: 'lineSings', every: [9, 20] }],
      },
      pools: [
        {
          area: bright.area,
          habitat: bright.lights[0]?.habitat ?? 'warm-light',
          pool: 'light',
          glow: { rim: 0xffffff, deep: 0xb8b0e0, light: 0xffffff },
          shines: [],
        },
      ],
      walls: [[...bow, bow[0] ?? [0, 0]]],
      things: [
        ['bright-spool', -7.4, B, 1.6, 40],
        ['bright-bow', 0, B, -8, 0],
        ['bright-foot', 0, B, 8.2, 0],
        ['bright-tuft', 8.6, B, -2.6, 0, 0],
        ['bright-tuft', -8.8, B, -3.4, 60, 1],
        ['bright-tuft', 4.6, B, 7, 120, 1],
        ['bright-tuft', -4.4, B, 7.4, 200, 0],
      ],
      blocking: { 'bright-spool': 0.85, 'bright-bow': 0.9 },
    },
  ],
  doors: [
    {
      id: 'rainbow-foot',
      kind: 'lift',
      a: {
        ...bright.foot,
        reach: 2.4,
        label: 'Up the rainbow',
        stand: { x: bright.foot.x, z: bright.foot.z + 1.6, facing: 0 },
      },
      b: {
        room: 'brightfoot',
        x: 0,
        z: 8.2,
        reach: 1.4,
        label: 'Down the rainbow',
        stand: { x: 0, z: 6.4, facing: 180 },
      },
      opens: { weather: [bright.weather] },
      shut: 'Grass, and a warm round patch in it, as if something had stood here.',
    },
  ],
};
