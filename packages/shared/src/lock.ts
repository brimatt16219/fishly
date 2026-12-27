import type { GateSide, LockRules } from '@fishly/content';
import { oneTurn, type Pose, toSea } from './sail.ts';

/**
 * The lift of the Overlock (`packages/content/src/overlock.ts`): a tub that takes one boat
 * at a time, with whoever is aboard, up to the lake or down to the sea. The room decides
 * whose turn it is and where the boat is; a page draws the tub from the same state.
 */

/** A bow that points this much of the way into a mouth goes in. */
const HEADS = 0.35;

/** What the tub does: it carries somebody's boat, from where that lay as it was taken, or comes empty for the next. */
type Doing = { kind: 'up' | 'down'; owner: string; from: Pose } | { kind: 'comes'; to: 0 | 1 };

/** With when it began, in seconds on the room's clock. */
export type LockRide = Doing & { since: number };

/** As pages are told of it, with how many seconds ago it began. */
export interface LockView {
  /** Where the tub is, or was as its ride began: 0 is on the sea. */
  level: 0 | 1;
  ride?: Doing & { ago: number };
}

export type LockMessage =
  | ({ type: 'tub' } & LockView)
  /** The boat they are aboard was taken in, or has come out at an end. */
  | { type: 'taken'; way: 'up' | 'down' }
  | { type: 'out'; at: 'lake' | 'sea' }
  /** Why the tub does not take their boat now. */
  | { type: 'waits'; why: 'comes' | 'busy' | 'fishing' };

type Hull = { length: number };

const heading = ({ way }: GateSide) => (way / 180) * Math.PI;

/** Metres that a bow may go on past the mouth on the lake. */
const NOTCH = 4;

/** Which mouth a boat has put its bow into: 0 is that on the sea. */
export function lockMouthAt(
  rules: Pick<LockRules, 'foot' | 'top' | 'reach'>,
  { length }: Hull,
  at: Pose,
): 0 | 1 | undefined {
  const bow = toSea(at, 0, length / 2);
  for (const [level, mouth] of [rules.foot, rules.top].entries()) {
    const [x, z] = [bow.x - mouth.x, bow.z - mouth.z];
    const [sin, cos] = [Math.sin(heading(mouth)), Math.cos(heading(mouth))];
    const into = x * sin + z * cos;
    // The notch in the brink is deeper than the reach, and whoever waits in it waits at the mouth.
    if (into < -rules.reach || into > rules.reach + (level === 1 ? NOTCH : 0)) continue;
    if (Math.abs(x * cos - z * sin) > rules.reach) continue;
    if (Math.cos(at.facing - heading(mouth)) > HEADS) return level === 0 ? 0 : 1;
  }
  return undefined;
}

/** Where a boat lies that has come out of a mouth: whole, with its bow away from it. */
export function outOfLock(
  rules: Pick<LockRules, 'clear' | 'foot' | 'top'>,
  hull: Hull,
  level: 0 | 1,
): Pose {
  const mouth = level === 0 ? rules.foot : rules.top;
  const turn = heading(mouth);
  const back = hull.length / 2 + rules.clear;
  return {
    x: mouth.x - Math.sin(turn) * back,
    z: mouth.z - Math.cos(turn) * back,
    facing: oneTurn(turn + Math.PI),
  };
}

/** Whether a boat lies in the way of the tub on the sea, in the notch where nobody but it belongs. */
export function underTub({ tub }: Pick<LockRules, 'tub'>, { length }: Hull, at: Pose): boolean {
  const bow = toSea(at, 0, length / 2);
  return Math.abs(bow.x - tub.x) < tub.wide / 2 && Math.abs(bow.z - tub.z) < tub.long / 2 - 1.5;
}

const ease = (t: number): number => {
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
};

/** Where a boat in the tub lies, and how high over the sea; and whether its ride is at an end. */
export function lockPose(
  rules: LockRules,
  hull: Hull,
  ride: { kind: 'up' | 'down'; from: Pose },
  seconds: number,
): { at: Pose; high: number; done: boolean } {
  const { tub, draws, lifts, high } = rules;
  const { from, kind } = ride;
  const done = seconds >= draws + lifts;
  if (kind === 'up') {
    const t = ease(seconds / draws);
    const turn = oneTurn(heading(rules.foot) - from.facing);
    const at = {
      x: from.x + (tub.x - from.x) * t,
      z: from.z + (tub.z - from.z) * t,
      facing: oneTurn(from.facing + turn * t),
    };
    return { at, high: high * ease((seconds - draws) / lifts), done };
  }
  const out = outOfLock(rules, hull, 0);
  const t = ease((seconds - lifts) / draws);
  const at = { x: tub.x, z: tub.z + (out.z - tub.z) * t, facing: out.facing };
  return { at, high: high * (1 - ease(seconds / lifts)), done };
}

/** How high the tub hangs over the sea. */
export function tubHigh(rules: LockRules, { level, ride }: LockView): number {
  const { high, comes, draws, lifts } = rules;
  if (!ride) return level * high;
  if (ride.kind === 'comes') {
    const t = ease(ride.ago / comes);
    return high * (ride.to === 1 ? t : 1 - t);
  }
  if (ride.kind === 'up') return high * ease((ride.ago - draws) / lifts);
  return high * (1 - ease(ride.ago / lifts));
}

/** The state of the lift, which one room keeps. */
export class Lock {
  level: 0 | 1 = 0;
  ride: LockRide | undefined;
  private readonly rules: LockRules;
  /** Since when it has been empty at the top. */
  private emptySince = 0;

  constructor(rules: LockRules) {
    this.rules = rules;
  }

  /** Somebody's boat is at a mouth. Says what comes of it. */
  asks(owner: string, mouth: 0 | 1, from: Pose, now: number): 'taken' | 'comes' | 'busy' {
    const { ride } = this;
    if (ride) return ride.kind === 'comes' && ride.to === mouth ? 'comes' : 'busy';
    if (this.level !== mouth) {
      this.ride = { kind: 'comes', to: mouth, since: now };
      return 'comes';
    }
    this.ride = { kind: mouth === 0 ? 'up' : 'down', owner, from, since: now };
    return 'taken';
  }

  /** Whose boat is in it. */
  get owner(): string | undefined {
    return this.ride && 'owner' in this.ride ? this.ride.owner : undefined;
  }

  /** Time passes. Says whether anything about it has changed. */
  tick(now: number): boolean {
    const { ride } = this;
    if (!ride) {
      if (this.level === 0 || now - this.emptySince < this.rules.rests) return false;
      this.ride = { kind: 'comes', to: 0, since: now };
      return true;
    }
    const { comes, draws, lifts } = this.rules;
    const long = ride.kind === 'comes' ? comes : draws + lifts;
    if (now - ride.since < long) return false;
    this.level = ride.kind === 'comes' ? ride.to : ride.kind === 'up' ? 1 : 0;
    this.ride = undefined;
    this.emptySince = now;
    return true;
  }

  /** As pages are told of it. */
  view(now: number): LockView {
    const { level, ride } = this;
    if (!ride) return { level };
    const { since, ...rest } = ride;
    return { level, ride: { ...rest, ago: Math.round((now - since) * 100) / 100 } };
  }
}
