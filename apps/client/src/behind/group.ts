import type { ModelVariant, Placement } from '../models/ModelLibrary';

/** What grouping needs to know of a model. */
export interface Shape extends Pick<ModelVariant, 'min' | 'max'> {
  onWall: boolean;
  /** Whether it is mostly leaves. */
  isTree: boolean;
}

/** One house or one tree, or something else that is large enough to hide somebody. */
export interface Group<P> {
  /** Whether it is a house, and not a tree, a cart or a column. */
  counts: boolean;
  things: P[];
}

/** Lower or slighter than this a thing hides nobody by itself, in metres. */
const TALL = 1.6;
const WIDE = 0.7;
/** From this height and this width both ways on it is a house. */
const HOUSE = { high: 3, wide: 2.2 } as const;
/** How far off a wall what belongs to it may hang, and how high off the ground it then is at the least. */
const NEAR = 0.6;
const RAISED = 0.7;

/**
 * Which of the things of a place are one house: its body, and the roofs, balconies, chimneys and
 * flower boxes that stand on it or hang from it. Gives them the largest first, and leaves out what
 * is too small to hide anybody and belongs to nothing.
 */
export function housesOf<P extends Placement>(
  things: readonly P[],
  shapeOf: (thing: P) => Shape | undefined,
): Group<P>[] {
  const known = things.flatMap((thing) => {
    const shape = shapeOf(thing);
    if (!shape) return [];
    const { min, max, onWall, isTree } = shape;
    const scale = thing.scale ?? 1;
    const size = [0, 1, 2].map((k) => ((max[k] ?? 0) - (min[k] ?? 0)) * scale);
    const [wide = 0, high = 0, deep = 0] = size;
    const cos = Math.cos(thing.turn ?? 0);
    const sin = Math.sin(thing.turn ?? 0);
    const mx = (((min[0] ?? 0) + (max[0] ?? 0)) / 2) * scale;
    const mz = (((min[2] ?? 0) + (max[2] ?? 0)) / 2) * scale;
    const x = thing.x + mx * cos + mz * sin;
    const z = thing.z - mx * sin + mz * cos;
    const foot = thing.y + min[1] * scale;
    return [{ thing, onWall, isTree, wide, high, deep, cos, sin, x, z, foot }];
  });
  known.sort((a, b) => b.wide * b.high * b.deep - a.wide * a.high * a.deep);
  const houses: { body: (typeof known)[number]; all: P[]; top: number }[] = [];
  for (const one of known) {
    let best: (typeof houses)[number] | undefined;
    let nearest = NEAR;
    for (const house of houses) {
      const { body } = house;
      const dx = one.x - body.x;
      const dz = one.z - body.z;
      // How far outside the walls of the house its middle is, below nothing inside them.
      const out = Math.max(
        Math.abs(dx * body.cos - dz * body.sin) - body.wide / 2,
        Math.abs(dx * body.sin + dz * body.cos) - body.deep / 2,
      );
      if (out >= nearest || one.foot > house.top + 0.5 || one.foot < body.foot - 1) continue;
      if (out > 0 && !one.onWall && one.foot < body.foot + RAISED) continue;
      nearest = out;
      best = house;
    }
    if (best) {
      best.all.push(one.thing);
      best.top = Math.max(best.top, one.foot + one.high);
    } else if (one.high >= TALL && Math.max(one.wide, one.deep) >= WIDE) {
      houses.push({ body: one, all: [one.thing], top: one.foot + one.high });
    }
  }
  return houses.map(({ body: { isTree, wide, high, deep }, all }) => ({
    counts: !isTree && high >= HOUSE.high && Math.min(wide, deep) >= HOUSE.wide,
    things: all,
  }));
}
