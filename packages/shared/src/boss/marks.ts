import type { RingBoss as Boss, MarkKind, RingMark } from '@fishly/content';
import type { RingWave } from '@fishly/content/secret';
import type { Random } from '../random.ts';

/**
 * The places a loose boss strikes on foot: a ring of eight straight sides
 * round a basin, and the way in. The room picks them, sends them with the time
 * until they land, and judges who stands in one. The page draws them.
 *
 * An angle is as a player's facing: 0 looks along +z and a quarter turn along
 * +x. The middles of the ring's sides lie at every eighth of a turn.
 */

export interface Spot {
  x: number;
  z: number;
}

export interface Mark {
  id: number;
  kind: MarkKind;
  /** The middle of a circle, in the sea. For the rest, the middle of the basin. */
  x: number;
  z: number;
  /** The way a lane, a side or the tail lies from the middle of the basin. */
  angle: number;
  /** Radius of a circle or a round of light, width of a lane, depth of a band. */
  size: number;
  /** A band on the outer half of its side, rather than the inner. */
  outer?: true;
  /** Seconds from now until it lands, and the seconds it shows before that. */
  lands: number;
  warning: number;
  /** Seconds it goes on doing harm once it has landed. */
  lasts?: number;
  /** The rounds of light that a grasp spares. */
  safe?: readonly Spot[];
  /** On ice: how long a lane is from where it begins, and which plate it is. */
  long?: number;
  plate?: number;
  /** A round that leaves a tree of antler standing. */
  grows?: true;
}

export const EIGHTH = Math.PI / 4;
/** How far a side of the ring reaches to either side of its middle, for each metre from the basin's. */
export const HALF_SIDE = Math.tan(Math.PI / 8);
/** Somebody this far past an edge still counts as standing there, in metres. */
const SLACK = 0.4;

/** A spot as a side sees it: how far out from the middle of the basin, and how far along. */
export function fromSide(
  boss: Boss,
  angle: number,
  { x, z }: Spot,
): { out: number; along: number } {
  const dx = x - boss.arena.x;
  const dz = z - boss.arena.z;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return { out: dx * sin + dz * cos, along: dx * cos - dz * sin };
}

/** The angle a spot lies at from the middle of the basin. */
export function angleTo(boss: Boss, { x, z }: Spot): number {
  return Math.atan2(x - boss.arena.x, z - boss.arena.z);
}

/** The angle of the middle of the side nearest to an angle. */
export function sideAt(angle: number): number {
  return Math.round(angle / EIGHTH) * EIGHTH;
}

/** A spot so far out along an angle. */
export function outAlong(boss: Boss, angle: number, out: number): Spot {
  return { x: boss.arena.x + Math.sin(angle) * out, z: boss.arena.z + Math.cos(angle) * out };
}

/** Whether a spot is on the ring itself, give or take `slack` metres. */
export function onRing(boss: Boss, spot: Spot, slack = SLACK): boolean {
  const { inner, outer } = boss.arena;
  const { out } = fromSide(boss, sideAt(angleTo(boss, spot)), spot);
  return out >= inner - slack && out <= outer + slack;
}

/** Whether a spot is on the way between the ring and the gate. */
export function onWay(boss: Boss, spot: Spot, slack = SLACK): boolean {
  const { outer, way } = boss.arena;
  const { out, along } = fromSide(boss, way.angle, spot);
  return out > outer && out <= way.until + slack && Math.abs(along) <= way.width / 2 + slack;
}

/** Whether a spot is in the lair: on the ring or on the way to it, past the gate. */
export function inLair(boss: Boss, spot: Spot): boolean {
  return onRing(boss, spot) || onWay(boss, spot);
}

/** Whether somebody standing at a spot is struck by a mark. */
export function isHitBy(boss: Boss, mark: Mark, spot: Spot): boolean {
  if (mark.kind === 'circle') return Math.hypot(spot.x - mark.x, spot.z - mark.z) <= mark.size;
  if (mark.kind === 'tail') return onWay(boss, spot);
  if (!onRing(boss, spot)) return false;
  if (mark.kind === 'grasp') {
    return !(mark.safe ?? []).some(({ x, z }) => Math.hypot(spot.x - x, spot.z - z) <= mark.size);
  }
  const { out, along } = fromSide(boss, mark.angle, spot);
  if (mark.kind === 'lane' || mark.kind === 'lunge') {
    return out > 0 && Math.abs(along) <= mark.size / 2;
  }
  if (Math.abs(along) > out * HALF_SIDE) return false;
  const half = (boss.arena.inner + boss.arena.outer) / 2;
  return mark.outer ? out >= half : out <= half;
}

/** What a wave is laid by. */
export interface WaveOf {
  boss: Boss;
  random: Random;
  /** Everybody standing in the lair. */
  spots: readonly Spot[];
  /** The way the boss faces: the middle of one of the sides. */
  facing: number;
  /** Players in the fight. */
  count: number;
  /** The seconds a kind of mark shows before it lands, now. */
  warning: (kind: MarkKind) => number;
}

/** A mark as laid. The fight numbers it. */
export type Laid = Omit<Mark, 'id'>;

/** How many places may be struck at once: two, and one more for every four players. */
export const mostMarks = (count: number): number => 2 + Math.floor(Math.max(0, count - 1) / 4);

/** With so few players, only the side it faces and the two beside it are struck. */
const FEW = 4;
/** The middles of circles keep this far apart, so that there is always a gap to step into. */
const APART = 4.8;
/** The turn between two lanes of a fan: wide enough to stand between them. */
const FAN = EIGHTH * 0.62;
/** One of the wells goes on turning this long after it broke out. */
const WELL_LASTS = 4.5;

export function shuffled<T>(random: Random, list: readonly T[]): T[] {
  const left = [...list];
  const out: T[] = [];
  while (left.length > 0) out.push(...left.splice(Math.floor(random() * left.length), 1));
  return out;
}

/** The sides that are struck, the one it faces first. */
function sides({ facing, count }: WaveOf): number[] {
  const all = [0, 1, -1, 2, -2, 3, -3, 4].map((turn) => facing + turn * EIGHTH);
  return count <= FEW ? all.slice(0, 3) : all;
}

/** A mark round the middle of the basin. */
function round(of: WaveOf, kind: RingMark, angle: number, later = 0): Laid {
  const { x, z } = of.boss.arena;
  const { size } = of.boss.marks[kind];
  const warning = of.warning(kind);
  return { kind, x, z, angle, size, lands: warning + later, warning };
}

function circles(of: WaveOf, at: readonly Spot[], most: number): Laid[] {
  const out: Laid[] = [];
  for (const { x, z } of at) {
    if (out.length >= most) break;
    if (out.some((other) => Math.hypot(other.x - x, other.z - z) < APART)) continue;
    out.push({ ...round(of, 'circle', 0), x, z });
  }
  return out;
}

const isSame = (a: number, b: number): boolean => Math.cos(a - b) > 0.999;

/** The marks of one wave. */
export function layWave(kind: RingWave, of: WaveOf): Laid[] {
  const { boss, random, spots, facing, count } = of;
  const most = mostMarks(count);
  const standing = shuffled(random, spots);
  const [somebody] = standing;
  const near = somebody ? angleTo(boss, somebody) : facing;
  const way = random() < 0.5 ? 1 : -1;
  switch (kind) {
    case 'feet':
      return circles(of, standing, most);
    case 'wells': {
      // Half of them out of the wells, and the rest where players stand.
      const wells = shuffled(random, sides(of)).map((angle) =>
        outAlong(boss, angle, boss.arena.wells),
      );
      const some = Math.min(4, Math.ceil(most / 2));
      const laid = circles(of, [...wells.slice(0, some), ...standing], most);
      return laid.map((mark, i) => (i === 0 ? { ...mark, lasts: WELL_LASTS } : mark));
    }
    case 'fan': {
      const wide = Math.min(4, most);
      const from = near - ((wide - 1) / 2) * FAN * way;
      return Array.from({ length: wide }, (_, i) =>
        round(of, 'lane', from + i * way * FAN, i * 0.22),
      );
    }
    case 'star': {
      // All the sides, and then all the corners between them, which show only once the sides
      // have landed: with both to be seen there would seem to be nowhere to go.
      const then = of.warning('lane');
      const few = count <= FEW;
      const middle = few ? sideAt(near) : facing;
      const turns = few ? [-1, 0, 1] : [0, 1, 2, 3, 4, 5, 6, 7];
      return [
        ...turns.map((turn) => round(of, 'lane', middle + turn * EIGHTH)),
        ...(few ? [-1, 0] : turns).map((turn) =>
          round(of, 'lane', middle + (turn + 0.5) * EIGHTH, then),
        ),
      ];
    }
    case 'march': {
      const from = sideAt(near) - way * EIGHTH;
      const steps = count <= FEW ? 3 : 5;
      const teams = count <= 8 ? [0] : [0, Math.PI];
      return teams.flatMap((team) =>
        Array.from({ length: steps }, (_, i) =>
          round(of, 'lane', from + team + way * i * EIGHTH, i * 0.7),
        ),
      );
    }
    case 'reach': {
      const some = shuffled(random, sides(of)).slice(0, Math.min(3, Math.ceil(most / 2)));
      const own = sideAt(near);
      const chosen = some.some((angle) => isSame(angle, own)) ? some : [own, ...some.slice(1)];
      return chosen.map((angle) => ({
        ...round(of, 'band', angle),
        ...(random() < 0.5 && { outer: true as const }),
      }));
    }
    case 'grasp': {
      const first = facing + way * (EIGHTH / 2);
      const safe = [0, 2, 4, 6].map((turn) =>
        outAlong(boss, first + turn * EIGHTH, boss.arena.lamps),
      );
      return [{ ...round(of, 'grasp', 0), safe }];
    }
  }
}

/** It comes down across the ring where it looks. */
export const layLunge = (of: WaveOf): Laid => round(of, 'lunge', of.facing);

/** Its tail falls along the way in, for whoever waits there. */
export const layTail = (of: WaveOf): Laid => round(of, 'tail', of.boss.arena.way.angle);
