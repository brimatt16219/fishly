import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../glowering.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Glowering in the sea. The great crystal stands a little south of it. */
export const GLOWERING_AT = { x: -618, z: -72 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Glowering in the sea, from the island's own middle. */
export const onGlowering = (x: number, z: number): { x: number; z: number } => ({
  x: round(GLOWERING_AT.x + x),
  z: round(GLOWERING_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the two old places, from the island's. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  candlemouth: spot('candlemouth'),
  overlock: spot('overlock'),
};
const inSea = (id: OldSpot) => onGlowering(SPOTS[id].x, SPOTS[id].z);

/** Its heights over the sea: strand, ledge, and the four steps of the cliffs. */
export const LEVEL = shape.levels;

/** The landing, inside the sea cave: it goes out from the south shore of it, towards the crystal. */
export const JETTY = { x: 12, z: 48, turn: 180 } as const;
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

/** The old places in the sea, for what is written round them. */
export const OLD_AT = { candlemouth: inSea('candlemouth'), overlock: inSea('overlock') } as const;

/** The Pilot Light, the great crystal in the sea cave. */
export const PILOT = { x: shape.pilot[0] ?? 0, z: shape.pilot[1] ?? 0, high: 46 } as const;
