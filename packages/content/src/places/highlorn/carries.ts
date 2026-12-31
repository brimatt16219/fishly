import type { GlidePoint } from '../../gliders.ts';
import { HIGHLORN_AT, LEVEL } from './at.ts';

/**
 * What carries one about Highlorn: columns of wind from each ledge to the next, and ropes to slide
 * down. Both are ways written from end to end, as those of a glider are (`src/gliders.ts`), and
 * both ends of each can be walked to. Written round the middle of the island.
 */
const { lee: SHORE, village: VILLAGE, brink: LEDGE, crown: TOP, needle: LAST } = LEVEL;

export interface Ends {
  from: GlidePoint;
  to: GlidePoint;
}
export const WINDS = {
  lee: { from: [11, SHORE, 34], to: [8.6, VILLAGE, 21.4] },
  village: { from: [-49.8, VILLAGE, 11.6], to: [-59.6, LEDGE, 11] },
  brink: { from: [-59, LEDGE, -32], to: [-49.6, TOP, -33] },
} as const satisfies Record<string, Ends>;
export const ROPES = {
  needle: { from: [62.4, LAST, -49.6], to: [41.2, 4.4, 37.2] },
  crown: { from: [4.6, TOP, -15.6], to: [7.4, VILLAGE, 23.6] },
  brink: { from: [-56.6, LEDGE, 20.2], to: [-35.4, VILLAGE, 27] },
} as const satisfies Record<string, Ends>;

const inSea = ([x, y, z]: GlidePoint): GlidePoint => [
  Math.round((HIGHLORN_AT.x + x) * 100) / 100,
  Math.round(y * 100) / 100,
  Math.round((HIGHLORN_AT.z + z) * 100) / 100,
];
const mix = (a: GlidePoint, b: GlidePoint, share: number, y: number): GlidePoint => [
  a[0] + (b[0] - a[0]) * share,
  y,
  a[2] + (b[2] - a[2]) * share,
];
const turnTo = ({ from, to }: Ends): number =>
  Math.round((Math.atan2(to[0] - from[0], to[2] - from[2]) * 180) / Math.PI);

/** Up in a slow turn inside the column, over the edge, and down on the ledge above. */
export const byWind = (ends: Ends) => {
  const { from, to } = ends;
  const rise = to[1] - from[1];
  const round = [0.16, 0.36, 0.58, 0.82, 1.06].map((share, i): GlidePoint => {
    const angle = i * 1.5;
    const out = 0.35 + i * 0.12;
    return [
      from[0] + Math.sin(angle) * out,
      from[1] + (rise + 2.4) * share,
      from[2] + Math.cos(angle) * out,
    ];
  });
  return {
    from: inSea(from),
    through: [...round, mix(from, to, 0.55, to[1] + 2.8)].map(inSea),
    to: inSea(to),
    turn: turnTo(ends),
  };
};

/** How far a rope hangs through in its middle, as a share of its length. */
const SAG = 0.035;
/** Down a rope: off the edge with drawn-up feet, and set down on the straw. */
export const byRope = (ends: Ends) => {
  const { from, to } = ends;
  const long = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const lifted = 0.9;
  const through = [0.06, 0.2, 0.35, 0.5, 0.65, 0.8, 0.93].map((share) => {
    const straight = from[1] + (to[1] - from[1]) * share;
    const y = straight + lifted - 4 * share * (1 - share) * SAG * long;
    return inSea(mix(from, to, share, y));
  });
  return { from: inSea(from), through, to: inSea(to), turn: turnTo(ends) };
};
