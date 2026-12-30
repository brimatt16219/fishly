import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../highlorn.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Highlorn in the sea. */
export const HIGHLORN_AT = { x: 477, z: -114 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Highlorn in the sea, from the island's own middle. */
export const onHighlorn = (x: number, z: number): { x: number; z: number } => ({
  x: round(HIGHLORN_AT.x + x),
  z: round(HIGHLORN_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the three old places and of its own parts, from the island's. */
export const SPOTS = {
  upbeat: spot('upbeat'),
  kitehook: spot('kitehook'),
  arches: spot('arches'),
  square: spot('square'),
  shrine: spot('shrine'),
  needle: spot('needle'),
} as const;
export type OldSpot = 'upbeat' | 'kitehook' | 'arches';
const inSea = (id: OldSpot) => onHighlorn(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  upbeat: inSea('upbeat'),
  kitehook: inSea('kitehook'),
  arches: inSea('arches'),
} as const;

/** Its heights over the sea, from the shore up; the cloud lies between the village and the Cloudbrink. */
export const LEVEL = shape.levels;
/** How high each old place lies: the Upbeat is in the tarn at the top, whose water is its sea. */
export const UP: Readonly<Record<OldSpot, number>> = {
  upbeat: LEVEL.tarn,
  kitehook: 0,
  arches: 0,
};

export const JETTY = { x: 7.5, z: 51.3, turn: 0 } as const;
/** The middle of the landing's last piece, where a boat is called. */
export const LANDING = offJetty(JETTY, 0, 6);

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (at: OldSpot, rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, ...rest]): Row => [
      model,
      round(x + SPOTS[at].x),
      round(y + UP[at]),
      round(z + SPOTS[at].z),
      ...rest,
    ],
  );
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);
