import { DECK } from '../../maps/rows.ts';
import { jettyBell, jettyLamp } from '../simmerdown/at.ts';
import { JETTIES, LEVEL, SPOTS } from './at.ts';
import { type Row, SHAPE } from './shape.ts';

/**
 * What is the wood's own: the Perch on its hill, the houses of Nightcap Row, where everybody has
 * been ready for bed for four hundred years, the bank where one yawns, and the Dark End, which
 * is as far as the night has come.
 */
const { lawn: Y, shelf: S, bank: B, top: T } = LEVEL;
const { perch, dark, chair } = SPOTS;

/** Where the door of the Perch is, before its foot, and who sells night things in the Row. */
export const PERCH_DOOR = { x: perch.x + 6.1, z: perch.z + 6.1 } as const;
const [shopX = 0, shopZ = 0, shopTurn = 0] = SHAPE.shop;
export const SHOP = { x: shopX, z: shopZ, turn: shopTurn } as const;
const [bedX = 0, bedZ = 0, bedTurn = 0] = SHAPE.bed;
export const BED = { x: bedX, z: bedZ, turn: bedTurn } as const;
/** Two posts and a pole deep among the trees, far from any way, with rings for a pair of curtains (`ONE_OF_TWO`). */
export const CURTAIN_POLE = { x: 24, z: 35 } as const;
/** The owls who are awake, the smallest first. */
export const OWLS = (SHAPE.owls as unknown as [number, number, keyof typeof LEVEL, number][]).map(
  ([x, z, level, turn]) => ({ x, z, y: LEVEL[level], turn }),
);
const levelOf = (x: number, z: number): number => (x > 20 && z < -2 ? B : x < -55 ? S : Y);

export const WOOD_LAMPS: readonly Row[] = [
  jettyLamp(JETTIES.landing),
  jettyLamp(JETTIES.toads),
  jettyLamp(JETTIES.moths),
  jettyLamp(JETTIES.wood),
  ['lantern-post', -52.8, DECK, 73.6],
  // The dock of the orchard keeps the bell and the post that it had.
  ['perch-sun', perch.x, T, perch.z, 45],
  ...SHAPE.houses.map(
    ([x = 0, z = 0, turn = 0, variant = 0]): Row => [
      'owl-house',
      x,
      levelOf(x, z),
      z,
      turn,
      variant,
    ],
  ),
  ['owl-shop', SHOP.x, Y, SHOP.z, SHOP.turn],
];

export const WOOD_THINGS: readonly Row[] = [
  jettyBell(JETTIES.landing),
  jettyBell(JETTIES.toads),
  jettyBell(JETTIES.moths),
  jettyBell(JETTIES.wood),
  // The Perch.
  ['perch-trunk', perch.x, T, perch.z, 45],
  ['perch-crown', perch.x, T, perch.z, 45],
  ['owl-bench', -28.6, T, -52.6, -40, 0],
  ['owl-bench', chair.x - 4.4, T, chair.z + 4.4, 160, 0],
  ['owl-pole', CURTAIN_POLE.x, Y, CURTAIN_POLE.z, 0],
  // Nightcap Row: what is hung out, and never taken in, since it is not morning.
  ['owl-line', -23.6, Y, 46.4, 24, 0],
  ['owl-line', 6.6, Y, 38.6, 80, 1],
  ['owl-bench', -11.4, Y, 51.8, 40, 1],
  ['owl-cocoa', -14.6, Y, 55, 0, 0],
  ['bit-stool', -16, Y, 55.6, 0],
  ['bit-stool', -13.6, Y, 53.7, 40],
  ['owl-slippers', -16.4, Y, 43.4, 20, 0],
  ['owl-slippers', 11, Y, 65.2, 0, 0],
  ['owl-slippers', -25.2, Y, 41.8, 30, 0],
  ['signpost', 5.4, Y, 73.4, 30],
  ['bit-bucket', -10.2, Y, 74.6, 0, 0],
  // Along the Dimwater.
  ['owl-bench', 3.4, Y, 24.6, 90, 0],
  ['owl-bench', 25.4, Y, 55.6, -40, 1],
  ['owl-root', -23.4, Y, -2.4, -60, 0],
  ['owl-root', 8.4, Y, -30.4, 14, 1],
  ['owl-root', 47.6, Y, 24.6, 10, 0],
  ['owl-root', 76.6, Y, -21.6, 40, 1],
  // The Yawning Bank.
  ['owl-bed', BED.x, B, BED.z, BED.turn],
  ['owl-post', 34.6, B, -19.8, 0],
  ['owl-bench', 43.6, B, -9.6, -60, 1],
  ['owl-cocoa', 31.2, B, -28.2, 0, 0],
  ['owl-slippers', BED.x - 1.6, B, BED.z + 1, -20, 0],
  ...OWLS.map(
    ({ x, y, z, turn }, i): Row => ['wood-owl', x, y, z, turn, 0, [0.55, 0.75, 1, 1.25, 1.6][i]],
  ),
  // The Dark End: black trees that let nothing through, a bench for whoever waits, and a hat stand.
  ...SHAPE.darkTrees.map(
    ([x = 0, z = 0, variant = 0], i): Row => ['dark-tree', x, Y, z, i * 47, variant],
  ),
  ['owl-bench', dark.x - 3.8, Y, dark.z - 3, 50, 0],
  ['night-hats', dark.x + 3, Y, dark.z - 4.6, 0],
];

export const WOOD_BLOCKING: Readonly<Record<string, number>> = {
  'perch-trunk': 0.94,
  'owl-tree': 1,
  'dark-tree': 1,
  'owl-house': 0.92,
  'owl-shop': 0.94,
  'owl-stump': 0.8,
  'owl-lamp': 0.6,
  'owl-line': 0.8,
  'owl-cocoa': 0.9,
  'owl-bed': 0.95,
  'owl-post': 0.8,
  'owl-root': 1,
  'wood-owl': 0.8,
  'night-hats': 0.7,
};
