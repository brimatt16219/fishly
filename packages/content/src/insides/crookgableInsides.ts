import type { Inside, RoomShape } from '../insideTypes.ts';
import { onCrookgable, SPOTS } from '../places/crookgable/at.ts';
import { TAVERN } from '../places/crookgable/quay.ts';
import { TOWER } from '../places/crookgable/story.ts';
import shapes from './crookgableInsides.json' with { type: 'json' };

/**
 * What lies within Crookgable (task 5.133): the snug of the tavern, where one is told that
 * nothing is for sale; the market behind the Blind Gate, where everything is; and the ground
 * floor of the Tall Story, where the Quiet Hands keep their book. The last two open for good
 * to whoever wears the mark, which is three jobs done (`crookgableTale.ts`). The outlines are in
 * `crookgableInsides.json`, which Blender builds the shells from (`tools/models/inside_crookgable.py`).
 *
 * The boards of the market are those of Undersold: it is the branch, and this is the house.
 */
const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

export const CITY_FLOOR = 1;
const FLOOR = CITY_FLOOR;
/** The quest that gives the mark, and with it both doors. */
export const MARK = 'the-way-over';

/** Where each stall of the market stands. */
export const CITY_STALLS = {
  baits: { room: 'blind-market', x: -5.2, z: -3 },
  clothes: { room: 'blind-market', x: 0, z: -3.4 },
  things: { room: 'blind-market', x: 5.2, z: -3 },
} as const;
export const THIRD_CHAIR = { x: -4.4, z: 1.6 } as const;
export const BOOK = { x: 0, z: -1.6 } as const;

export const CROOKGABLE_INSIDE: Inside = {
  id: 'crookgable-within',
  name: 'Crookgable, within',
  of: 'crookgable',
  pack: 'crookgable',
  rooms: [
    {
      id: 'crookgable-snug',
      name: 'The Snug',
      shape: shapeOf('crookgable-snug'),
      look: {
        rules: 0x4a2c38,
        breaks: 0xf0a850,
        wears: 'the fire, and one candle on each table',
        light: { color: 0xf4d8c0, strength: 0.95 },
        soft: { above: 0xb08890, below: 0x6a4448, strength: 1.4 },
        lamps: 0xf0a850,
        lampsLit: 0.6,
        dark: 0x120a10,
        underfoot: 'boards',
        rain: 0.3,
        motes: [{ colors: [0xf0d0b0, 0xb08878, 0x6a4c50], rise: 0.1, every: 2.4, shape: 'dot' }],
        sounds: [{ effect: 'ropeCreak', every: [16, 32], at: { x: 3, z: -3 } }],
      },
      things: [
        ['snug-bar', -1.6, FLOOR, -2.7, 0],
        ['snug-hearth', -5.7, FLOOR, -1.7, 90],
        ['snug-booth', THIRD_CHAIR.x - 0.6, FLOOR, THIRD_CHAIR.z, 90, 0],
        ['snug-booth', 3.2, FLOOR, -2.8, 0, 1],
        ['snug-table', -0.4, FLOOR, 1.4, 20],
        ['bit-stool', -1.5, FLOOR, 1.8, 0],
        ['bit-stool', 0.7, FLOOR, 1.2, 0],
        ['bit-keg', -5.6, FLOOR, -3.6, 0, 0],
        ['bit-keg', 5.6, FLOOR, 3.6, 0, 1],
        ['snug-mat', 0, FLOOR, 3.9, 180],
      ],
      hung: [['snug-shelves', -1.6, FLOOR, -4.35, 0]],
      blocking: {
        'snug-bar': 1,
        'snug-hearth': 0.9,
        'snug-booth': 0.9,
        'snug-table': 0.85,
      },
    },
    {
      id: 'blind-market',
      name: 'The Blind Market',
      shape: shapeOf('blind-market'),
      look: {
        rules: 0x35224e,
        breaks: 0xff5a6e,
        wears: 'the red lamps, by which one sees a purple thumb',
        light: { color: 0xe4ccff, strength: 0.85 },
        soft: { above: 0x7a5aa4, below: 0x7a3a50, strength: 1.4 },
        lamps: 0xff6a70,
        lampsLit: 0.55,
        dark: 0x0b0714,
        underfoot: 'stone',
        motes: [{ colors: [0xc8a0f0, 0x8a5ab8, 0x4a2c68], rise: 0.26, every: 3, shape: 'dot' }],
        sounds: [
          { effect: 'ropeCreak', every: [18, 36], at: { x: -7, z: 1 } },
          { effect: 'drip', every: [9, 18] },
        ],
      },
      things: [
        ['market-stall-low', CITY_STALLS.baits.x, FLOOR, CITY_STALLS.baits.z, 0, 1],
        ['market-stall-low', CITY_STALLS.clothes.x, FLOOR, CITY_STALLS.clothes.z, 0, 2],
        ['market-stall-low', CITY_STALLS.things.x, FLOOR, CITY_STALLS.things.z, 0, 3],
        ['blind-lamp', -2.6, FLOOR, -4.4, 0],
        ['blind-lamp', 2.6, FLOOR, -4.4, 0],
        ['blind-lamp', -8.2, FLOOR, 3, 0],
        ['blind-lamp', 8.2, FLOOR, 3, 0],
        ['market-shopper', -7.4, FLOOR, 0.6, 140, 0],
        ['market-shopper', 7.2, FLOOR, 1, -120, 2],
        ['market-crates', -5.8, FLOOR, 3.8, 14, 0],
        ['market-crates', 5.8, FLOOR, 3.8, -18, 1],
        ['snug-mat', 0, FLOOR, 4.9, 180],
      ],
      hung: [['blind-curtain', 0, FLOOR, -5.35, 0]],
      blocking: { 'market-stall-low': 1, 'market-shopper': 0.7, 'market-crates': 0.9 },
    },
    {
      id: 'quiet-room',
      name: 'The Quiet Room',
      shape: shapeOf('quiet-room'),
      look: {
        rules: 0x2c2440,
        breaks: 0xf2d890,
        wears: 'the one lamp, over the one book',
        light: { color: 0xdcd4f4, strength: 0.8 },
        soft: { above: 0x74689a, below: 0x5a4650, strength: 1.35 },
        lamps: 0xf2d890,
        lampsLit: 0.6,
        dark: 0x0a0812,
        underfoot: 'boards',
        rain: 0.15,
        sounds: [{ effect: 'hullGroan', every: [14, 30], at: { x: 0, z: -3 } }],
      },
      things: [
        ['quiet-book', BOOK.x, FLOOR, BOOK.z, 0],
        ['quiet-chair', 3.6, FLOOR, -2, -40],
        ['quiet-chair', -3.6, FLOOR, 1.4, 90],
        ['bit-crate', 4.2, FLOOR, 2.9, 20, 0],
        ['snug-mat', 0, FLOOR, 3.3, 180],
      ],
      hung: [
        ['quiet-shelves', -2.6, FLOOR, -3.75, 0],
        ['quiet-shelves', 2.4, FLOOR, -3.75, 0],
      ],
      blocking: { 'quiet-book': 0.9, 'quiet-chair': 0.85 },
    },
  ],
  doors: [
    {
      id: 'snug-door',
      kind: 'door',
      a: {
        ...onCrookgable(TAVERN.door.x, TAVERN.door.z),
        reach: 1.7,
        label: 'Go in',
        stand: { ...onCrookgable(TAVERN.door.x, TAVERN.door.z + 1), facing: 0 },
      },
      b: {
        room: 'crookgable-snug',
        x: 0,
        z: 4,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 0, z: 2.9, facing: 180 },
      },
    },
    {
      id: 'blind-gate',
      kind: 'door',
      opens: { quest: { id: MARK } },
      shut: 'A gate without a handle, and a red lamp over it. "There is no door here," says the door.',
      a: {
        ...onCrookgable(SPOTS.market.x, SPOTS.market.z + 1),
        reach: 1.7,
        label: 'Show your thumb',
        stand: { ...onCrookgable(SPOTS.market.x, SPOTS.market.z + 2.2), facing: 0 },
      },
      b: {
        room: 'blind-market',
        x: 0,
        z: 5,
        reach: 0.8,
        label: 'Out to the lanes',
        stand: { x: 0, z: 3.7, facing: 180 },
      },
    },
    {
      id: 'tall-story-door',
      kind: 'door',
      opens: { quest: { id: MARK } },
      shut: 'Somebody looks at your thumb through a hole, for a long time. Then the hole is shut.',
      a: {
        ...onCrookgable(TOWER.x, TOWER.z + TOWER.half.z + 0.8),
        reach: 1.7,
        label: 'Knock, once',
        stand: { ...onCrookgable(TOWER.x, TOWER.z + TOWER.half.z + 1.9), facing: 0 },
      },
      b: {
        room: 'quiet-room',
        x: 0,
        z: 3.4,
        reach: 0.75,
        label: 'Go out',
        stand: { x: 0, z: 2.2, facing: 180 },
      },
    },
  ],
};
