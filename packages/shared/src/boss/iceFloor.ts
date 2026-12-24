import type { IceBoss } from '@fishly/content';
import type { Mark, Spot } from './marks.ts';

/**
 * The floor of a fight on ice: a round of a lake, the holes sawn in it, the
 * trees of antler that stand on it and the plates of it that are under water.
 * The room keeps it and sends the whole of it whenever it changes. The page
 * asks the same questions of it, to draw it, to keep feet out of the water and
 * to say what the button does.
 */

export interface IceWay {
  id: number;
  x: number;
  z: number;
}

export interface IceTree {
  id: number;
  x: number;
  z: number;
}

export interface IceFloor {
  /** Where its light lies, or is going to. */
  heart: Spot;
  holes: IceWay[];
  trees: IceTree[];
  /** The plates that are under water. */
  out: number[];
}

/** How far from the middle it runs round as it comes, and the seconds of one round. */
const ROUND = { radius: 9, seconds: 3 } as const;

/** Where its light is so many seconds after it began to come: once round the floor, and in to the middle. */
export function comesBy({ arena }: IceBoss, since: number): { x: number; z: number } {
  const { radius, seconds } = ROUND;
  const out = since <= seconds ? radius : Math.max(0, radius - (since - seconds) * 14);
  const angle = -2 + (Math.min(since, seconds + 1) / seconds) * Math.PI * 2;
  return { x: arena.x + Math.sin(angle) * out, z: arena.z + Math.cos(angle) * out };
}

/** Where somebody is put whose floor has gone. */
export type Lifted = Spot;

export const emptyFloor = ({ arena: { x, z } }: IceBoss): IceFloor => ({
  heart: { x, z },
  holes: [],
  trees: [],
  out: [],
});

/** Metres past its edge that still count as on the floor. */
const SLACK = 0.4;

export const onFloor = ({ arena }: IceBoss, { x, z }: Spot, slack = SLACK): boolean =>
  Math.hypot(x - arena.x, z - arena.z) <= arena.radius + slack;

/** The plate a spot belongs to: the one whose own spot is nearest. */
export function plateAt({ arena }: IceBoss, { x, z }: Spot): number {
  let best = 0;
  let least = Number.POSITIVE_INFINITY;
  arena.plates.forEach(([px, pz], plate) => {
    const away = (x - arena.x - px) ** 2 + (z - arena.z - pz) ** 2;
    if (away < least) [least, best] = [away, plate];
  });
  return best;
}

/** The middle of a plate, in the sea. */
export function plateSpot({ arena }: IceBoss, plate: number): Spot {
  const [x, z] = arena.plates[plate] ?? [0, 0];
  return { x: arena.x + x, z: arena.z + z };
}

/** Whether a spot of the floor is water now. */
export const isWater = (boss: IceBoss, { out }: Pick<IceFloor, 'out'>, spot: Spot): boolean =>
  out.length > 0 && onFloor(boss, spot, 0) && out.includes(plateAt(boss, spot));

/**
 * The outline of a plate, as metres from the middle of the floor: a round with
 * all of it cut away that lies nearer to another plate's spot.
 */
export function plateOutline(
  { arena: { plates, radius } }: IceBoss,
  plate: number,
  inset = 0,
): Spot[] {
  const [ownX, ownZ] = plates[plate] ?? [0, 0];
  let shape: Spot[] = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    return { x: Math.sin(angle) * (radius - inset), z: Math.cos(angle) * (radius - inset) };
  });
  plates.forEach(([x, z], other) => {
    if (other === plate) return;
    const [dx, dz] = [x - ownX, z - ownZ];
    const long = Math.hypot(dx, dz);
    // How far past the line half way between the two a spot lies.
    const past = (spot: Spot): number =>
      ((spot.x - (ownX + x) / 2) * dx + (spot.z - (ownZ + z) / 2) * dz) / long + inset;
    const cut: Spot[] = [];
    shape.forEach((from, i) => {
      const to = shape[(i + 1) % shape.length] ?? from;
      const [a, b] = [past(from), past(to)];
      if (a <= 0) cut.push(from);
      if (a > 0 === b > 0) return;
      const t = a / (a - b);
      cut.push({ x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t });
    });
    shape = cut;
  });
  return shape;
}

/** The plates that touch each plate, along at least a metre and a half of its edge. */
export function plateNeighbours(boss: IceBoss): number[][] {
  const { plates } = boss.arena;
  return plates.map((_, plate) => {
    const [ownX, ownZ] = plates[plate] ?? [0, 0];
    const outline = plateOutline(boss, plate);
    return plates.flatMap(([x, z], other) => {
      if (other === plate) return [];
      const edge = outline.filter((spot) => {
        const own = Math.hypot(spot.x - ownX, spot.z - ownZ);
        return Math.abs(Math.hypot(spot.x - x, spot.z - z) - own) < 0.01;
      });
      const [a, b] = edge;
      const long = a && b ? Math.hypot(a.x - b.x, a.z - b.z) : 0;
      return long >= 1.5 ? [other] : [];
    });
  });
}

/**
 * Where a line goes that is thrown from a spot: the best hole within the
 * player's reach that its light lies under, or past the edge of the ice once
 * the boss stands up through the middle of it. Nothing if there is no way down.
 */
export function wayDown(boss: IceBoss, floor: IceFloor, spot: Spot): Spot | undefined {
  // The middle plate is the first to go, and then it stands there itself.
  if (floor.out.includes(0)) return floor.heart;
  const { reach, holds } = boss.hole;
  let best: Spot | undefined;
  let least = Number.POSITIVE_INFINITY;
  for (const hole of floor.holes) {
    const away = Math.hypot(hole.x - spot.x, hole.z - spot.z);
    if (away > reach || away >= least) continue;
    if (Math.hypot(hole.x - floor.heart.x, hole.z - floor.heart.z) > holds) continue;
    [least, best] = [away, { x: hole.x, z: hole.z }];
  }
  return best;
}

/** Where a hole sawn now would be: a step before the player. */
export const sawsAt = ({ hole }: IceBoss, { x, z }: Spot, facing: number): Spot => ({
  x: x + Math.sin(facing) * hole.ahead,
  z: z + Math.cos(facing) * hole.ahead,
});

export type IceSawProblem = 'far' | 'near' | 'tree' | 'water' | 'edge' | 'open';

/** Why no hole that would do can be sawn at a spot, or nothing. */
export function whyNotSaw(boss: IceBoss, floor: IceFloor, at: Spot): IceSawProblem | undefined {
  const { hole, trees } = boss;
  const to = (one: Spot): number => Math.hypot(one.x - at.x, one.z - at.z);
  if (floor.out.includes(0)) return 'open';
  if (!onFloor(boss, at, -hole.radius)) return 'edge';
  if (to(floor.heart) > hole.holds) return 'far';
  if (isWater(boss, floor, at)) return 'water';
  if (floor.trees.some((tree) => to(tree) < trees.chills)) return 'tree';
  if (floor.holes.some((other) => to(other) < hole.apart)) return 'near';
  return undefined;
}

/** Whether somebody standing at a spot of the floor is struck by a mark. */
export function isHitOnIce(boss: IceBoss, mark: Mark, spot: Spot): boolean {
  if (!onFloor(boss, spot)) return false;
  switch (mark.kind) {
    case 'circle':
    case 'burst':
      return Math.hypot(spot.x - mark.x, spot.z - mark.z) <= mark.size;
    case 'plate':
      return plateAt(boss, spot) === mark.plate;
    case 'lane':
    case 'lunge':
      return inLane(mark, spot);
    default:
      return false;
  }
}

/** Whether a spot lies in a lane, `more` metres to either side of it counted in. */
export function inLane(mark: Mark, { x, z }: Spot, more = 0): boolean {
  const [dx, dz] = [x - mark.x, z - mark.z];
  const [sin, cos] = [Math.sin(mark.angle), Math.cos(mark.angle)];
  const out = dx * sin + dz * cos;
  const along = dx * cos - dz * sin;
  return out >= 0 && out <= (mark.long ?? 0) + more && Math.abs(along) <= mark.size / 2 + more;
}

/**
 * Keeps feet out of the water and off the trees: gives the spot nearest to
 * where a player means to go, or where they were if there is none.
 */
export function stepsOnIce(boss: IceBoss, floor: IceFloor, from: Spot, to: Spot): Spot {
  let { x, z } = to;
  for (const tree of floor.trees) {
    const [dx, dz] = [x - tree.x, z - tree.z];
    const away = Math.hypot(dx, dz);
    if (away >= boss.trees.trunk || away === 0) continue;
    x = tree.x + (dx / away) * boss.trees.trunk;
    z = tree.z + (dz / away) * boss.trees.trunk;
  }
  if (!isWater(boss, floor, { x, z }) || isWater(boss, floor, from)) return { x, z };
  // Along the edge, as along a wall.
  for (const slid of [
    { x, z: from.z },
    { x: from.x, z },
  ]) {
    if (!isWater(boss, floor, slid)) return slid;
  }
  return { x: from.x, z: from.z };
}
