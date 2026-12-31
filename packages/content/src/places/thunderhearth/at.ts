import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { offJetty } from '../simmerdown/at.ts';
import shape from '../thunderhearth.json' with { type: 'json' };

/** The middle of Thunderhearth in the sea, between the lake of lava and the mountain. */
export const THUNDERHEARTH_AT = { x: 753, z: -352 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Thunderhearth in the sea, from the island's own middle. */
export const onThunderhearth = (x: number, z: number): { x: number; z: number } => ({
  x: round(THUNDERHEARTH_AT.x + x),
  z: round(THUNDERHEARTH_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  'slagwater-cut': spot('slagwater-cut'),
  glasswrack: spot('glasswrack'),
  'cinderbloom-beds': spot('cinderbloom-beds'),
  copperwood: spot('copperwood'),
};
const inSea = (id: OldSpot) => onThunderhearth(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  cut: inSea('slagwater-cut'),
  glasswrack: inSea('glasswrack'),
  cinderbloom: inSea('cinderbloom-beds'),
  copperwood: inSea('copperwood'),
} as const;

/** Its heights over the sea: beach, ash, the four shelves of the mountain, and what is high in each district. */
export const LEVEL = shape.levels;

/** The landing, and the three of the old places that have a new one. Slagwater Cut kept its own. */
export const JETTY = { x: 0, z: 93, turn: 0 } as const;
export const JETTIES = {
  glasswrack: { x: 101.4, z: 4, turn: 90 },
  'cinderbloom-beds': { x: -101.6, z: 20, turn: -90 },
  copperwood: { x: 87, z: -62, turn: 90 },
} as const;
/** The middle of the landing's last piece, where a boat is called. */
export const LANDING = offJetty(JETTY, 0, 6);

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (at: OldSpot, rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, ...rest]): Row => [
      model,
      round(x + SPOTS[at].x),
      y,
      round(z + SPOTS[at].z),
      ...rest,
    ],
  );
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);

const pair = ([x = 0, z = 0]: readonly number[]) => ({ x, z });
/** The mast of the great rod, and the great splash of glass with the door in its foot, towards +z. */
export const MAST = pair(shape.mast);
export const SPLASH = pair(shape.splash);
export const PEAK = pair(shape.peak);
/** The rafts: where one gets on, on the far bank by the upper bridge, and where one gets off by the landing. */
export const RAFTS = {
  board: { x: 34.4, z: 35.4 },
  arrives: [
    { x: 1, z: 84.4 },
    { x: -1, z: 84.4 },
    { x: 2.6, z: 83.4 },
    { x: -2.6, z: 83.4 },
  ],
  fire: [[30.6, 35.4], ...shape.rafts.slice(1)] as readonly (readonly number[])[],
  surf: [
    [23, 93],
    [21, 98],
    [15.6, 101.6],
    [9, 102],
    [4.4, 100],
  ],
} as const;
/** The seven great trees that ring, the lowest first, along the way through the Glasswood. */
export const RINGING: readonly { x: number; z: number }[] = [
  { x: 69.6, z: 7 },
  { x: 61.6, z: 4.4 },
  { x: 54, z: -3.4 },
  { x: 47.4, z: -11.4 },
  { x: 56.4, z: -20.4 },
  { x: 47.8, z: -30 },
  { x: 58.6, z: -32 },
];
export const SHOP = { x: -13.6, z: 53.4, turn: -10 } as const;
/** The middle of Emberwick: the hearth, and how far the stones of its square go. */
export const HEARTH = { x: -17, z: 62, far: 6.6 } as const;
/** Masts on the mountain where a stroke may land beside its top: x, z, how high the ground lies, which of the two. */
export const PINS = [
  { x: -55, z: -15, y: LEVEL.brow, kind: 0, high: 11 },
  { x: -25, z: -5, y: LEVEL.brow, kind: 1, high: 8.5 },
  { x: 8, z: -20, y: LEVEL.bench, kind: 0, high: 11 },
  { x: -70, z: -42, y: LEVEL.ridge, kind: 1, high: 8.5 },
  { x: 8, z: 66, y: LEVEL.bench, kind: 1, high: 8.5 },
] as const;
/** Small mouths in the ground that breathe steam: x, z and which of the three. */
export const VENTS = [
  [-16.4, 24, 1],
  [17.4, -14.6, 0],
  [29.6, -8, 1],
  [-23, 41.4, 2],
  [-6.2, 47, 0],
  [72.6, 30, 1],
  [-85.6, -13, 0],
  [-58, -80, 1],
  [21, -45.4, 2],
  [-44.6, 52.4, 0],
  [34, -4.6, 2],
] as const;
/** The houses of Emberwick: x, z, which way the door looks, and which of the four. Round the square first, and a second row behind. */
export const HOUSES = [
  [-25.4, 68.6, 128, 0],
  [-16.2, 73.4, 185, 2],
  [-6.4, 66.6, 247, 3],
  [-25.4, 54.6, 48, 1],
  [-35, 69.4, 110, 3],
  [-39.6, 56, 60, 2],
  [-3, 51.6, -40, 1],
  [9.4, 82, -60, 3],
] as const;
/** What the page moves or lights there by itself: from the middle of the island, with the heights. */
export const FLINT_SPOTS = {
  ash: LEVEL.ash,
  pins: PINS,
  /** What else a stroke comes down on: the needle in the sea, the ship on the beach and the great splash. */
  struck: [
    { x: 43.7, z: 103, y: 17 },
    { x: -63, z: 69.6, y: 9 },
    { x: SPLASH.x, z: SPLASH.z, y: LEVEL.dune + 9 },
  ],
  vents: VENTS,
  houses: HOUSES,
  hearth: HEARTH,
  mast: { ...MAST, y: LEVEL.rod },
  splash: { ...SPLASH, y: LEVEL.dune, size: 0.84 },
  organ: { x: 0, z: -92.4, y: LEVEL.pipes },
} as const;
