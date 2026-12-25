import type { SeaBoss } from '@fishly/content';
import type { Pose } from '../sail.ts';
import { boundsOf, inside } from '../walk.ts';
import type { Mark, Spot } from './marks.ts';

/**
 * Where a boss at sea is, and who is in its fight: an oval that it goes round,
 * and how far along that it is. The room says when its speed changes and every
 * page draws it by that alone, so that boats on its lines are towed on their
 * own pages without waiting for word of it.
 */

/** Its way from one moment of the room's clock on: metres gone by then, and its speed before and after. */
export interface Swim {
  at: number;
  gone: number;
  was: number;
  speed: number;
}

/** What only a boss at sea has to say. */
export type SeaEvent =
  /** Where it swims. `now` is the room's clock as this is sent. */
  | { type: 'swims'; now: number; swim: Swim }
  /** The boats it tows, each with the place where its line holds. */
  | { type: 'tows'; boats: { id: string; slot: number }[] }
  /** A player's line came off by itself. */
  | { type: 'off'; to: string }
  /** The forks on the wall that a bolt is about to come down by, and for how long. */
  | { type: 'forks'; hot: number[]; seconds: number }
  | { type: 'caught'; fork: number; by: string }
  /** Somebody has rung the bell in time for this wave. */
  | { type: 'rung'; mark: number; by: string };

/** Seconds in which it takes up a new speed. */
const SETTLES = 1.5;

/** Metres it has gone by a moment. Before it is told of, and long after, it goes on as it went. */
export function swumBy({ at, gone, was, speed }: Swim, moment: number): number {
  const time = moment - at;
  if (time <= 0) return gone + was * time;
  const eased = Math.min(time, SETTLES);
  const settling = ((speed - was) * eased * eased) / (2 * SETTLES);
  return gone + was * eased + settling + speed * (time - eased);
}

/** How fast it goes at a moment. */
export const speedAt = ({ at, was, speed }: Swim, moment: number): number =>
  was + (speed - was) * Math.min(1, Math.max(0, (moment - at) / SETTLES));

const PIECES = 360;

/** An oval, measured out in metres. */
class Oval {
  readonly long: number;
  private readonly gone: number[] = [0];
  private readonly arena: SeaBoss['arena'];

  constructor(arena: SeaBoss['arena']) {
    this.arena = arena;
    let long = 0;
    let before = this.on(0);
    for (let i = 1; i <= PIECES; i++) {
      const next = this.on(i / PIECES);
      long += Math.hypot(next.x - before.x, next.z - before.z);
      this.gone.push(long);
      before = next;
    }
    this.long = long;
  }

  /** At a share of a turn, from where it is nearest the wall, with its nose the way it goes. */
  private on(share: number): Pose {
    const { x, z, wide, deep } = this.arena;
    const angle = share * Math.PI * 2;
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
    return { x: x + sin * wide, z: z - cos * deep, facing: Math.atan2(cos * wide, sin * deep) };
  }

  at(metres: number): Pose {
    const gone = ((metres % this.long) + this.long) % this.long;
    let [low, high] = [0, PIECES];
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if ((this.gone[mid] ?? 0) <= gone) low = mid;
      else high = mid;
    }
    const from = this.gone[low] ?? 0;
    const piece = (this.gone[low + 1] ?? this.long) - from;
    return this.on((low + (gone - from) / piece) / PIECES);
  }
}

const ovals = new WeakMap<SeaBoss['arena'], Oval>();
function ovalOf({ arena }: SeaBoss): Oval {
  const known = ovals.get(arena);
  if (known) return known;
  const made = new Oval(arena);
  ovals.set(arena, made);
  return made;
}

export const lapOf = (boss: SeaBoss): number => ovalOf(boss).long;
export const onItsWay = (boss: SeaBoss, metres: number): Pose => ovalOf(boss).at(metres);
export const seaAt = (boss: SeaBoss, swim: Swim, moment: number): Pose =>
  onItsWay(boss, swumBy(swim, moment));

/** Whether a spot is on the water that belongs to the fight. */
export function onSeaWater({ arena }: SeaBoss, spot: Spot): boolean {
  const across = (spot.x - arena.x) / (arena.wide + arena.round);
  const along = (spot.z - arena.z) / (arena.deep + arena.round);
  return across * across + along * along <= 1;
}

export function onSeaWall({ arena }: SeaBoss, { x, z }: Spot): boolean {
  const [minX, minZ, maxX, maxZ] = boundsOf(arena.wall);
  return x >= minX && x <= maxX && z >= minZ && z <= maxZ && inside(arena.wall, x, z);
}

export const onSeaGround = (boss: SeaBoss, spot: Spot): boolean =>
  onSeaWall(boss, spot) || onSeaWater(boss, spot);

/** Seconds after a wave has gone over its middle until it reaches a spot. Before that, less than nothing. */
export function foamReaches(
  { foam }: SeaBoss,
  mark: Pick<Mark, 'x' | 'z' | 'angle'>,
  spot: Spot,
): number {
  const on = (spot.x - mark.x) * Math.sin(mark.angle) + (spot.z - mark.z) * Math.cos(mark.angle);
  return Math.max(-foam.span, Math.min(foam.span, on)) / foam.speed;
}

/** How far a bow is off the wave it has to meet, in radians: 0 with the bow right into it. */
export function offTheFoam({ angle }: Pick<Mark, 'angle'>, facing: number): number {
  const off = facing - angle - Math.PI;
  return Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
}

/** The line of a boat by the place where it holds: the hook, and how long it is. Farther back for more boats. */
export function lineOf({ tow }: SeaBoss, slot: number): { hook: number; line: number } {
  const row = Math.floor(slot / tow.hooks.length);
  return { hook: slot % tow.hooks.length, line: tow.swing.line + row * 12 };
}

/** What a boat on that line is towed by. */
export function towOf(boss: SeaBoss, slot: number) {
  const { hook, line } = lineOf(boss, slot);
  return { hook, rules: { hooks: boss.tow.hooks, swing: { ...boss.tow.swing, line } } };
}
