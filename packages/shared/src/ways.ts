import type { IslandMap } from '@fishly/content';
import { BODY, type WalkMap } from './walk.ts';

/**
 * How wide the ways of an island are, for `pnpm island` and the test over the finished islands:
 * between whatever stops a player, all along the best way there is. Nothing in the game uses it.
 */

interface Spot {
  x: number;
  z: number;
}
/** Side of the squares it is measured in, in metres: a width comes out right to about this much. */
const FINE = 0.25;
/** How much free level ground there is to be at both ends of a stair or a bridge, and before a door. */
export const LEVEL_GROUND = 2.5;

export interface Way {
  /** How wide the way is where it is narrowest, in metres. */
  wide: number;
  /** And where that is. */
  at: Spot;
}

export class Ways {
  private readonly walk: WalkMap;
  private readonly count: number;
  private readonly side: number;
  private readonly left: number;
  private readonly top: number;
  /** For each square that one gets to, how far it is to the nearest thing that stops a player. */
  private readonly clear: Float32Array;
  /** How narrow the best way there is at its narrowest, and the square before it on that way. */
  private readonly least: Float32Array;
  private readonly before: Int32Array;

  constructor(walk: WalkMap, around: Spot & { radius: number }, landing: Spot, side = FINE) {
    this.walk = walk;
    this.side = side;
    const reach = around.radius + 4;
    this.count = Math.ceil((2 * reach) / this.side);
    this.left = around.x - reach;
    this.top = around.z - reach;
    const all = this.count * this.count;
    this.clear = new Float32Array(all);
    this.least = new Float32Array(all).fill(-1);
    this.before = new Int32Array(all).fill(-1);
    const start = this.near(landing, 6, (k) => {
      const { x, z } = this.spotOf(k);
      return walk.fits(x, z) ? 1 : 0;
    });
    if (start === undefined) return;
    this.measure(this.flood(start));
    // One starts wherever there is most room beside the landing.
    const from = this.near(landing, 6, (k) => this.clear[k] ?? 0);
    if (from !== undefined) this.widest(from);
  }

  private spotOf(k: number): Spot {
    const i = k % this.count;
    return { x: this.left + i * this.side, z: this.top + ((k - i) / this.count) * this.side };
  }

  /** Of the squares within `reach` of a spot the one with the highest worth, and of those the nearest. */
  private near(
    { x, z }: Spot,
    reach: number,
    worth: (k: number) => number,
    least = 0,
  ): number | undefined {
    let best: number | undefined;
    let [most, far] = [0, 0];
    const n = Math.ceil(reach / this.side);
    const [ci, cj] = [
      Math.round((x - this.left) / this.side),
      Math.round((z - this.top) / this.side),
    ];
    for (let j = Math.max(1, cj - n); j <= Math.min(this.count - 2, cj + n); j++) {
      for (let i = Math.max(1, ci - n); i <= Math.min(this.count - 2, ci + n); i++) {
        const away = Math.hypot(i - ci, j - cj) * this.side;
        if (away > reach || away < least) continue;
        const k = j * this.count + i;
        const value = worth(k);
        if (value > most || (value === most && value > 0 && away < far)) {
          [best, most, far] = [k, value, away];
        }
      }
    }
    return best;
  }

  /** Whether one steps from a square to the one beside it. */
  private joins(a: number, b: number): boolean {
    const [from, to] = [this.spotOf(a), this.spotOf(b)];
    return !this.walk.crossesWall(from.x, from.z, to.x, to.z);
  }

  /** Every square that one gets to from a start, with the pairs beside each other that a wall parts. */
  private flood(start: number): { reached: number[]; parted: number[] } {
    const { clear, count } = this;
    const reached = [start];
    const parted: number[] = [];
    const seen = new Uint8Array(clear.length);
    seen[start] = 1;
    clear[start] = Number.POSITIVE_INFINITY;
    for (let next = 0; next < reached.length; next++) {
      const k = reached[next] ?? 0;
      const [i, j] = [k % count, Math.floor(k / count)];
      if (i < 2 || j < 2 || i > count - 3 || j > count - 3) continue;
      for (const m of [k + 1, k - 1, k + count, k - count]) {
        const spot = this.spotOf(m);
        if (!clear[m] && (seen[m] || !this.walk.fits(spot.x, spot.z))) {
          seen[m] = 1;
          continue;
        }
        if (!this.joins(k, m)) {
          parted.push(k);
          continue;
        }
        if (clear[m]) continue;
        seen[m] = 1;
        clear[m] = Number.POSITIVE_INFINITY;
        reached.push(m);
      }
    }
    return { reached, parted };
  }

  private measure({ reached, parted }: { reached: number[]; parted: number[] }): void {
    const { clear, count } = this;
    // A wall is a line and has no square of its own.
    for (const k of parted) clear[k] = this.side;
    const slant = this.side * Math.SQRT2;
    const order = reached.sort((a, b) => a - b);
    const over = [-1, -count, -count - 1, -count + 1] as const;
    const pass = (way: 1 | -1) => {
      for (let n = 0; n < order.length; n++) {
        const k = order[way > 0 ? n : order.length - 1 - n] ?? 0;
        let far = clear[k] ?? 0;
        over.forEach((step, i) => {
          far = Math.min(far, (clear[k + step * way] ?? 0) + (i < 2 ? this.side : slant));
        });
        clear[k] = far;
      }
    };
    pass(1);
    pass(-1);
  }

  /** The widest way to every square: always goes on from where there is most room so far. */
  private widest(start: number): void {
    const { clear, least, before, count } = this;
    const shelves: number[][] = [];
    const put = (k: number, room: number) => {
      const shelf = Math.round(room * 100);
      const on = shelves[shelf];
      if (on) on.push(k);
      else shelves[shelf] = [k];
    };
    least[start] = clear[start] ?? 0;
    put(start, clear[start] ?? 0);
    for (let shelf = shelves.length - 1; shelf >= 0; shelf--) {
      const on = shelves[shelf] ?? [];
      for (let k = on.pop(); k !== undefined; k = on.pop()) {
        const so = least[k] ?? 0;
        if (Math.round(so * 100) !== shelf) continue;
        for (const m of [k + 1, k - 1, k + count, k - count]) {
          const room = Math.min(so, clear[m] ?? 0);
          if (room <= (least[m] ?? 0) || room <= 0 || !this.joins(k, m)) continue;
          least[m] = room;
          before[m] = k;
          put(m, room);
        }
      }
    }
  }

  /**
   * The widest way to within `reach` metres of a spot, or nothing if there is none. Whoever stands
   * at a stall or by their own things is come up to, so the last steps to them do not count.
   */
  to(spot: Spot, reach = 3.5): Way | undefined {
    const end = this.near(spot, reach, (k) => this.least[k] ?? 0);
    if (end === undefined) return undefined;
    const room = this.least[end] ?? 0;
    let k = end;
    while ((this.clear[k] ?? 0) > room + 1e-4 && (this.before[k] ?? -1) >= 0) {
      k = this.before[k] ?? -1;
    }
    return { wide: 2 * room + 2 * BODY, at: this.spotOf(k) };
  }
}

/** The end of a stair or a bridge, or the front of a door: its middle, the way out of it, and its width. */
export interface End extends Spot {
  name: string;
  /** Somewhere on it, such as its middle, where its rails are seen for what they are. */
  from?: Spot;
  /** Which way one comes out, in radians from +z towards +x. */
  facing: number;
  width: number;
  /** How far out of a door one stands before it: what is nearer belongs to the door. */
  stands?: number;
}

/** Both ends of a broad stair that goes up towards -z and is part of the ground, as at Rosewater. */
export const stairEnds = (stair: { x: number; foot: number; head: number; width: number }): End[] =>
  [
    { z: stair.foot, facing: 0, name: 'broad stair, its foot' },
    { z: stair.head, facing: Math.PI, name: 'broad stair, its head' },
  ].map((end) => ({ ...end, x: stair.x, width: stair.width }));

/** How many metres are free straight before an end, as wide as itself, up to what is asked. */
export function freeBefore(walk: WalkMap, { x, z, facing, width, from, stands = 0 }: End): number {
  const [ox, oz] = [Math.sin(facing), Math.cos(facing)];
  const half = Math.max(0, width / 2 - BODY - 0.1);
  // Of its whole width only what lies between its rails.
  const lines = Array.from({ length: 5 }, (_, i) => (half * (i - 2)) / 2).filter(
    (side) => !from || walk.fits(from.x + oz * side, from.z - ox * side),
  );
  const at = (side: number, out: number): Spot => ({
    x: x + ox * out + oz * side,
    z: z + oz * out - ox * side,
  });
  for (let out = Math.max(0.2, stands); out <= LEVEL_GROUND - BODY + 1e-6; out += 0.1) {
    for (const side of lines) {
      const [here, last] = [at(side, out), at(side, Math.max(stands, out - 0.1))];
      if (!walk.fits(here.x, here.z) || walk.crossesWall(last.x, last.z, here.x, here.z)) {
        return Math.max(0, out - 0.1 + BODY);
      }
    }
  }
  return LEVEL_GROUND;
}

const CLIMBS = /bridge|stair|halfmoon/;
/**
 * Both ends of every bridge and flight of an island that is a walkway of its own. An end that lies
 * on another of them is not one: there the way goes on.
 */
export function endsOf(map: IslandMap, { x, z, radius }: Spot & { radius: number }): End[] {
  const pieces = map.walkways
    .filter((one) => CLIMBS.test(one.model) && Math.hypot(one.x - x, one.z - z) < radius)
    .map((one) => {
      const [minX = 0, minZ = 0, maxX = 0, maxZ = 0] =
        map.footprints[one.model]?.[one.variant ?? 0] ?? [];
      const scale = one.scale ?? 1;
      // The great stairs of Gracefall are wider than they are long, and all come down along z.
      const isAlongX = !one.model.startsWith('grace-') && maxX - minX > maxZ - minZ;
      const turn = (one.turn ?? 0) + (isAlongX ? Math.PI / 2 : 0);
      const [low, high] = isAlongX ? [minX, maxX] : [minZ, maxZ];
      const width = (isAlongX ? maxZ - minZ : maxX - minX) * scale;
      const end = (far: number, facing: number): End => ({
        name: one.model,
        x: one.x + Math.sin(turn) * far * scale,
        z: one.z + Math.cos(turn) * far * scale,
        facing,
        width,
        from: { x: one.x, z: one.z },
      });
      return [end(low, turn + Math.PI), end(high, turn)];
    });
  return pieces.flatMap((ends, i) =>
    ends.filter(
      (end) =>
        !pieces.some(
          (others, j) => i !== j && others.some((o) => Math.hypot(o.x - end.x, o.z - end.z) < 0.6),
        ),
    ),
  );
}

interface Side extends Spot {
  room?: string;
  stand: Spot & { facing: number };
}
/** The front of every door out of doors on an island, from where one stands before it. */
export function doorsOf(
  doors: readonly { id: string; a: Side; b: Side }[],
  { x, z, radius }: Spot & { radius: number },
): End[] {
  return doors.flatMap(({ id, a, b }) =>
    [a, b]
      .filter((side) => !side.room && Math.hypot(side.x - x, side.z - z) < radius)
      .map(({ x: doorX, z: doorZ, stand }) => ({
        name: id,
        x: doorX,
        z: doorZ,
        stands: Math.hypot(stand.x - doorX, stand.z - doorZ),
        facing: (stand.facing * Math.PI) / 180,
        width: 1.2,
      })),
  );
}
