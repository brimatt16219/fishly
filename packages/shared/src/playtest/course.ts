import type { Pose } from '../sail.ts';

/**
 * The way of something great that moves over the sea, told ahead: one stretch
 * after another, each an arc. The room makes them, and every page draws the
 * thing where it is at any moment without hearing of it again.
 */
export interface Stretch<Kind extends string = string> extends Pose {
  kind: Kind;
  /** On the room's clock, in seconds. */
  from: number;
  seconds: number;
  /** Metres a second as it begins, and once it has settled. */
  was: number;
  speed: number;
  /** Radians it turns for each metre. */
  bend: number;
  /** Carried along over the sea besides, in metres a second. */
  vx: number;
  vz: number;
}

/** Seconds in which it settles to a new speed. */
const SETTLES = 1;
const STRAIGHT = 1e-5;

/** Where it is on a stretch. Past the end it goes on as it went. */
export function onStretch(way: Stretch, at: number): Pose {
  const time = Math.max(0, at - way.from);
  const eased = Math.min(time, SETTLES);
  const change = way.speed - way.was;
  const gone =
    way.was * eased + (change * eased * eased) / (2 * SETTLES) + way.speed * (time - eased);
  const facing = way.facing + way.bend * gone;
  const along =
    Math.abs(way.bend) < STRAIGHT
      ? { x: Math.sin(way.facing) * gone, z: Math.cos(way.facing) * gone }
      : {
          x: (Math.cos(way.facing) - Math.cos(facing)) / way.bend,
          z: (Math.sin(facing) - Math.sin(way.facing)) / way.bend,
        };
  return { x: way.x + along.x + way.vx * time, z: way.z + along.z + way.vz * time, facing };
}

const KEPT = 8;

/** The stretches known, the oldest first. The room and the pages each keep one. */
export class Course<Kind extends string = string> {
  private stretches: Stretch<Kind>[] = [];

  add(...stretches: readonly Stretch<Kind>[]): void {
    for (const one of stretches) {
      this.stretches = this.stretches.filter(({ from }) => from < one.from);
      this.stretches.push(one);
    }
    this.stretches = this.stretches.slice(-KEPT);
  }

  clear(): void {
    this.stretches = [];
  }

  get last(): Stretch<Kind> | undefined {
    return this.stretches[this.stretches.length - 1];
  }

  /** All that is known, for a page that has just come. */
  get all(): readonly Stretch<Kind>[] {
    return this.stretches;
  }

  /** The stretch it is on at a moment. */
  on(at: number): Stretch<Kind> | undefined {
    let found = this.stretches[0];
    for (const one of this.stretches) if (one.from <= at) found = one;
    return found;
  }

  /** The one that comes after that, if it is known yet. */
  after(at: number): Stretch<Kind> | undefined {
    return this.stretches.find(({ from }) => from > at);
  }

  at(moment: number): Pose | undefined {
    const way = this.on(moment);
    return way && onStretch(way, moment);
  }
}

/** Where something was when, as its reports say: looked up between two of them. */
export class Trail {
  private reports: (Pose & { t: number })[] = [];

  push(t: number, { x, z, facing }: Pose): void {
    const last = this.reports[this.reports.length - 1];
    if (last && t <= last.t) return;
    this.reports.push({ t, x, z, facing });
    if (this.reports.length > 60) this.reports.shift();
  }

  get last(): Pose | undefined {
    return this.reports[this.reports.length - 1];
  }

  at(t: number): Pose | undefined {
    let before = this.reports[0];
    for (const after of this.reports) {
      if (before && after.t >= t) {
        const share = after.t > before.t ? Math.max(0, (t - before.t) / (after.t - before.t)) : 0;
        return {
          x: before.x + (after.x - before.x) * share,
          z: before.z + (after.z - before.z) * share,
          facing: after.facing,
        };
      }
      before = after;
    }
    return before;
  }
}

/** How far ahead of the room's a page's clock may seem, and how old what it says, in seconds. */
const AHEAD = 0.05;
const OLDEST = 0.8;

/** The moment a page says it speaks of, as far as the room believes it. */
export const believed = (t: number, now: number): number =>
  Math.min(now + AHEAD, Math.max(now - OLDEST, t));
