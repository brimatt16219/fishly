import type { Boat, PoolRules, WhirlRules } from '@fishly/content';
import { createRandom, type Random } from '../random.ts';
import {
  EMPTY_WATER,
  oneTurn,
  type Pose,
  type Sailing,
  type Steer,
  sail,
  type Waters,
} from '../sail.ts';
import { believed, Course, onStretch, type Stretch, Trail } from './course.ts';

/** A whirlpool wanders, or closes because it has no way round somebody who lies still. */
export type PoolStretch = Stretch<'wanders' | 'closes'>;

/** What a whirlpool is to a boat this far from its middle, from the farthest in. */
export type Ring = 'none' | 'heard' | 'near' | 'curl' | 'pull' | 'black';

export function ringAt(rules: WhirlRules, pool: PoolRules, far: number): Ring {
  if (far < pool.black) return 'black';
  if (far < pool.pull) return 'pull';
  if (far < pool.curl) return 'curl';
  if (far < rules.blinks) return 'near';
  return far < rules.heard ? 'heard' : 'none';
}

/**
 * The speed that a boat has so far from the middle, by which the water's own
 * goes as well: the water grows heavier from the outer ring to where it draws in.
 */
export function ownSpeed(rules: WhirlRules, pool: PoolRules, boat: Boat, far: number): number {
  const share = shared((pool.curl - far) / (pool.curl - pool.pull));
  return Math.min(boat.speed, rules.heavy + (rules.heaviest - rules.heavy) * share);
}

const shared = (value: number): number => Math.max(0, Math.min(1, value));

/**
 * How the water moves at a spot, `x` and `z` from the middle, in metres a
 * second, and how fast it turns whatever lies in it. Everything goes by the
 * boat's own speed, so that a slow one is as safe as a quick one and has more
 * time. Outside the black ring the water never draws in as fast as the boat
 * can sail: whoever points straight out gets out.
 */
export function flowAt(
  rules: WhirlRules,
  pool: PoolRules,
  boat: Boat,
  x: number,
  z: number,
  holdsOn = false,
): { x: number; z: number; turn: number; inward: number } {
  const far = Math.max(0.5, Math.hypot(x, z));
  if (far >= pool.curl) return { x: 0, z: 0, turn: 0, inward: 0 };
  const own = ownSpeed(rules, pool, boat, far);
  const half = (pool.curl + pool.pull) / 2;
  // Never more than a turn in five seconds or so, however near the middle.
  const round = Math.min(
    far * 1.3,
    own * pool.round * shared((pool.curl - far) / (pool.curl - half)),
  );
  let inward = own * pool.inward * shared((pool.pull - far) / (pool.pull - pool.black));
  if (far < pool.pull && holdsOn) inward += own * rules.holdOn;
  // From here there is no way back.
  if (far < pool.black) inward = Math.max(inward, own * 1.4 + 1);
  inward = Math.min(inward, far * 2);
  return {
    x: (z / far) * round - (x / far) * inward,
    z: (-x / far) * round - (z / far) * inward,
    turn: round / far,
    inward,
  };
}

/** How fast heavy water takes off what a boat has too much, in metres a second each second. */
const HEAVES = 5;

/**
 * One moment of sailing in the water of a whirlpool whose middle is at `mid`.
 * The boat sails as ever, in water that goes along: it is carried round and
 * in, and turned as it goes round, so that a bow that points out stays so.
 */
export function swirled(
  rules: WhirlRules,
  pool: PoolRules,
  mid: { x: number; z: number },
  boat: Boat,
  at: Sailing,
  steer: Steer,
  seconds: number,
  sea: Waters = EMPTY_WATER,
  holdsOn = false,
): Sailing {
  const x = at.x - mid.x;
  const z = at.z - mid.z;
  const far = Math.hypot(x, z);
  if (far >= pool.curl) return sail(boat, at, steer, seconds, sea);
  const own = ownSpeed(rules, pool, boat, far);
  const going = Math.hypot(at.vx, at.vz);
  const kept = going > own ? Math.max(own, going - HEAVES * seconds) / going : 1;
  // The turning water helps the wheel round, or a large boat would never come about in time.
  const heavy = {
    ...boat,
    speed: own,
    turn: Math.max(boat.turn, rules.wheel),
    gather: Math.min(boat.gather, rules.gathers),
  };
  const next = sail(heavy, { ...at, vx: at.vx * kept, vz: at.vz * kept }, steer, seconds, sea);
  const flow = flowAt(rules, pool, boat, x, z, holdsOn);
  const there: Sailing = {
    ...next,
    x: next.x + flow.x * seconds,
    z: next.z + flow.z * seconds,
    facing: oneTurn(next.facing + flow.turn * seconds),
  };
  const [vx, vz] = [next.vx, next.vz];
  // What it makes through the water turns with it.
  const cos = Math.cos(flow.turn * seconds);
  const sin = Math.sin(flow.turn * seconds);
  there.vx = vx * cos + vz * sin;
  there.vz = vz * cos - vx * sin;
  return sea.allows(boat, next, there) ? there : next;
}

/** Which way is out for a boat, as an angle its bow should have. */
export const wayOut = (at: Pose, mid: { x: number; z: number }): number =>
  Math.atan2(at.x - mid.x, at.z - mid.z);

/**
 * A boat on its way down, so many seconds after the black ring took it: round
 * and round and inward, quicker and quicker, and under.
 */
export function goesDown(
  rules: WhirlRules,
  from: Pose,
  mid: { x: number; z: number },
  seconds: number,
): Pose & { depth: number } {
  const share = shared(seconds / rules.sinks);
  const quicker = share * share;
  const angle =
    Math.atan2(from.x, from.z) + rules.turns * Math.PI * 2 * (share * 0.45 + quicker * 0.55);
  const far = Math.hypot(from.x, from.z) * (1 - share) ** 0.7;
  return {
    x: mid.x + Math.sin(angle) * far,
    z: mid.z + Math.cos(angle) * far,
    // Along the way it is carried, and a little inward.
    facing: oneTurn(angle + Math.PI / 2 + share * 0.5),
    depth: share ** 3 * 5 + Math.max(0, seconds - rules.sinks) * 4,
  };
}

/** A boat as the whirlpool knows it. */
interface PoolBoat {
  id: string;
  boat: Boat;
  trail: Trail;
  /** When it last moved by itself, somebody aboard last touched anything, and its page was last heard. */
  movedAt: number;
  touchedAt: number;
  heardAt: number;
  isIn: boolean;
}

export type PoolEvent =
  | { type: 'drifts'; stretches: PoolStretch[] }
  | { type: 'free'; boats: string[] }
  | { type: 'taken'; boat: string; at: number; from: Pose }
  | { type: 'out'; boat: string };

/** A boat that has not moved for so long lies at anchor, and so does one that fishes. */
const ANCHORED = 1.5;
/** Slower than this over the sea it does not move, in metres a second. */
const STILL = 0.4;

/**
 * A whirlpool as the room keeps it. It wanders by itself, keeps well away from
 * landings and from every boat that lies still, and never takes a boat that
 * did not sail into it, nor one with nobody's hand on it.
 */
export class Whirlpool {
  readonly course = new Course<'wanders' | 'closes'>();
  readonly rules: WhirlRules;
  readonly pool: PoolRules;
  private readonly home: { x: number; z: number };
  private readonly landings: readonly { x: number; z: number }[];
  private readonly random: Random;
  private readonly boats = new Map<string, PoolBoat>();
  private readonly free = new Set<string>();
  private readonly down = new Map<string, { at: number; from: Pose }>();
  private heading: number;

  constructor(
    rules: WhirlRules,
    pool: PoolRules,
    home: { x: number; z: number },
    landings: readonly { x: number; z: number }[],
    seed: number,
    now: number,
  ) {
    this.rules = rules;
    this.pool = pool;
    this.home = home;
    this.landings = landings;
    this.random = createRandom(seed);
    this.heading = this.random() * Math.PI * 2;
    this.course.add(this.toward(home, now, 0.5, this.heading, 0));
  }

  join(id: string, boat: Boat, at: Pose, now: number): void {
    const trail = new Trail();
    trail.push(now, at);
    this.free.delete(id);
    this.down.delete(id);
    const never = Number.NEGATIVE_INFINITY;
    this.boats.set(id, {
      id,
      boat,
      trail,
      movedAt: never,
      touchedAt: now,
      heardAt: now,
      isIn: false,
    });
  }

  leave(id: string): void {
    this.boats.delete(id);
    this.free.delete(id);
    this.down.delete(id);
  }

  /** A page still speaks, and somebody there last touched something `idle` seconds ago. */
  heard(id: string, idle: number, now: number): void {
    const boat = this.boats.get(id);
    if (!boat) return;
    boat.heardAt = now;
    boat.touchedAt = Math.max(boat.touchedAt, now - Math.max(0, idle));
  }

  /** Where a boat was at `t`. Past the black ring it goes down, whatever its page says after that. */
  sailed(id: string, at: Pose, t: number, now: number): PoolEvent | undefined {
    const boat = this.boats.get(id);
    if (!boat || this.down.has(id)) return undefined;
    const then = believed(t, now);
    const before = boat.trail.at(then - 0.5);
    boat.trail.push(then, at);
    if (before && Math.hypot(at.x - before.x, at.z - before.z) > STILL * 0.5) boat.movedAt = now;
    const mid = this.course.at(then);
    if (!mid) return undefined;
    const far = Math.hypot(at.x - mid.x, at.z - mid.z);
    if (far >= this.pool.black - 0.3 || this.free.has(id)) return undefined;
    const from = { x: at.x - mid.x, z: at.z - mid.z, facing: at.facing };
    this.down.set(id, { at: now, from });
    return { type: 'taken', boat: id, at: now, from };
  }

  isDown(id: string): boolean {
    return this.down.has(id);
  }

  isFree(id: string): boolean {
    return this.free.has(id);
  }

  get freed(): string[] {
    return [...this.free];
  }

  /** How the water moves a boat now, for the room to allow it. */
  carries(id: string, at: Pose, now: number): { x: number; z: number } {
    const known = this.boats.get(id);
    const mid = this.course.at(now);
    if (!known || !mid || this.free.has(id)) return { x: 0, z: 0 };
    return flowAt(this.rules, this.pool, known.boat, at.x - mid.x, at.z - mid.z);
  }

  tick(now: number): PoolEvent[] {
    const events: PoolEvent[] = [];
    const changed = this.see(now);
    if (changed) events.push({ type: 'free', boats: this.freed });
    for (const [id, { at }] of [...this.down]) {
      if (now - at < this.rules.after) continue;
      this.down.delete(id);
      events.push({ type: 'out', boat: id });
    }
    const made: PoolStretch[] = [];
    for (;;) {
      const { last } = this.course;
      if (!last || last.from + last.seconds > now + this.rules.notice) break;
      const next = this.next(last, last.from + last.seconds, now);
      this.course.add(next);
      made.push(next);
    }
    if (made.length > 0) events.push({ type: 'drifts', stretches: made });
    return events;
  }

  /** Who it holds and whom it lets be. Says whether that has changed. */
  private see(now: number): boolean {
    const { idle, silent } = this.rules;
    const mid = this.course.at(now);
    let changed = false;
    if (!mid) return false;
    for (const boat of this.boats.values()) {
      const at = boat.trail.last;
      if (!at || this.down.has(boat.id)) continue;
      const far = Math.hypot(at.x - mid.x, at.z - mid.z);
      const isIn = far < this.pool.curl;
      const isLeft = now - boat.touchedAt > idle || now - boat.heardAt > silent;
      // It came over them, rather than they into it.
      const cameOver = isIn && !boat.isIn && this.liesStill(boat, now);
      boat.isIn = isIn;
      const isFree = this.free.has(boat.id);
      if (!isFree && isIn && (isLeft || cameOver)) {
        this.free.add(boat.id);
        changed = true;
      } else if (isFree && far > this.pool.curl + 4) {
        this.free.delete(boat.id);
        changed = true;
      }
    }
    return changed;
  }

  private liesStill(boat: PoolBoat, now: number): boolean {
    return now - boat.movedAt > ANCHORED;
  }

  // ------------------------------------------------------------ its way

  private toward(
    from: { x: number; z: number },
    at: number,
    seconds: number,
    facing: number,
    bend: number,
    kind: PoolStretch['kind'] = 'wanders',
  ): PoolStretch {
    const speed = kind === 'closes' ? 0 : this.rules.wanders;
    const { x, z } = from;
    return { kind, x, z, facing, from: at, seconds, was: speed, speed, bend, vx: 0, vz: 0 };
  }

  private next(last: PoolStretch, from: number, now: number): PoolStretch {
    const at = onStretch(last, from);
    let best: PoolStretch | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      const bend = (this.random() - 0.5) * 0.12;
      const way = this.toward(at, from, this.rules.stretch, at.facing + turn, bend);
      const end = onStretch(way, from + way.seconds);
      const cost = this.costs(end, now) + Math.abs(oneTurn(turn)) * 1.5 + this.random() * 2;
      if (cost >= least) continue;
      least = cost;
      best = way;
    }
    const way = best ?? this.toward(at, from, this.rules.stretch, at.facing, 0);
    const end = onStretch(way, from + way.seconds);
    // Shut in between several who lie still, it goes to nothing rather than over one.
    if (this.nearestKept(end, now) < 0) return { ...way, kind: 'closes', was: 0, speed: 0 };
    return way;
  }

  /** Metres to spare between its outer ring and whatever it keeps off; below nothing when over it. */
  nearestKept({ x, z }: { x: number; z: number }, now: number): number {
    const { curl } = this.pool;
    let least = Number.POSITIVE_INFINITY;
    for (const spot of this.landings) {
      least = Math.min(least, Math.hypot(spot.x - x, spot.z - z) - curl - this.rules.landing);
    }
    for (const boat of this.boats.values()) {
      const at = boat.trail.last;
      if (!at || !this.liesStill(boat, now) || boat.isIn) continue;
      least = Math.min(least, Math.hypot(at.x - x, at.z - z) - curl - 1);
    }
    return least;
  }

  private costs(end: Pose, now: number): number {
    const away = Math.hypot(end.x - this.home.x, end.z - this.home.z);
    const spare = this.nearestKept(end, now) - this.rules.berth;
    return Math.max(0, away - this.rules.roams * 0.7) * 0.8 + Math.max(0, 10 - spare) * 6;
  }
}
