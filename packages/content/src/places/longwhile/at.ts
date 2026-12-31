import type { Row } from '../../maps/rows.ts';
import type { Corner, Season } from '../../types.ts';
import shape from '../longwhile.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Longwhile in the sea: the lid of the Odd Day, under the tower. */
export const LONGWHILE_AT = { x: -545, z: -457 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Longwhile in the sea, from the island's own middle. */
export const onLongwhile = (x: number, z: number): { x: number; z: number } => ({
  x: round(LONGWHILE_AT.x + x),
  z: round(LONGWHILE_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  quarterholm: spot('quarterholm'),
  stopclock: spot('stopclock'),
  'upturned-glass': spot('upturned-glass'),
  weighhouse: spot('weighhouse'),
};
const inSea = (id: OldSpot) => onLongwhile(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  quarterholm: inSea('quarterholm'),
  stopclock: inSea('stopclock'),
  'upturned-glass': inSea('upturned-glass'),
  weighhouse: inSea('weighhouse'),
} as const;

/** Its heights over the sea: beach, gardens, ice, the court of the tower, and what is high in each quarter. */
export const LEVEL = shape.levels;

/** Which season lies in which quarter while nobody has pulled the lever, by the sides of x and z. */
export const quarterOf = (x: number, z: number): Season =>
  z >= 0 ? (x >= 0 ? 'summer' : 'autumn') : x >= 0 ? 'spring' : 'winter';

/** What stands on the south road of Quarterholm came straight down it, and not out into its garden. */
const isByRoad = (x: number, z: number): boolean => z > 8 && Math.abs(x) < 8;
/** The snowman and the gap in the snowbank have gone to the foot of the Fell. */
const isByBank = (x: number, z: number): boolean => z < -11.9 && x < 0 && x > -12;
const BANK = { x: -33.1, z: -44.4 } as const;
/** How far each pond lay from the middle along x and z, and how much wider its garden is. */
const POND = 9.4;
const WIDER = 1.45;
/**
 * A spot of Quarterholm on Longwhile. The middle is the middle still. Its four gardens have moved
 * out, each round its own pond, so that a tower had room between them.
 */
export function spread(x: number, z: number): { x: number; z: number } {
  if (Math.max(Math.abs(x), Math.abs(z)) < 5 || Math.abs(x) < 1.8) return { x, z };
  const [dx = 0, dz = 0] = shape.spread[quarterOf(x, z)];
  if (isByRoad(x, z)) return { x: round(x + Math.sign(x) * 1.6), z: round(z + dz) };
  if (isByBank(x, z)) return { x: round(x + BANK.x), z: round(z + BANK.z) };
  const out = (at: number, by: number) => {
    const pond = Math.sign(at) * POND;
    return round(pond + (at - pond) * WIDER + by);
  };
  return { x: out(x, dx), z: out(z, dz) };
}

/** Whether a spot lies on the raised court that the tower stands on. */
export const isOnCourt = (x: number, z: number): boolean => Math.hypot(x, z) < shape.court;

export const JETTY = { x: 0, z: 88, turn: 0 } as const;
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

/** The two doors in the legs of the tower: into the Works, and the one that is there at noon. */
export const WORKS_DOOR = { x: -8.5, z: 11.7 } as const;
export const NOON_DOOR = { x: 11.7, z: -8.5 } as const;
/** The great lever, by the leg of summer. */
export const LEVER = { x: 15.4, z: 8.6 } as const;
/** Which way it stands, in degrees. */
export const LEVER_TURN = 30;
export const CUCKOO_HOUSE = { x: 40.6, z: -78.4 } as const;
