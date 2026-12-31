import type {
  Corner,
  HarbourAirship,
  HarbourBridge,
  HarbourCrane,
  HarbourLift,
  HarbourLifts,
  HarbourTrain,
  MachineId,
} from '@fishly/content';
import type { Pose } from './sail.ts';

/**
 * What moves in Burnishaw, the machine harbour (task 5.138). The trains, the lifts, the crane and
 * the airships go by the clock alone: from the same second everybody works out the same place, and
 * no message is needed for them. The bridge and the machines are the room's, and pages are told.
 */

const turnInto = (value: number, whole: number): number => ((value % whole) + whole) % whole;
/** From 0 to 1, gently at both ends. */
const eased = (share: number): number => {
  const t = Math.max(0, Math.min(1, share));
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- the railway

interface Ride {
  /** Metres along the rails where it begins, and how many it goes. */
  from: number;
  long: number;
  /** Seconds after the first stop at which a train stands where it begins, and for how long, and how long it goes. */
  at: number;
  stands: number;
  goes: number;
  stop: string;
  next: string;
}

/** Where a train is, and how it goes on. */
export interface TrainNow {
  /** Metres along the rails of the middle between its carriages. */
  s: number;
  /** The stop it stands at. */
  stop?: string;
  /** The stop it comes to next, and seconds until it stands there; at a stop, until it leaves. */
  next: string;
  seconds: number;
}

/** The rails, and the timetable on them. */
export class Railway {
  readonly rules: HarbourTrain;
  readonly long: number;
  private readonly marks: readonly number[];
  private readonly rides: readonly Ride[];

  constructor(rules: HarbourTrain) {
    this.rules = rules;
    const marks = [0];
    rules.rails.forEach(([ax, az], i) => {
      const [bx, bz] = this.corner(i + 1);
      marks.push((marks[i] ?? 0) + Math.hypot(bx - ax, bz - az));
    });
    this.marks = marks;
    this.long = marks.at(-1) ?? 0;
    const spots = rules.stops.map(({ id, x, z }) => ({ id, s: this.nearest(x, z) }));
    const legs = spots.map(({ id, s }, i) => {
      const next = spots[(i + 1) % spots.length] ?? { id, s };
      const long = turnInto(next.s - s, this.long) || this.long;
      // Up to its speed and down from it takes as long again as going that far would.
      return {
        from: s,
        long,
        stop: id,
        next: next.id,
        goes: long / rules.speed + rules.speed / rules.gathers,
      };
    });
    const stands = (rules.round - legs.reduce((sum, { goes }) => sum + goes, 0)) / legs.length;
    let at = 0;
    this.rides = legs.map((leg) => {
      const ride = { ...leg, at, stands };
      at += stands + leg.goes;
      return ride;
    });
  }

  private corner(i: number): Corner {
    const { rails } = this.rules;
    return rails[i % rails.length] ?? [0, 0];
  }

  /** Metres along the rails of the spot on them that is nearest. */
  private nearest(x: number, z: number): number {
    let best = 0;
    let least = Number.POSITIVE_INFINITY;
    this.rules.rails.forEach(([ax, az], i) => {
      const [bx, bz] = this.corner(i + 1);
      const [dx, dz] = [bx - ax, bz - az];
      const long = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / long));
      const away = Math.hypot(ax + dx * t - x, az + dz * t - z);
      if (away >= least) return;
      least = away;
      best = (this.marks[i] ?? 0) + Math.sqrt(long) * t;
    });
    return best;
  }

  /** The spot so many metres along the rails. */
  spot(s: number): { x: number; z: number } {
    const way = turnInto(s, this.long);
    let [low, high] = [0, this.marks.length - 1];
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if ((this.marks[middle] ?? 0) <= way) low = middle;
      else high = middle;
    }
    const [ax, az] = this.corner(low);
    const [bx, bz] = this.corner(low + 1);
    const from = this.marks[low] ?? 0;
    const t = (way - from) / ((this.marks[low + 1] ?? from) - from || 1);
    return { x: ax + (bx - ax) * t, z: az + (bz - az) * t };
  }

  /** A car whose middle is so far along: it lies on the rails with its two axles, so it turns gently. */
  pose(s: number, axle = 1.5): Pose {
    const [back, front] = [this.spot(s - axle), this.spot(s + axle)];
    return {
      x: (back.x + front.x) / 2,
      z: (back.z + front.z) / 2,
      facing: Math.atan2(front.x - back.x, front.z - back.z),
    };
  }

  /** Seconds after the first stop at which a train comes to one. */
  comesTo(stop: string): number {
    return this.rides.find((ride) => ride.stop === stop)?.at ?? 0;
  }

  /** For how long one stands. */
  get stands(): number {
    return this.rides[0]?.stands ?? 0;
  }

  train(clock: number, train: number): TrainNow {
    const { round, trains, speed, gathers } = this.rules;
    const at = turnInto(clock + (train * round) / trains, round);
    const ride = [...this.rides].reverse().find((one) => at >= one.at) ?? this.rides[0];
    if (!ride) return { s: 0, next: '', seconds: 0 };
    const gone = at - ride.at - ride.stands;
    if (gone < 0) return { s: ride.from, stop: ride.stop, next: ride.next, seconds: -gone };
    // It gathers way, goes on, and slows as it gathered.
    const ramp = speed / gathers;
    const left = ride.goes - gone;
    const [first, last] = [Math.min(gone, ramp), Math.min(left, ramp)];
    const metres =
      gone <= left
        ? (gathers * first * first) / 2 + speed * Math.max(0, gone - ramp)
        : ride.long - (gathers * last * last) / 2 - speed * Math.max(0, left - ramp);
    return { s: ride.from + metres, next: ride.next, seconds: left };
  }

  /** Metres along the rails of a carriage of a train that is so far along; -1 is its engine. */
  carriage(s: number, carriage: number): number {
    const { coupled, carriages } = this.rules;
    return s - (carriage - (carriages - 1) / 2) * coupled;
  }

  /** Where each train is, from the next to come to a stop on. */
  nextAt(clock: number, stop: string): { train: number; seconds: number; stands: boolean } {
    const { round, trains } = this.rules;
    const { stands } = this;
    const each = Array.from({ length: trains }, (_, train) => {
      const after = turnInto(this.comesTo(stop) - clock - (train * round) / trains, round);
      const isHere = after > round - stands;
      return { train, stands: isHere, seconds: isHere ? after - (round - stands) : after };
    });
    return (
      each.find((one) => one.stands) ??
      each.sort((a, b) => a.seconds - b.seconds)[0] ?? { train: 0, stands: false, seconds: 0 }
    );
  }
}

// ---------------------------------------------------------------- the lifts

export interface LiftNow {
  /** 0 below and 1 above. */
  up: number;
  /** Where it stands, if it does. */
  at?: 'low' | 'high';
  /** The end it goes to next, or is on its way to. */
  to: 'low' | 'high';
  /** Seconds until it leaves, or stands. */
  seconds: number;
}

export function liftAt(
  { stands, travels }: Pick<HarbourLifts, 'stands' | 'travels'>,
  lift: Pick<HarbourLift, 'ahead'>,
  clock: number,
): LiftNow {
  const half = stands + travels;
  const time = turnInto(clock + lift.ahead, half * 2);
  const isBack = time >= half;
  const gone = time - (isBack ? half : 0);
  const [from, to] = isBack ? (['high', 'low'] as const) : (['low', 'high'] as const);
  if (gone < stands) return { up: isBack ? 1 : 0, at: from, to, seconds: stands - gone };
  const share = eased((gone - stands) / travels);
  return { up: isBack ? 1 - share : share, to, seconds: half - gone };
}

/** Seconds until a lift stands at one of its ends; 0 while it does. */
export function liftIn(
  rules: HarbourLifts,
  lift: HarbourLift,
  clock: number,
  end: 'low' | 'high',
): number {
  const now = liftAt(rules, lift, clock);
  if (now.at === end) return 0;
  if (now.at) return now.seconds + rules.travels;
  return now.to === end ? now.seconds : now.seconds + rules.stands + rules.travels;
}

// ---------------------------------------------------------------- the crane

export interface CraneNow {
  /** Which way it points, in degrees from +z towards +x. */
  turn: number;
  /** How high over the sea the ship's middle hangs from the hook, or would. */
  hook: number;
  ship: { x: number; y: number; z: number; turn: number; on: 'water' | 'hook' | 'cradle' };
}

/** The way there of its round, as shares: it lowers its hook, makes fast, lifts, swings, sets down, lets go, rises, and swings on empty. */
const CRANE_STEPS = {
  lowers: 0.11,
  holds: 0.17,
  lifts: 0.35,
  swings: 0.61,
  sets: 0.79,
  lets: 0.85,
} as const;

export function craneAt(rules: HarbourCrane, clock: number): CraneNow {
  const { round, berth, cradle, floats, stood, swung, reach } = rules;
  const time = turnInto(clock, round) / (round / 2);
  const isBack = time >= 1;
  const t = isBack ? time - 1 : time;
  const [from, to] = isBack ? [cradle, berth] : [berth, cradle];
  const [low, end] = isBack ? [stood, floats] : [floats, stood];
  const { lowers, holds, lifts, swings, sets, lets } = CRANE_STEPS;
  const share = (a: number, b: number) => eased((t - a) / (b - a));
  const spot = (turn: number) => {
    const a = (turn * Math.PI) / 180;
    const [afloat, stood] = rules.lies;
    const way = afloat + ((stood - afloat) * (turn - berth)) / (cradle - berth);
    return { x: rules.x + Math.sin(a) * reach, z: rules.z + Math.cos(a) * reach, turn: way };
  };
  const at = (turn: number, y: number, on: CraneNow['ship']['on']) => ({ ...spot(turn), y, on });
  const [start, rest] = isBack ? (['cradle', 'water'] as const) : (['water', 'cradle'] as const);
  if (t < holds) {
    return {
      turn: from,
      hook: swung + (low - swung) * share(0, lowers),
      ship: at(from, low, start),
    };
  }
  if (t < sets) {
    const turn = from + (to - from) * share(lifts, swings);
    const y =
      t < lifts
        ? low + (swung - low) * share(holds, lifts)
        : swung + (end - swung) * share(swings, sets);
    return { turn, hook: y, ship: at(turn, y, 'hook') };
  }
  return { turn: to, hook: end + (swung - end) * share(lets, 1), ship: at(to, end, rest) };
}

// ---------------------------------------------------------------- the airships

export function airshipAt(
  { x, z, wide, deep, y, round, from }: HarbourAirship,
  clock: number,
): Pose & { y: number } {
  const a = (clock / round + from) * Math.PI * 2;
  const way = round < 0 ? -1 : 1;
  return {
    x: x + Math.cos(a) * wide,
    y: y + Math.sin(a * 3) * 1.2,
    z: z + Math.sin(a) * deep,
    facing: Math.atan2(-Math.sin(a) * wide * way, Math.cos(a) * deep * way),
  };
}

// ---------------------------------------------------------------- the bridge

/** `rings`: its bell, while those on it step off. Whoever has not by then is walked to its end. */
export type BridgePhase = 'down' | 'rings' | 'rises' | 'up' | 'lowers';

/** A boat near the bridge, as that sees it. */
export interface BridgeBoat extends Pose {
  length: number;
  /** It goes under the bridge while that is down. */
  isLow: boolean;
  /** Seconds that it has lain still, and whether anybody is aboard. */
  still: number;
  crewed: boolean;
}

const RADIUS_SLACK = 1.5;
/** Whether any of a boat is under the bridge, or so near it that it could be in a moment. */
export function isUnder(rules: HarbourBridge, boat: BridgeBoat, more = 0): boolean {
  const along = boat.length / 2;
  const reachX = Math.abs(Math.sin(boat.facing)) * along + RADIUS_SLACK + more;
  const reachZ = Math.abs(Math.cos(boat.facing)) * along + RADIUS_SLACK + more;
  return (
    Math.abs(boat.x - rules.x) < rules.long / 2 + reachX &&
    Math.abs(boat.z - rules.z) < rules.half + reachZ
  );
}

/** Whether the bridge rises for a boat: it has a mast and somebody aboard, it is near, and it does not only lie there. */
export function hearsOf(rules: HarbourBridge, boat: BridgeBoat): boolean {
  const { along, aside } = rules.hears;
  return (
    !boat.isLow &&
    boat.crewed &&
    boat.still < rules.waits &&
    Math.abs(boat.x - rules.x) < aside &&
    Math.abs(boat.z - rules.z) < along
  );
}

/**
 * The Courtesy. It rises for whatever has a mast, never with somebody on it, and never comes down
 * on a boat: it waits, and if one slips in under it while it comes down, it goes up again.
 */
export class Courtesy {
  readonly rules: HarbourBridge;
  phase: BridgePhase = 'down';
  /** The second that this phase began. */
  since = 0;

  constructor(rules: HarbourBridge) {
    this.rules = rules;
  }

  /** Whether it is walked on: while its bell rings, too, so that whoever is on it gets off. */
  get isOpen(): boolean {
    return this.phase === 'down' || this.phase === 'rings';
  }

  /** Whether masts go through. */
  get isRaised(): boolean {
    return this.phase === 'up';
  }

  private turn(phase: BridgePhase, clock: number): true {
    this.phase = phase;
    this.since = clock;
    return true;
  }

  /** One moment. `isClear`: nobody stands on it. Says whether it went on to something else. */
  step(clock: number, boats: readonly BridgeBoat[], isClear: boolean): boolean {
    const { rings, moves, stays } = this.rules;
    const gone = clock - this.since;
    const isMet = boats.some((boat) => !boat.isLow && isUnder(this.rules, boat, 1));
    const isWanted = boats.some((boat) => hearsOf(this.rules, boat));
    switch (this.phase) {
      case 'down':
        return (isWanted || isMet) && this.turn('rings', clock);
      case 'rings':
        return gone >= rings && isClear && this.turn('rises', clock);
      case 'rises':
        return gone >= moves && this.turn('up', clock);
      case 'up':
        // While it is up nothing at all may be under it when it starts to come down.
        if (gone < stays || isWanted || boats.some((boat) => isUnder(this.rules, boat, 1))) {
          return false;
        }
        return this.turn('lowers', clock);
      case 'lowers':
        if (isMet) {
          // It goes back up from as far as it had come.
          this.phase = 'rises';
          this.since = clock - Math.max(0, moves - gone);
          return true;
        }
        return gone >= moves && this.turn('down', clock);
    }
  }
}

/** How far up it is, from 0 to 1. */
export function raisedBy(rules: HarbourBridge, phase: BridgePhase, gone: number): number {
  if (phase === 'up') return 1;
  if (phase === 'rises') return eased(gone / rules.moves);
  return phase === 'lowers' ? 1 - eased(gone / rules.moves) : 0;
}

// ---------------------------------------------------------------- messages

export type HarbourMessage =
  | {
      type: 'now';
      /** The room's clock, in seconds. */
      clock: number;
      bridge: { phase: BridgePhase; since: number };
      /** Until when each machine is awake, for those that are. */
      machines: Partial<Record<MachineId, number>>;
    }
  | { type: 'aboard'; id: string }
  | { type: 'off'; at: string }
  | { type: 'queued'; on: boolean }
  | { type: 'machine'; id: MachineId; awake: boolean }
  | { type: 'refused'; problem: HarbourProblem }
  /** An airship lets a parcel down for them: which one, and where it comes down. */
  | { type: 'parcel'; airship: number; x: number; z: number };
export type HarbourProblem = 'away' | 'fishing' | 'gone' | 'full' | 'awake' | 'bridge';

export type HarbourRequest =
  | { type: 'train'; stop: string }
  | { type: 'lift'; lift: string }
  | { type: 'off' }
  | { type: 'machine'; id: MachineId };

export function readHarbourRequest(raw: unknown): HarbourRequest | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const { type, stop, lift, id } = raw as Record<string, unknown>;
  if (type === 'off') return { type };
  if (type === 'train' && typeof stop === 'string') return { type, stop };
  if (type === 'lift' && typeof lift === 'string') return { type, lift };
  if (type === 'machine' && (id === 'lamps' || id === 'fountains' || id === 'outflow')) {
    return { type, id };
  }
  return undefined;
}

/** The ids of what carries players there, in place of a boat's owner's. */
export const carriageId = (train: number, carriage: number): string => `train-${train}-${carriage}`;
export const liftId = (lift: string): string => `lift-${lift}`;

/** The clock of the harbour: the seconds of the day that it is everywhere. */
export const harbourClock = (milliseconds: number): number => milliseconds / 1000;
