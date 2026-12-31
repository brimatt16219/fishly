import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import { offJetty } from '../simmerdown/at.ts';
import shape from '../thunderhearth.json' with { type: 'json' };

/** The middle of Thunderhearth in the sea, between the lake of lava and the mountain. */
export const THUNDERHEARTH_AT = { x: 740, z: -400 } as const;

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
/** Where one gets on a raft, by the lower bridge, and where one gets off by the landing. */
export const RAFT_DOOR = { x: 30.6, z: 79.4 } as const;
export const SHOP = { x: -17, z: 70.4, turn: 20 } as const;
