import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../burnishaw.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';
import type { GroundData } from '../types.ts';

/** The middle of Burnishaw in the sea. */
export const BURNISHAW_AT = { x: 340, z: 580 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Burnishaw in the sea, from the harbour's own middle. */
export const onBurnishaw = (x: number, z: number): { x: number; z: number } => ({
  x: round(BURNISHAW_AT.x + x),
  z: round(BURNISHAW_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the three old places and of what is tall, from the harbour's. */
export const SPOTS = {
  half: spot('half'),
  line: spot('line'),
  pint: spot('pint'),
  crane: spot('crane'),
  clock: spot('clock'),
  fountain: spot('fountain'),
  engine: spot('engine'),
} as const;
export type OldSpot = 'half' | 'line' | 'pint';
const inSea = (id: OldSpot) => onBurnishaw(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = { half: inSea('half'), line: inSea('line'), pint: inSea('pint') } as const;

/** Its heights over the sea: the quays, and the terrace that the railway is level with. */
export const LEVEL = shape.levels;

/** Its two jetties: the landing, and the one in the Basin under the crane. */
export const JETTIES = {
  landing: { x: -30, z: 67.4, turn: 0 },
  basin: { x: 20, z: -18.6, turn: 0 },
} as const;
/** The middle of the landing's last piece, where a boat is called. */
export const LANDING = offJetty(JETTIES.landing, 0, 6);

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
const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);
/** All the ground of an old place, round the middle of the harbour: its land, walls and waters. */
export const groundOf = (at: OldSpot, { land, walls = [], waters }: GroundData) => ({
  land: Object.fromEntries(
    Object.entries(land).map(([name, corners]) => [`${at}-${name}`, moved(at, corners)]),
  ),
  walls: walls.map((wall) => moved(at, wall)),
  waters: waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
});
