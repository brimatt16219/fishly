import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../nodaway.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Nodaway in the sea, as far out as a big island can lie. */
export const NODAWAY_AT = { x: 900, z: -700 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Nodaway in the sea, from the island's own middle. */
export const onNodaway = (x: number, z: number): { x: number; z: number } => ({
  x: round(NODAWAY_AT.x + x),
  z: round(NODAWAY_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the old places, from the island's. The asteroid has the id of the Toe, whose place it took. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  hush: spot('hush'),
  'moon-basin': spot('moon-basin'),
  'toll-rock': spot('toll-rock'),
  'the-toe': spot('the-toe'),
};
const inSea = (id: OldSpot) => onNodaway(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  hush: inSea('hush'),
  moon: inSea('moon-basin'),
  toll: inSea('toll-rock'),
  toe: inSea('the-toe'),
} as const;

/** Its heights over the sea. The lawn lies as high as the old places always did. */
export const LEVEL = shape.levels;

/** The landing, and those of the old places that have a new one. Hush kept its own. */
export const JETTY = { x: 0, z: 95, turn: 0 } as const;
export const JETTIES = {
  'moon-basin': { x: 62, z: 84.6, turn: 0 },
  'toll-rock': { x: 59, z: -90.6, turn: 180 },
  'the-toe': { x: -103, z: -6, turn: -90 },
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

/** The five rocks that drift over the Bay of Stars, in the order in which one comes to them. */
export const DRIFTING = shape.drifting as readonly {
  x: number;
  z: number;
  y: number;
  r: number;
  line: readonly (readonly number[])[];
}[];
/** The pond that never came down. */
export const HUNG = { x: shape.hung.x, z: shape.hung.z, r: shape.hung.r, y: LEVEL.hung } as const;
/** The square of Forty Winks, and how far its stones go. */
export const SQUARE = { x: 0, z: 60, far: 8 } as const;
export const SHOP = { x: -9.4, z: 51.4, turn: 30 } as const;
/** The houses of Forty Winks, which would float off if nobody had tied them down: x, z, turn, which of the three. */
export const HOUSES = [
  [11.6, 50.4, -40, 0],
  [-17.6, 66.4, 105, 1],
  [16.4, 70, -110, 2],
  [-13.6, 76.6, 140, 0],
  [25.6, 52.4, -30, 1],
  [-27, 50.6, 50, 2],
  [-27.6, 76, 120, 1],
  [27, 78, -130, 0],
] as const;

/**
 * The doors that stand alone: where each stands, the height of its ground, and which way one comes
 * out of it. They lead one to the next, in another order each day (`../../nodaway.ts`).
 */
export const DOORS = [
  { id: 'winks', name: 'by Forty Winks', x: 20, z: 38, y: LEVEL.lawn, turn: 0 },
  { id: 'moon', name: 'by the Moon Basin', x: 80, z: 42, y: LEVEL.lawn, turn: -50 },
  { id: 'nod', name: 'on the Nod', x: 25.6, z: -83.6, y: LEVEL.nod, turn: 20 },
  { id: 'rim', name: 'on the Far Rim', x: 94, z: -11, y: LEVEL.rim, turn: -70 },
  { id: 'count', name: 'at the Long Count', x: -91, z: -22, y: LEVEL.lawn, turn: 60 },
  { id: 'hush', name: 'above Hush', x: -58, z: 47, y: LEVEL.lawn, turn: 30 },
] as const;
/** A cupboard that stands on the Nod by itself, and opens from the inside. */
export const AIRING = { x: 18.6, z: -76.6, turn: 0 } as const;
/** The wall that sheep go over, and which way they go. */
export const COUNT = { x: -87, z: -2, turn: 90 } as const;
/** The bed on the Nod, made, with nobody in it. */
export const BED = { x: -2, z: -84, turn: 20 } as const;
/** The door into the rock, and where one stands before it on the causeway. */
export const ROCK_DOOR = { x: -20.4, z: -38, turn: 90 } as const;
/** What the page moves there by itself: the huge moons over its shores, x, height, z, and which of the four. */
export const MOONS = [
  [-62, 16, 102, 0],
  [107, 15, 60, 1],
  [89, 15, -88, 2],
  [-107, 12, -56, 3],
  // Low behind the Nod, from where the camera first looks.
  [-34, 9, -109, 0],
] as const;
