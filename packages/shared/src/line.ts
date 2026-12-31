import type { LineHook, LineId, LineLeg, LineRules } from '@fishly/content';
import type { Chase, ChaseNow, Way } from './chase.ts';
import type { Pose } from './sail.ts';

/**
 * What carries players along a way of its own (`packages/content/src/lines.ts`): the cars
 * of the Ninepenny Line and the rafts of the Long Way Down. The room says how far each has
 * come and whether it goes; a page works out the rest between two of its messages.
 */

/** Seconds of dark while one goes from one room to the next. */
export const LINE_DARK_SECONDS = 0.8;
/** Seconds after the brake is let go in which it does not hold again. */
export const BRAKE_RESTS = 10;

/** How far one of them has come: which leg, and how many metres along it. */
export interface Along {
  leg: number;
  s: number;
}

/** Why one of them stands. */
export type LineStop = 'waits' | 'brake' | 'fish' | 'behind';

/** One car or raft that somebody is on, as pages are told of it. */
export interface LineCar extends Along {
  car: number;
  /** Nothing while it goes. */
  stop?: LineStop;
  /** Seconds until it leaves, while it waits for others. */
  left?: number;
  /** Where it goes at the next fork: 0 is left. */
  lean: 0 | 1;
  /** Something is behind it. */
  chase?: ChaseNow;
}

export type LineRequest =
  /** `quiet`: on one that nothing comes after, even when the river is high. */
  | { type: 'board'; line: LineId; quiet?: true }
  /** Leaning while something is behind, at a time of the chase as the page has it. */
  | { type: 'steer'; way: Way; time: number }
  | { type: 'off' }
  | { type: 'brake'; on: boolean }
  | { type: 'lean'; to: 0 | 1 }
  | { type: 'snatch' };

export type LineProblem = 'away' | 'none' | 'fishing' | 'missed' | 'still' | 'had' | 'worn';

export type LineMessage =
  /** Every car of a line that is out. Those that are not named wait at the start. */
  | { type: 'cars'; line: LineId; cars: LineCar[] }
  /** The player has got on one, and is on it. */
  | { type: 'aboard'; line: LineId; car: number }
  /** They got off, or arrived. */
  | { type: 'off'; line: LineId; arrived: boolean }
  /** They have it: the hook hangs empty for them until the next round. */
  | { type: 'snatched'; hook: string }
  /** The river has risen, or gone down again. */
  | { type: 'river'; high: boolean }
  /** How often this player has been first at the sea. */
  | { type: 'wins'; wins: number }
  /** It has passed them, or they were first, which pays and is counted. */
  | { type: 'raced'; first: false }
  | { type: 'raced'; first: true; coins: number; xp: number; wins: number }
  | { type: 'refused'; problem: LineProblem };

const LINES: readonly LineId[] = [
  'ninepenny-line',
  'long-way-down',
  'pumice-run',
  'glow-cart',
  'glow-raft',
];

/** A request from a browser, or nothing if it is not one. */
export function readLineRequest(value: unknown): LineRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, line, on, to, quiet, way, time } = value as Record<string, unknown>;
  if (type === 'off' || type === 'snatch') return { type };
  if (type === 'brake' && typeof on === 'boolean') return { type, on };
  if (type === 'lean' && (to === 0 || to === 1)) return { type, to };
  if (type === 'steer' && (way === -1 || way === 0 || way === 1)) {
    return typeof time === 'number' && Number.isFinite(time) ? { type, way, time } : undefined;
  }
  const known = LINES.find((id) => id === line);
  if (type === 'board' && known) {
    return { type, line: known, ...(quiet === true && { quiet }) };
  }
  return undefined;
}

/** By which name a car is known as something that one is aboard of. */
export const carId = (line: LineId, car: number): string => `${line}-${car}`;

/** The legs of a line, with how long each is. */
export class LineTrack {
  readonly rules: LineRules;
  /** Metres to each corner of each leg. */
  private readonly marks: readonly (readonly number[])[];
  private readonly indexes: ReadonlyMap<string, number>;

  constructor(rules: LineRules) {
    this.rules = rules;
    this.indexes = new Map(rules.legs.map(({ id }, i) => [id, i]));
    this.marks = rules.legs.map(({ path }) => {
      let far = 0;
      return path.map(([x, z], i) => {
        const [px, pz] = path[i - 1] ?? [x, z];
        far += Math.hypot(x - px, z - pz);
        return far;
      });
    });
  }

  leg(index: number): LineLeg | undefined {
    return this.rules.legs[index];
  }

  indexOf(id: string): number {
    return this.indexes.get(id) ?? -1;
  }

  long(index: number): number {
    return this.marks[index]?.at(-1) ?? 0;
  }

  /** The leg after one, by how they lean where it parts. Nothing after the last. */
  after(index: number, lean: 0 | 1): number | undefined {
    const next = this.rules.legs[index]?.next ?? [];
    const id = next[Math.min(lean, next.length - 1)];
    return id === undefined ? undefined : this.indexOf(id);
  }

  /** Where something lies that has come so far, its bow the way it goes, half of its length each way. */
  at({ leg, s }: Along): Pose {
    const half = this.rules.body.length * 0.35;
    const bow = this.spot(leg, s + half);
    const stern = this.spot(leg, s - half);
    const middle = this.spot(leg, s);
    return { ...middle, facing: Math.atan2(bow.x - stern.x, bow.z - stern.z) };
  }

  /** A spot on a leg, straight on past either of its ends. */
  private spot(leg: number, s: number): { x: number; z: number } {
    const path = this.rules.legs[leg]?.path ?? [];
    const marks = this.marks[leg] ?? [];
    let i = 1;
    while (i < path.length - 1 && (marks[i] ?? 0) < s) i++;
    const [ax, az] = path[i - 1] ?? [0, 0];
    const [bx, bz] = path[i] ?? [ax, az];
    const from = marks[i - 1] ?? 0;
    const long = (marks[i] ?? 0) - from;
    const t = long > 0 ? (s - from) / long : 0;
    return { x: ax + (bx - ax) * t, z: az + (bz - az) * t };
  }

  /**
   * A spot carried along beside the way: as far ahead and to the side of where the car is
   * now as it was of where the car was, so that a line follows the bends.
   */
  carried(from: Along, to: Along, x: number, z: number): { x: number; z: number } {
    const was = this.beside(from.leg, x, z);
    return this.fromBeside(to.leg, was.s + to.s - from.s, was.side);
  }

  /** How far along a leg a spot is, and how far to its left. */
  beside(leg: number, x: number, z: number): { s: number; side: number } {
    const path = this.rules.legs[leg]?.path ?? [];
    const marks = this.marks[leg] ?? [];
    let best = { s: 0, side: 0 };
    let nearest = Number.POSITIVE_INFINITY;
    for (let i = 1; i < path.length; i++) {
      const [ax, az] = path[i - 1] ?? [0, 0];
      const [bx, bz] = path[i] ?? [ax, az];
      const long = (marks[i] ?? 0) - (marks[i - 1] ?? 0);
      if (long <= 0) continue;
      const [ux, uz] = [(bx - ax) / long, (bz - az) / long];
      const along = (x - ax) * ux + (z - az) * uz;
      const low = i === 1 ? Number.NEGATIVE_INFINITY : 0;
      const high = i === path.length - 1 ? Number.POSITIVE_INFINITY : long;
      const t = Math.min(high, Math.max(low, along));
      const away = Math.hypot(ax + ux * t - x, az + uz * t - z);
      if (away >= nearest) continue;
      nearest = away;
      const left = (x - ax) * uz - (z - az) * ux;
      best = { s: (marks[i - 1] ?? 0) + t, side: left < 0 ? -away : away };
    }
    return best;
  }

  private fromBeside(leg: number, s: number, side: number): { x: number; z: number } {
    const { x, z } = this.spot(leg, s);
    const ahead = this.spot(leg, s + 0.4);
    const behind = this.spot(leg, s - 0.4);
    const long = Math.hypot(ahead.x - behind.x, ahead.z - behind.z) || 1;
    const [ux, uz] = [(ahead.x - behind.x) / long, (ahead.z - behind.z) / long];
    return { x: x + uz * side, z: z - ux * side };
  }

  /** What hangs within reach of a car, if anything does. `more` is how much farther it may be. */
  hookBy({ leg, s }: Along, more = 0): LineHook | undefined {
    const { hooks, snatch, legs } = this.rules;
    const id = legs[leg]?.id;
    return hooks.find((hook) => hook.leg === id && Math.abs(hook.at - s) <= snatch + more);
  }

  /** The fork that a car is near enough to for leaning to count, by the names of its sides. */
  forkBy({ leg, s }: Along): readonly [string, string] | undefined {
    const { sides } = this.rules.legs[leg] ?? {};
    return sides && this.long(leg) - s <= (this.rules.leans ?? 0) ? sides : undefined;
  }

  /** Metres from one car to another ahead of it, on its own leg or the one after. */
  gapTo(from: Along & { lean: 0 | 1 }, to: Along): number {
    if (to.leg === from.leg) return to.s >= from.s ? to.s - from.s : Number.POSITIVE_INFINITY;
    if (to.leg !== this.after(from.leg, from.lean)) return Number.POSITIVE_INFINITY;
    return this.long(from.leg) - from.s + to.s;
  }
}

/** One car as it runs. Everything about it that has to be decided is here, and the room keeps it. */
export interface LineRun extends Along {
  car: number;
  lean: 0 | 1;
  /** Seconds, on the room's clock, when it leaves the start. Nothing once it has. */
  leaves?: number;
  /** Since when the brake holds, and until when it does not hold again. */
  braked?: number;
  rests?: number;
  stop?: LineStop;
  /** Something comes after it further on, or is behind it now. */
  isRace?: true;
  chase?: Chase;
}

export const startRun = (rules: Pick<LineRules, 'waits'>, car: number, now: number): LineRun => ({
  car,
  leg: 0,
  s: 0,
  lean: 0,
  leaves: now + rules.waits,
});

export interface LineStep {
  /** It has come into another leg, and the water behind it has ended. */
  turned?: true;
  arrived?: true;
}

/** A car goes on for so many seconds. `fishing`: somebody on it has a fish on. */
export function stepRun(
  track: LineTrack,
  run: LineRun,
  others: readonly LineRun[],
  now: number,
  seconds: number,
  fishing: boolean,
): LineStep {
  const { rules } = track;
  const wasStopped = run.stop;
  delete run.stop;
  if (run.leaves !== undefined) {
    if (now < run.leaves) {
      run.stop = 'waits';
      return {};
    }
    delete run.leaves;
  }
  if (run.braked !== undefined && now - run.braked >= (rules.brake ?? 0)) letGo(run, now);
  // With something behind them nobody stops, and whatever lies ahead has gone into the reeds.
  if (run.chase) delete run.braked;
  else if (fishing) run.stop = 'fish';
  else if (run.braked !== undefined) run.stop = 'brake';
  else if (others.some((one) => one !== run && tooNear(track, run, one, wasStopped))) {
    run.stop = 'behind';
  }
  if (run.stop) return {};
  run.s += speedOf(rules, run.chase) * seconds;
  const long = track.long(run.leg);
  if (run.s < long) return {};
  const next = track.after(run.leg, run.lean);
  if (next === undefined) {
    run.s = long;
    return { arrived: true };
  }
  run.s -= long;
  run.leg = next;
  return { turned: true };
}

/** Metres a second, with something behind it or not. */
export const speedOf = ({ speed, chase }: LineRules, behind: unknown): number =>
  behind && chase ? chase.speed : speed;

/** Once it stands behind another it waits for a little more room, so that it does not shuffle. */
function tooNear(track: LineTrack, run: LineRun, ahead: LineRun, was?: LineStop): boolean {
  const gap = track.rules.gap + (was === 'behind' ? 1.5 : 0);
  // Of two on the very same spot the lower number goes first.
  if (ahead.leg === run.leg && ahead.s === run.s && ahead.car > run.car) return false;
  return track.gapTo(run, ahead) < gap;
}

/** Pulls the brake, if it holds again already. */
export function pullBrake(rules: Pick<LineRules, 'brake'>, run: LineRun, now: number): boolean {
  if (rules.brake === undefined || run.leaves !== undefined) return false;
  if (run.braked !== undefined || now < (run.rests ?? 0)) return false;
  run.braked = now;
  return true;
}

export function letGo(run: LineRun, now: number): void {
  if (run.braked === undefined) return;
  delete run.braked;
  run.rests = now + BRAKE_RESTS;
}

/** A car as pages are told of it. */
export function carOf(run: LineRun, now: number, riders: readonly string[] = []): LineCar {
  const { car, leg, s, lean, stop, leaves, chase } = run;
  return {
    car,
    leg,
    s: Math.round(s * 100) / 100,
    lean,
    ...(stop && { stop }),
    ...(chase && { chase: chase.now(riders) }),
    ...(leaves !== undefined && { left: Math.max(0, Math.round((leaves - now) * 10) / 10) }),
  };
}

/** Where a page has a car, so many seconds after it was told of it: it goes on over the legs by itself. */
export function carThen(track: LineTrack, car: LineCar, seconds: number): Along {
  if (car.stop) return { leg: car.leg, s: car.s };
  let { leg, s } = car;
  s += speedOf(track.rules, car.chase) * seconds;
  for (let long = track.long(leg); s >= long; long = track.long(leg)) {
    const next = track.after(leg, car.lean);
    if (next === undefined) return { leg, s: long };
    s -= long;
    leg = next;
  }
  return { leg, s };
}
