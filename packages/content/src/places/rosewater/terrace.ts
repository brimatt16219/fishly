import type { Opening } from '../../maps/edges.ts';
import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';

/**
 * The edge of a high terrace of Rosewater, as Ebb Street and The Lowering have it: a white
 * balustrade round its brink, blind arches with roses in the wall that one sees, and the two
 * rails of its broad stair. All of it is pieces that are drawn many times
 * (`tools/models/rose_terrace.py`), so that the land itself stays light.
 */

/** How long a piece of the balustrade is, how far apart the arches stand, and how high over the sea. */
const PIECE = 2.46;
const SHORT = 1.5;
const ARCHES = 3.2;
const ARCH_FOOT = 0.62;
/** Under the brink begins the white edge. */
const EDGE = 0.16;
/** Half the way left open at the head of the stair. */
const HEAD = 1.75;
/** From where to where the landing hides the wall behind it. */
const LANDING = [-9, 11] as const;

interface Side {
  from: Corner;
  to: Corner;
  long: number;
  /** The way out. */
  out: Corner;
  turn: number;
}

function sidesOf(rim: readonly Corner[]): Side[] {
  const middleX = rim.reduce((sum, [x]) => sum + x, 0) / rim.length;
  const middleZ = rim.reduce((sum, [, z]) => sum + z, 0) / rim.length;
  return rim.map((from, i) => {
    const to = rim[(i + 1) % rim.length] ?? from;
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [nx, nz] = [(from[1] - to[1]) / long, (to[0] - from[0]) / long];
    const isOut = nx * (from[0] - middleX) + nz * (from[1] - middleZ) > 0;
    const out: Corner = isOut ? [nx, nz] : [-nx, -nz];
    return { from, to, long, out, turn: (Math.atan2(out[0], out[1]) * 180) / Math.PI };
  });
}

const between = (a: Corner, b: Corner, t: number): Corner => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export function terraceRows(rim: readonly Corner[], top: number, stair: Opening, foot: number) {
  const rows: Row[] = [];
  const y = top - EDGE;
  const run = (a: Corner, b: Corner, turn: number): void => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.max(1, Math.ceil((long - 0.1) / PIECE));
    // Round a corner two whole pieces would reach too far: two short ones do.
    const variant = count === 2 && long < SHORT * 2 ? 2 : 0;
    for (let i = 0; i < count; i++) {
      const [x, z] = between(a, b, (i + 0.5) / count);
      rows.push(['rose-parapet', x, y, z, turn, variant]);
    }
  };
  const front = Math.max(...rim.map(([, z]) => z));
  let seen = 0;
  for (const { from, to, long, out, turn } of sidesOf(rim)) {
    const isFront = from[1] === front && to[1] === front;
    if (isFront) {
      // Open at the head of the stair, with a post at each side of it.
      const [west, east] = from[0] < to[0] ? [from, to] : [to, from];
      const gap = [stair.x - HEAD, stair.x + HEAD].map((x): Corner => [x, front]);
      const [left = west, right = east] = gap;
      run(west, left, turn);
      run(right, east, turn);
      for (const [x, z] of [left, right]) rows.push(['rose-parapet', x, y, z, turn, 1]);
    } else run(from, to, turn);

    if (out[0] < -0.3 || out[1] < -0.3) continue;
    const count = Math.max(1, Math.round(long / ARCHES));
    for (let i = 0; i < count; i++) {
      const [x, z] = between(from, to, (i + 0.5) / count);
      seen++;
      if (isFront && x > LANDING[0] && x < LANDING[1]) continue;
      const variant = (seen % 2) + (seen % 3 === 1 ? 2 : 0);
      rows.push(['rose-niche', x + out[0] * 0.3, ARCH_FOOT, z + out[1] * 0.3, turn, variant]);
    }
  }
  rows.push(['rose-stair-rail', stair.x, foot, stair.z + stair.depth / 2]);
  return rows;
}
