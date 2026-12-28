import type { Inside, InsideRoom, RoomLook, RoomPool, RoomShape } from '../insideTypes.ts';
import { LENDING } from '../lending.ts';
import type { BookId } from '../lendingTypes.ts';
import type { Row } from '../maps/rows.ts';
import { LENDING_DOOR, ROCKS_AT } from '../places/lendingRocks.ts';
import shapes from './lendingInsides.json' with { type: 'json' };

/**
 * The reading room of the Lending Rocks and its first five books (task 5.12). Every book is a
 * room by itself, with one hue, one pool and one rule (`lending.ts`); its door is the lectern, and
 * opens to whoever has that book out. The outlines are in `lendingInsides.json`, which Blender
 * reads too (tools/models/inside_lending.py).
 */
const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
export const LENDING_SPOTS = shapes.spots;
export const LENDING_FLOOR = 1;
const F = LENDING_FLOOR;
const { desk, ladder, register } = shapes.spots;
const { lectern, box, margin, shelves, tunes, bang } = LENDING;

interface Picture {
  look: RoomLook;
  glow: RoomPool['glow'];
  things: readonly Row[];
  blocking: Readonly<Record<string, number>>;
}

/** What each book looks like: its hue, its water, and what stands in it beside the note in the margin. */
const PICTURES: Readonly<Record<BookId, Picture>> = {
  tunes: {
    look: {
      rules: 0xe89ab8,
      breaks: 0x2f3a70,
      wears: 'the notes, which are ink',
      light: { color: 0xffeef4, strength: 1.35 },
      soft: { above: 0xffd4e2, below: 0xb8688c, strength: 1.25 },
      lampsLit: 0.3,
      dark: 0x2a1220,
      motes: [{ colors: [0xffffff, 0xffd9e0, 0xe89ab8], rise: 0.12, every: 2, shape: 'dot' }],
    },
    glow: { rim: 0xffd9e0, deep: 0x8c3c64, light: 0xfff0f4 },
    things: [
      ['tunes-hand', 0, F, -6.5, 0],
      ['tunes-stand', -6.4, F, 2.2, 60],
      ['tunes-stand', 6.7, F, 0.6, -70],
      ...tunes.stones.map(({ x, z }, i): Row => ['tunes-stone', x, F, z, 0, i]),
    ],
    blocking: { 'tunes-hand': 0.8, 'tunes-stand': 0.7 },
  },
  bang: {
    look: {
      rules: 0x5a5488,
      breaks: 0xffd21f,
      wears: 'whatever goes bang',
      light: { color: 0xd4d0ff, strength: 1.05 },
      soft: { above: 0x8c86c4, below: 0x3c3868, strength: 1.3 },
      lamps: 0xffe45a,
      lampsLit: 0.35,
      dark: 0x100e20,
      motes: [{ colors: [0xc8c4f0, 0x8c86c4, 0x5a5488], rise: 0.3, every: 1.6, shape: 'dot' }],
    },
    glow: { rim: 0xb0a8e8, deep: 0x241e4c, light: 0xe8e4ff },
    things: [
      ['bang-cloud', 0, F, -6.4, 0],
      ['bang-barrel', -7, F, 1.6, 30],
      ['bang-barrel', 6.9, F, 1.8, -20],
      ...bang.stones.map(({ x, z }, i): Row => ['bang-stone', x, F, z, 0, i]),
    ],
    blocking: { 'bang-cloud': 0.7, 'bang-barrel': 0.85 },
  },
  fingers: {
    look: {
      rules: 0xb83e3a,
      breaks: 0xf4f0e7,
      wears: 'the teeth, and the bandages',
      light: { color: 0xffe0d4, strength: 1.3 },
      soft: { above: 0xe88c7c, below: 0x7a2424, strength: 1.2 },
      lampsLit: 0.3,
      dark: 0x240808,
      motes: [{ colors: [0xffffff, 0xf4c8b8, 0xd86c5c], rise: 0.2, every: 1.2, shape: 'ring' }],
    },
    glow: { rim: 0xff9c84, deep: 0x5c1420, light: 0xffd8c8 },
    things: [
      ['fingers-jaws', 0, F, -6.4, 0],
      ['fingers-line', -6.1, F, 2.4, 62],
      ['fingers-kit', 6.4, F, 1.6, -60],
    ],
    blocking: { 'fingers-jaws': 0.85, 'fingers-line': 0.6, 'fingers-kit': 0.85 },
  },
  window: {
    look: {
      rules: 0xd8a04c,
      breaks: 0x8fb8d8,
      wears: 'the sky in the panes',
      light: { color: 0xffe8c0, strength: 1.05 },
      soft: { above: 0xe8bc78, below: 0x8c5c2c, strength: 1.1 },
      lampsLit: 0.2,
      dark: 0x221406,
      underfoot: 'boards',
      motes: [{ colors: [0xffffff, 0xffe9b0, 0xe0b060], rise: 0.04, every: 4, shape: 'dot' }],
      sounds: [{ effect: 'clockTick', every: [5, 9] }],
    },
    glow: { rim: 0xd8a860, deep: 0x5c3814, light: 0xf0cc88 },
    things: [
      ['window-tall', 0, F, -6.7, 0],
      ['window-chair', -6.6, F, 2.2, 70],
      ['window-cat', 6.5, F, 2.4, -50],
    ],
    blocking: { 'window-tall': 0.8, 'window-chair': 0.85, 'window-cat': 0.7 },
  },
  errata: {
    look: {
      rules: 0xe8e4dc,
      breaks: 0xc24a3e,
      wears: 'the corrections',
      light: { color: 0xffffff, strength: 1.3 },
      soft: { above: 0xf4f0ea, below: 0xa8a4a0, strength: 1.2 },
      lampsLit: 0.2,
      dark: 0x24221f,
      motes: [{ colors: [0xc24a3e, 0xe0887a, 0xe8e4dc], rise: -0.12, every: 1.4, shape: 'plus' }],
    },
    glow: { rim: 0xffffff, deep: 0x7c8894, light: 0xffffff },
    things: [
      ['errata-chair', 0, F, -6.5, 0],
      ['errata-stairs', -6.6, F, 2, 80],
      ['errata-sign', 6.4, F, 1.4, -40],
    ],
    blocking: { 'errata-chair': 0.6, 'errata-stairs': 0.85, 'errata-sign': 0.7 },
  },
};

const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

export const LENDING_INSIDE: Inside = {
  id: 'the-lending-library',
  name: 'The lending library',
  of: 'lending-rocks',
  pack: 'lending',
  rooms: [
    {
      id: LENDING.room,
      name: 'The reading room',
      shape: shapeOf(LENDING.room),
      look: {
        rules: 0x2f7a5c,
        breaks: 0xb8743c,
        wears: 'the wood of the shelves',
        light: { color: 0xfff0d8, strength: 1.35 },
        soft: { above: 0xc8dcc8, below: 0x4c6450, strength: 1.2 },
        lampsLit: 0.5,
        dark: 0x0c1a14,
        underfoot: 'boards',
        motes: [{ colors: [0xffffff, 0xece4cc, 0xa8b8a0], rise: 0.03, every: 1.5, shape: 'dot' }],
        sounds: [{ effect: 'clockTick', every: [4, 8] }],
      },
      things: [
        ['lending-desk', desk.x, F, desk.z, 40],
        ['lending-lectern', lectern.x, F, lectern.z, 0],
        ['lending-box', box.x, F, box.z, -30],
        ['lending-rug', lectern.x, F, lectern.z + 1.2, 0],
        ['lending-ladder', ladder.x, F, ladder.z, -90],
        ['lending-register', register.x, F, register.z, 70],
        ['lending-lamp', -2.9, F, 3.6, 0],
        ['lending-lamp', 6.2, F, 1.6, 0],
        ...Object.values(shelves).map(
          ({ x, z }, i): Row => ['lending-shelf', x, F, z - 0.75, 0, i],
        ),
      ],
      blocking: {
        'lending-desk': 0.92,
        'lending-lectern': 0.75,
        'lending-box': 0.85,
        'lending-ladder': 0.8,
        'lending-register': 0.85,
        'lending-lamp': 0.5,
        'lending-shelf': 0.9,
      },
    },
    ...LENDING.books.map(({ id, room, title, habitat }): InsideRoom => {
      const { look, glow, things, blocking } = PICTURES[id];
      return {
        id: room,
        name: title,
        shape: shapeOf(room),
        look,
        pools: [{ area: LENDING.area, habitat, pool: 'pool', glow }],
        things: [...things, ['book-margin', margin.x, F, margin.z, -40]],
        blocking: { ...blocking, 'book-margin': 0.5 },
      };
    }),
  ],
  doors: [
    {
      id: 'lending-door',
      kind: 'stairs',
      a: {
        x: ROCKS_AT.x + LENDING_DOOR.x,
        z: ROCKS_AT.z + LENDING_DOOR.z,
        reach: 1.5,
        label: 'Up to the library',
        stand: { x: ROCKS_AT.x + LENDING_DOOR.x, z: ROCKS_AT.z + LENDING_DOOR.z + 1.4, facing: 0 },
      },
      b: {
        room: LENDING.room,
        x: 0,
        z: 5.9,
        reach: 0.9,
        label: 'Down to the dock',
        stand: { x: 0, z: 4, facing: 180 },
      },
    },
    // One door for each book, all of them at the lectern: only that of the book in hand is there.
    ...LENDING.books.map(({ id, short, room }) => ({
      id: `book-${id}`,
      kind: 'page' as const,
      a: {
        room: LENDING.room,
        ...lectern,
        label: `Step into ${short}`,
        stand: { x: lectern.x, z: lectern.z + 1.4, facing: 0 },
      },
      b: {
        room,
        x: 0,
        z: 6.2,
        reach: 1.3,
        label: 'Shut the book',
        stand: { x: 0, z: 4.7, facing: 180 },
      },
      opens: { book: id },
      shut: LENDING.words.bare,
    })),
  ],
};
