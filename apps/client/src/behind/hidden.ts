/*
 * Whether somebody is really hidden: how much of their body is covered from the camera, and the
 * patience before anything is made of it. The camera has no perspective, so all lines of sight
 * run the same way, and the whole question is flat: which triangles lie over which spots.
 */

export type Vec = readonly [x: number, y: number, z: number];

/** Which way is right and up on the picture, and which way the camera is. Each one metre long. */
export interface Sight {
  right: Vec;
  up: Vec;
  towards: Vec;
}

/** A spot as the camera sees it: across, up, and how near. */
export type Seen = [across: number, up: number, near: number];

/** Where on a body one looks, in metres: over the feet, and to its sides. */
const HEIGHTS = [0.4, 0.95, 1.5] as const;
const SIDES = [-0.22, 0, 0.22] as const;
export const SPOTS = HEIGHTS.length * SIDES.length;
/** What is nearer to the camera than a spot by less than this touches it, and hides nothing. */
const TOUCHES = 0.3;

const dot = (a: Vec, x: number, y: number, z: number): number => a[0] * x + a[1] * y + a[2] * z;

export const seenFrom = (sight: Sight, x: number, y: number, z: number): Seen => [
  dot(sight.right, x, y, z),
  dot(sight.up, x, y, z),
  dot(sight.towards, x, y, z),
];

/** The spots of a body that stands at `feet`. Something small, as a bobber, has them all close together. */
export function bodyOf(feet: Vec, sight: Sight, size = 1): Seen[] {
  return HEIGHTS.flatMap((height) =>
    SIDES.map((side): Seen => {
      const [across, up, near] = seenFrom(sight, feet[0], feet[1] + height * size, feet[2]);
      return [across + side * size, up, near];
    }),
  );
}

/** Whether a box may cover any of a body. Cheap, and never wrong when it says no. */
export function mayCover(body: readonly Seen[], sight: Sight, min: Vec, max: Vec): boolean {
  const [mx, my, mz] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const [hx, hy, hz] = [max[0] - mx, max[1] - my, max[2] - mz];
  const reach = (way: Vec): number =>
    Math.abs(way[0]) * hx + Math.abs(way[1]) * hy + Math.abs(way[2]) * hz;
  const [across, up, near] = seenFrom(sight, mx, my, mz);
  const [wide, high, deep] = [reach(sight.right), reach(sight.up), reach(sight.towards)];
  return body.some(
    (spot) =>
      Math.abs(spot[0] - across) <= wide &&
      Math.abs(spot[1] - up) <= high &&
      near + deep > spot[2] + TOUCHES,
  );
}

/** Which spots of a body some triangles cover, one bit for each. `corners` has three numbers a corner, in the world. */
export function covered(
  body: readonly Seen[],
  sight: Sight,
  corners: ArrayLike<number>,
  index: ArrayLike<number>,
): number {
  let bits = 0;
  const all = (1 << body.length) - 1;
  const { right, up } = sight;
  const lowX = Math.min(...body.map(([x]) => x));
  const highX = Math.max(...body.map(([x]) => x));
  const lowY = Math.min(...body.map(([, y]) => y));
  const highY = Math.max(...body.map(([, y]) => y));
  const px = [0, 0, 0];
  const py = [0, 0, 0];
  const read = (at: number): number => corners[at] ?? 0;
  for (let i = 0; i < index.length && bits !== all; i += 3) {
    for (let k = 0; k < 3; k++) {
      const at = (index[i + k] ?? 0) * 3;
      px[k] = dot(right, read(at), read(at + 1), read(at + 2));
      py[k] = dot(up, read(at), read(at + 1), read(at + 2));
    }
    const [ax = 0, bx = 0, cx = 0] = px;
    const [ay = 0, by = 0, cy = 0] = py;
    if (ax < lowX && bx < lowX && cx < lowX) continue;
    if (ax > highX && bx > highX && cx > highX) continue;
    if (ay < lowY && by < lowY && cy < lowY) continue;
    if (ay > highY && by > highY && cy > highY) continue;
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(area) < 1e-9) continue;
    const nearness = (k: number): number => {
      const at = (index[i + k] ?? 0) * 3;
      return dot(sight.towards, read(at), read(at + 1), read(at + 2));
    };
    for (const [n, [x, y, near]] of body.entries()) {
      if (bits & (1 << n)) continue;
      const b = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area;
      const c = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area;
      if (b < 0 || c < 0 || b + c > 1) continue;
      const over = nearness(0) * (1 - b - c) + nearness(1) * b + nearness(2) * c;
      if (over > near + TOUCHES) bits |= 1 << n;
    }
  }
  return bits;
}

/** How much of a body the bits of `covered` say is hidden, from 0 to 1. */
export function shareOf(bits: number): number {
  let count = 0;
  for (let rest = bits; rest; rest &= rest - 1) count++;
  return count / SPOTS;
}

/**
 * Hidden begins when two thirds of somebody have been covered for a moment, and ends when most of
 * them has been seen for a longer one, so that nothing flickers along a row of houses.
 */
export const PATIENCE = { begins: 0.66, ends: 0.4, beginsAfter: 0.12, endsAfter: 0.35 } as const;

export class Patience {
  isHidden = false;
  private since = 0;

  /** Call with the seconds since the last time, and how much is covered now. */
  update(delta: number, share: number): boolean {
    const now = this.isHidden ? share > PATIENCE.ends : share >= PATIENCE.begins;
    this.since = now === this.isHidden ? 0 : this.since + delta;
    if (this.since > (this.isHidden ? PATIENCE.endsAfter : PATIENCE.beginsAfter)) {
      this.isHidden = now;
      this.since = 0;
    }
    return this.isHidden;
  }
}

/** At most so many houses are seen through at once. */
export const MOST = 2;
/** Something takes part in hiding somebody from this share of them on, and no longer below that one. */
const TAKES_PART = 0.2;
const LETS_GO = 0.1;
/** By how much more of somebody another house has to hide before it takes the place of one that is seen through. */
const BEATS = 0.25;

/** What stands before somebody. */
export interface Before<T> {
  what: T;
  /** Whether it is one of the houses, of which only so many are seen through. A tree is not. */
  counts: boolean;
  /** Whether it is seen through already. */
  isThrough: boolean;
}

/**
 * What is to be seen through, given how much of each one who is hidden it covers: `shares`, the
 * player first and then the bobber. All that is no house, and of the houses those two that hide the
 * most of the player. The bobber has what places are left, and the last one in any case, or it
 * could not be found.
 */
export function chosen<T>(all: readonly (Before<T> & { shares: readonly number[] })[]): T[] {
  const partOf = (one: (typeof all)[number], who: number): number => {
    const share = one.shares[who] ?? 0;
    return share >= (one.isThrough ? LETS_GO : TAKES_PART) ? share : 0;
  };
  const people = [0, 1];
  const rest = all.filter((one) => !one.counts && people.some((who) => partOf(one, who) > 0));
  const [player = [], bobber = []] = people.map((who) => {
    const worth = (one: (typeof all)[number]): number =>
      partOf(one, who) + (one.isThrough ? BEATS : 0);
    return all
      .filter((one) => one.counts && partOf(one, who) > 0)
      .sort((a, b) => worth(b) - worth(a));
  });
  const houses = player.slice(0, MOST);
  const first = bobber[0];
  if (first && !houses.some((one) => bobber.includes(one))) {
    if (houses.length === MOST) houses.pop();
    houses.push(first);
  }
  for (const one of bobber) {
    if (houses.length < MOST && !houses.includes(one)) houses.push(one);
  }
  return [...rest, ...houses].map(({ what }) => what);
}
