import type {
  DoorSide,
  Inside,
  InsideDoor,
  InsideRoom,
  RoomLook,
  RoomPool,
  RoomShape,
} from '../insideTypes.ts';
import { sideWalls } from '../maps/edges.ts';
import type { Row } from '../maps/rows.ts';
import { LEDGES_AT, onSoundings } from '../places/godsdeep/at.ts';
import { CAGE } from '../places/godsdeep/index.ts';
import { LAST_NIGHTCAP } from '../quietThings.ts';
import type { Corner } from '../types.ts';
import shapes from './godsdeepInsides.json' with { type: 'json' };
import { GODSDEEP_LATER_DOORS, laterRooms } from './godsdeepLater.ts';

/**
 * The ledges of the Godsdeep (task 5.27), from the last daylight down to where he sits. A
 * god fell asleep fishing. Each ledge is lit by something else: daylight, then animals,
 * then whatever light one has brought, then him. He is only ever seen in parts.
 *
 * Every ledge goes down towards whoever looks at it, so its cliff faces them, and the
 * colours never go under what a phone shows in daylight: ink blue against a lighter edge,
 * never black. The outlines are in `godsdeepInsides.json`, which Blender builds the shells
 * from (`tools/models/place_godsdeep_ledges.py`).
 */
const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};
/** The floor of the ledges, and one flight of steps over it. */
export const LOW = 1;
export const HIGH = 2.05;

const below = (x: number, z: number) => ({ x: LEDGES_AT.x + x, z: LEDGES_AT.z + z });
const deep = (id: string, name: string) => [
  { kind: 'depth' as const, grade: 3, name, outline: shapeOf(id).shell },
];

const SNOW = [0xffffff, 0xb8d8f0, 0x5c88b8] as const;
const BUBBLES = [0xffffff, 0xa8ecff, 0x4a9cd0] as const;
const LIVING = [0xe8fff4, 0x7dffd8, 0x2f9c98] as const;
const LOOK: RoomLook = {
  rules: 0x2c6ca8,
  breaks: 0xf4e4a8,
  wears: 'the last of the daylight, and glass that keeps it',
  light: { color: 0xc8e4ff, strength: 1.25 },
  soft: { above: 0x6cb0e0, below: 0x28487c, strength: 1.4 },
  lamps: 0xffe0a0,
  lampsLit: 0.5,
  dark: 0x050f22,
  underfoot: 'stone',
  motes: [{ colors: SNOW, rise: -0.35, every: 3, shape: 'dot' }],
  sounds: [
    { effect: 'sleeperBreathes', every: [18, 26] },
    { effect: 'drip', every: [9, 20] },
  ],
};

const water = (room: string, pool: string, habitat: string, glow: RoomPool['glow']): RoomPool => {
  const one = shapeOf(room).pools?.[pool];
  if (!one) throw new Error(`${room} has no ${pool}`);
  const xs = one.outline.map(([x]) => x);
  const zs = one.outline.map(([, z]) => z);
  const [x, z] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  const [w, d] = [Math.max(...xs) - x, Math.max(...zs) - z];
  return {
    area: 'godsdeep',
    habitat,
    pool,
    glow,
    shines: [
      { x: x - w * 0.6, y: one.y + 1, z },
      { x: x + w * 0.6, y: one.y + 1, z },
      { x, y: one.y + 1, z: z - d * 0.6 },
      { x, y: one.y + 1, z: z + d * 0.6 },
    ],
  };
};

/** A flight down from a brink that runs along x, its foot towards the viewer. */
const flight = (x: number, brink: number): Row => ['deep-steps', x, LOW, brink + 0.675, 0];
const beside = (x: number, brink: number): Corner[][] =>
  sideWalls({ x, z: brink + 0.7, width: 2.8, depth: 1.3 }, 'z');

const BLOCKING = {
  'last-nightcap': 0.6,
  'deep-sponge': 0.7,
  'deep-cage-foot': 0.8,
  'deep-rib': 0.3,
  'deep-skull': 0.92,
  'deep-spine': 0.9,
  'deep-guest': 0.85,
  'deep-dish': 0.9,
  'deep-cairn': 0.85,
  'deep-lantern': 0.6,
  'deep-face': 0.96,
  'deep-hand': 0.92,
  'deep-other-hand': 0.94,
  'deep-little-line': 0.8,
  'deep-hook': 0.8,
  'deep-float': 0.85,
  'deep-lure': 0.85,
  'deep-tray': 0.96,
  'deep-button': 0.92,
  'deep-spool': 0.9,
} as const;

/** Where the cage lands. */
export const LANDS = { x: -30, z: -14.6 } as const;

const LEDGE: InsideRoom = {
  id: 'deep-ledge',
  name: 'The Lamp Ledge',
  shape: shapeOf('deep-ledge'),
  look: {
    ...LOOK,
    motes: [
      { colors: SNOW, rise: -0.35, every: 3, shape: 'dot' },
      { colors: BUBBLES, rise: 0.9, every: 2, shape: 'ring' },
    ],
  },
  pools: [
    water('deep-ledge', 'lip', 'last-daylight', { rim: 0x58a4d8, deep: 0x123c74, light: 0x3c80bc }),
  ],
  walkways: [flight(-14, -8), flight(16, -8)],
  walls: [...beside(-14, -8), ...beside(16, -8)],
  things: [
    ['deep-cage-foot', LANDS.x, HIGH, LANDS.z, 0],
    // A garden of glass sponges, each of which has kept a little of the day.
    ['deep-sponge', -21, HIGH, -17.8, 0, 2],
    ['deep-sponge', -17.4, HIGH, -19, 40, 0],
    ['deep-sponge', -8, HIGH, -18.6, 0, 1],
    ['deep-sponge', -3.6, HIGH, -17.6, 80, 2],
    ['deep-sponge', 0.4, HIGH, -19.4, 20, 0],
    ['deep-sponge', 7.6, HIGH, -18.8, 10, 2],
    ['deep-sponge', 11, HIGH, -17.4, 60, 0],
    ['deep-sponge', 20, HIGH, -18.8, 30, 1],
    ['deep-sponge', 33.6, HIGH, -16.8, 0, 2],
    ['deep-sponge', 37.4, HIGH, -13, 50, 0],
    ['deep-sponge', -39, LOW, -4, 0, 1],
    ['deep-sponge', -37.4, LOW, 1.4, 70, 0],
    ['deep-sponge', -25, LOW, -4.6, 0, 0],
    ['deep-sponge', -4, LOW, -5.4, 0, 1],
    ['deep-sponge', 4, LOW, -4.8, 30, 0],
    ['deep-sponge', 28, LOW, -4.8, 0, 2],
    ['deep-sponge', 37.6, LOW, -3.6, 0, 0],
    ['deep-sponge', -38.4, LOW, 11, 20, 2],
    ['deep-sponge', 37.8, LOW, 12.4, 0, 1],
    ['deep-lantern', -26, HIGH, -11, 0],
    ['deep-lantern', 20.4, HIGH, -10.6, 0],
    ['deep-lantern', 36.6, LOW, 6.4, 0],
    ['glim-comb', -32, LOW, -5.2, 30, 0],
    ['glim-comb', 12, LOW, -5.6, 90, 1],
    ['glim-wands', -19, LOW, -5.4, 0, 1],
    ['glim-wands', 32.4, LOW, -5.4, 0, 0],
    ['bit-crate', -34, HIGH, -11.4, 20, 0],
    ['bit-coil', -27, HIGH, -17.4],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-ledge', 'the Lamp Ledge'),
};

const TABLE: InsideRoom = {
  id: 'deep-table',
  name: 'The Long Table',
  shape: shapeOf('deep-table'),
  look: {
    ...LOOK,
    rules: 0x2f7c94,
    breaks: 0xf0e0b8,
    wears: 'the bones, and everybody who came to dinner',
    light: { color: 0xbcecec, strength: 1.2 },
    soft: { above: 0x5cb0bc, below: 0x24506c, strength: 1.4 },
    lamps: 0x8cffe0,
    dark: 0x041018,
    motes: [
      { colors: SNOW, rise: -0.35, every: 3, shape: 'dot' },
      { colors: LIVING, rise: 0.12, every: 3, shape: 'dot' },
    ],
  },
  pools: [
    water('deep-table', 'west', 'table-water', { rim: 0x6cd0c4, deep: 0x14485c, light: 0x3c9c9c }),
    water('deep-table', 'east', 'table-water', { rim: 0x6cd0c4, deep: 0x14485c, light: 0x3c9c9c }),
  ],
  walkways: [flight(0, -9)],
  walls: beside(0, -9),
  things: [
    // A whale, laid like a table: its head at one end, and its back along the whole of the bench.
    ['deep-skull', -34, HIGH, -15.4, 0],
    ...[-22, -13, 12, 21, 30].map((x): Row => ['deep-spine', x, HIGH, -18, 0]),
    ...[-31, -7, 7, 31].map((x, i): Row => ['deep-rib', x, LOW, 6, 0, i % 2]),
    ['deep-rib', -31, LOW, -4, 0, 1],
    ['deep-rib', 31, LOW, -4, 0, 0],
    // Everybody at it, and what they are having.
    ['deep-guest', -20, LOW, -5, 180, 0],
    ['deep-guest', -13.6, LOW, -5.2, 170, 1],
    ['deep-guest', 14, LOW, -5, 190, 2],
    ['deep-guest', 21, LOW, -5.2, 180, 0],
    ['deep-guest', -19, LOW, 17.4, 0, 2],
    ['deep-guest', 19, LOW, 17.6, 10, 1],
    ['deep-dish', -10, HIGH, -11.4, 0, 0],
    ['deep-dish', 9, HIGH, -11.4, 40, 1],
    ['deep-dish', -37, LOW, 12, 0, 1],
    ['deep-dish', 37, LOW, 13, 0, 0],
    ['deep-lantern', -4.4, LOW, 16.4, 0],
    ['deep-lantern', 4.4, HIGH, -11, 0],
    ['deep-lantern', 38.4, LOW, -4.6, 0],
    ['deep-lantern', -38.4, LOW, -4.6, 0],
    ['glim-wands', -34, LOW, 17.2, 0, 1],
    ['glim-wands', 33, LOW, 17, 0, 2],
    ['glim-comb', 0, LOW, 19.4, 0, 1],
    ['glim-comb', -40, HIGH, -11.6, 0, 0],
    ['glim-puffs', 40, HIGH, -12, 0, 1],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-table', 'the Long Table'),
};

const INK: InsideRoom = {
  id: 'deep-ink',
  name: 'The Ink',
  shape: shapeOf('deep-ink'),
  // One's own lamp, and whoever's stands beside it (`apps/client/src/godsdeep`). Past its ring the ground is ink blue with a lighter edge.
  look: {
    ...LOOK,
    rules: 0x24386c,
    breaks: 0xffd890,
    wears: 'your own lamp, and one that is not',
    light: { color: 0x90acec, strength: 0.62 },
    soft: { above: 0x4c68b4, below: 0x283c78, strength: 1.05 },
    lamps: 0xffdc98,
    lampsLit: 1,
    dark: 0x04081a,
    ownLamp: true,
    motes: [
      { colors: SNOW, rise: -0.35, every: 2, shape: 'dot' },
      { colors: LIVING, rise: 0.05, every: 2, shape: 'plus' },
    ],
    sounds: [{ effect: 'sleeperBreathes', every: [12, 18] }],
  },
  pools: [
    water('deep-ink', 'ink', 'the-ink', { rim: 0x7c98f0, deep: 0x141c50, light: 0x3850a0 }),
    water('deep-ink', 'brink', 'the-ink', { rim: 0x7c98f0, deep: 0x0c1238, light: 0x2c3c84 }),
  ],
  things: [
    // Somebody has piled stones, so that whoever has only one lamp knows where the wall is.
    ['deep-cairn', -31, LOW, -6, 0, 0],
    ['deep-cairn', -14, LOW, -13.4, 40, 1],
    ['deep-cairn', 7, LOW, -9, 80, 0],
    ['deep-cairn', 11, LOW, 15.4, 0, 1],
    ['deep-cairn', -26, LOW, 14.6, 0, 0],
    ['deep-cairn', 34, LOW, -5, 20, 1],
    ['deep-cairn', 22, LOW, -6.4, 0, 0],
    ['deep-lantern', 4.8, LOW, -17.4, 0],
    ['glim-comb', -33, LOW, 9, 0, 1],
    ['glim-comb', 10, LOW, -13, 60, 0],
    ['glim-comb', 31, LOW, -13, 20, 2],
    ['glim-puffs', -20, LOW, -16, 0, 1],
    ['glim-puffs', 5, LOW, 17, 0, 0],
    ['glim-wands', 35.4, LOW, 6, 0, 1],
    ['glim-wands', -9, LOW, 17, 0, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-ink', 'the Ink'),
};

const BED: InsideRoom = {
  id: 'deep-bed',
  name: 'The Bedside',
  shape: shapeOf('deep-bed'),
  look: {
    ...LOOK,
    rules: 0x4c5c94,
    breaks: 0xffc47c,
    wears: 'his face, lit from below',
    light: { color: 0xdcd8f4, strength: 1.2 },
    soft: { above: 0x8088c4, below: 0x8c6464, strength: 1.35 },
    lamps: 0xffc88c,
    dark: 0x0a0a20,
    underfoot: 'sand',
    motes: [{ colors: [0xfff4d4, 0xffc47c, 0x8c6464], rise: 0.25, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'sleeperBreathes', every: [7, 8] }],
  },
  pools: [
    water('deep-bed', 'his', 'his-water', { rim: 0xffd09c, deep: 0x543c6c, light: 0xb88c98 }),
  ],
  walkways: [flight(-14, -10), flight(14, -10)],
  walls: [...beside(-14, -10), ...beside(14, -10)],
  things: [
    // He lies on his side of it, with his chin on the edge of the pillow.
    ['deep-face', 0, HIGH, -20.4, 0, 0],
    ['deep-face', -10.4, HIGH, -20.8, 0, 1],
    ['deep-face', 10.4, HIGH, -20.8, 0, 2],
    ['deep-hair', 0, HIGH + 8.6, -22, 0],
    ['deep-beard', 0, HIGH, -14.6, 0],
    ['deep-hand', 20.4, LOW, 4.4, 0],
    ['deep-rod-of-his', 20.4, LOW, 4.4, 0],
    ['deep-other-hand', -24, LOW, 4, 0],
    ['deep-little-line', -13.6, LOW, 16.8, 0],
    ['deep-blanket', -29, LOW, 16, 0, 0],
    ['deep-blanket', 27, LOW, 18.4, 0, 1],
    ['deep-lantern', -20.4, HIGH, -12, 0],
    ['deep-lantern', 20.4, HIGH, -12, 0],
    ['deep-lantern', -4.6, LOW, 21.6, 0],
    ['deep-sponge', -33, HIGH, -14, 0, 0],
    LAST_NIGHTCAP,
    ['deep-sponge', 33, HIGH, -14, 30, 1],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-bed', 'the Bedside'),
};

/** Where Old Nip sits, and the tray whose eight places stand empty. */
export const NIP = { x: 5.4, z: 0.6 } as const;
export const TRAY = { x: 0, z: -7.4 } as const;

const BOX: InsideRoom = {
  id: 'deep-box',
  name: 'The Tackle Box',
  shape: shapeOf('deep-box'),
  look: {
    ...LOOK,
    rules: 0xa8643c,
    breaks: 0x58c8b0,
    wears: 'everything in it that would like to be bitten',
    light: { color: 0xffecd0, strength: 1.3 },
    soft: { above: 0xf0c890, below: 0x7c4c38, strength: 1.3 },
    lamps: 0xffc870,
    dark: 0x140a08,
    underfoot: 'boards',
    motes: [{ colors: [0xfff4d4, 0xf0c890, 0xa8643c], rise: 0.06, every: 1.5, shape: 'dot' }],
    sounds: [
      { effect: 'sleeperBreathes', every: [16, 24] },
      { effect: 'clawsTick', every: [6, 14] },
    ],
  },
  things: [
    ['deep-tray', TRAY.x, LOW, TRAY.z, 0],
    ['deep-hook', -14, LOW, -8, 20, 0],
    ['deep-hook', -10.4, LOW, -9.2, -10, 1],
    ['deep-float', 13.6, LOW, -8, 0, 0],
    ['deep-float', 14.4, LOW, 4.4, 40, 1],
    ['deep-lure', -14, LOW, 2.4, 60, 0],
    ['deep-lure', 10, LOW, 8.4, -30, 1],
    ['deep-spool', -13, LOW, 8, 0],
    ['deep-lantern', -7.4, LOW, 9.6, 0],
    ['deep-lantern', 9.6, LOW, -4.4, 0],
    ['bit-stool', 8, LOW, 1.6, 0],
    ['bit-mugs', 3.4, LOW, -2.6, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-box', 'the Tackle Box'),
};

const FOLD: InsideRoom = {
  id: 'deep-fold',
  name: 'A Fold in His Coat',
  shape: shapeOf('deep-fold'),
  look: {
    ...LOOK,
    rules: 0x6c4a78,
    breaks: 0xf0c060,
    wears: 'a button',
    light: { color: 0xf4e0f0, strength: 1.2 },
    soft: { above: 0xb48cc0, below: 0x5c3c5c, strength: 1.35 },
    dark: 0x120a18,
    underfoot: 'grass',
    motes: [{ colors: [0xf4e0f0, 0xb48cc0, 0x6c4a78], rise: 0.04, every: 1.5, shape: 'dot' }],
    sounds: [{ effect: 'sleeperBreathes', every: [7, 8] }],
  },
  things: [
    ['deep-button', 1.4, LOW, -2.4, 0],
    ['deep-lantern', -4.6, LOW, -2.6, 0],
    ['bit-cushions', 5.4, LOW, 0.4, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('deep-fold', 'the Lamp Ledge'),
};

const side = (
  room: string,
  x: number,
  z: number,
  facing: number,
  label: string,
  away = 1.7,
): DoorSide => ({
  room,
  x,
  z,
  reach: 0.95,
  label,
  stand: {
    x: x + Math.round(Math.sin((facing * Math.PI) / 180) * away * 100) / 100,
    z: z + Math.round(Math.cos((facing * Math.PI) / 180) * away * 100) / 100,
    facing,
  },
});

/** Where each room lies, round the middle of the ledges: near walls and all, none is seen from another. */
export const LEDGES: Readonly<Record<string, { x: number; z: number }>> = {
  'deep-ledge': below(-100, -100),
  'deep-table': below(100, -100),
  'deep-ink': below(100, 100),
  'deep-bed': below(-100, 100),
  'deep-box': below(0, 0),
  'deep-fold': below(0, -196),
};

const DOORS: readonly InsideDoor[] = [
  ...GODSDEEP_LATER_DOORS,
  {
    // For everybody, suit or none: whoever has none sees what there is for as long as a breath lasts.
    id: 'deep-cage-way',
    kind: 'lift',
    a: {
      ...onSoundings(CAGE.x, CAGE.z),
      reach: 2.8,
      label: 'Go down in the cage',
      stand: { ...onSoundings(CAGE.x + 2.6, CAGE.z + 0.4), facing: 90 },
    },
    b: {
      room: 'deep-ledge',
      ...LANDS,
      reach: 3,
      label: 'Go up in the cage',
      stand: { x: LANDS.x + 2.2, z: LANDS.z + 1.2, facing: 90 },
    },
  },
  {
    id: 'deep-table-way',
    kind: 'door',
    a: side('deep-ledge', 41.4, 1, -90, 'Down to the Long Table'),
    b: side('deep-table', -43.4, 4, 90, 'Up to the Lamp Ledge'),
  },
  {
    id: 'deep-ink-way',
    kind: 'door',
    a: side('deep-table', 43.4, 4, -90, 'Down into the Ink'),
    b: side('deep-ink', -37.4, 2, 90, 'Up to the Long Table'),
  },
  {
    id: 'deep-box-lid',
    kind: 'door',
    a: side('deep-table', -24, -21.4, 0, 'Into the Tackle Box'),
    b: side('deep-box', 0, 11.4, 180, 'To the Long Table'),
  },
  {
    // The last ledge asks for one thing that no shop has.
    id: 'deep-bed-curtain',
    kind: 'door',
    a: side('deep-ink', 8, -19.4, 0, 'To the Bedside'),
    b: side('deep-bed', 0, 25.4, 180, 'Back into the Ink'),
    opens: { fought: 'weatherback' },
    shut: 'It is a curtain, and it breathes. First stand through one fight with the Weatherback, won or lost.',
  },
  {
    // Between two folds of the cliff. It is not a cliff.
    id: 'deep-fold-way',
    kind: 'crawl',
    a: {
      room: 'deep-ledge',
      x: 26,
      z: -21.2,
      reach: 2.2,
      label: 'Push into the fold',
      stand: { x: 26, z: -19.2, facing: 0 },
    },
    b: {
      room: 'deep-fold',
      x: 0,
      z: 4.4,
      reach: 1.3,
      label: 'Crawl out',
      stand: { x: 0, z: 2.6, facing: 180 },
    },
  },
];

export const GODSDEEP_INSIDES: readonly Inside[] = [
  {
    id: 'the-ledges',
    name: 'The Godsdeep',
    of: 'godsdeep',
    pack: 'godsdeep',
    rooms: [LEDGE, TABLE, INK, BED, BOX, FOLD, ...laterRooms({ shapeOf, look: LOOK, water })],
    doors: DOORS,
  },
];
