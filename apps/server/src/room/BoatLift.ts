import type { LockRules } from '@fishly/content';
import {
  Lock,
  type LockMessage,
  lockMouthAt,
  lockPose,
  outOfLock,
  type Pose,
  ROOM,
  underTub,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** Seconds in which a page may still speak of where its boat was before the lift had it. */
const LATE = 3;
/** Metres that make a report one from before. */
const OLD = 12;
/** Seconds until somebody who waits is told of it again. */
const TELLS = 12;

export interface BoatLiftHost {
  now: () => number;
  roomAt(x: number, z: number): string | undefined;
  aboardOf(ownerId: string): Seat[];
  /** The boat lies somewhere else at once, with everybody aboard. */
  moved(seat: Seat, place: string): void;
  /** The boat has been moved a little, with everybody aboard. */
  carried(ownerId: string): void;
}

/**
 * The lift of the Overlock, as the room has it: whose boat is in the tub, and who waits at
 * either end (`packages/shared/src/lock.ts`). While it has a boat the room moves that, and
 * nobody sails it, casts from it, boards it or gets off.
 */
export class BoatLift {
  private readonly room: Around;
  private readonly rules: LockRules;
  private readonly host: BoatLiftHost;
  private readonly lock: Lock;
  /** Whoever has a boat at a mouth, and what they were last told of it. */
  private readonly waiting = new Map<string, { why: string; at: number }>();
  /** When a player's boat last came out of it. */
  private readonly outSince = new Map<string, number>();

  constructor(room: Around, rules: LockRules, host: BoatLiftHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.lock = new Lock(rules);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'tub', ...this.lock.view(this.host.now()) });
  }

  left(seat: Seat): void {
    this.waiting.delete(seat.id);
    this.outSince.delete(seat.id);
  }

  /** Whether somebody's boat is in the tub, where it is the lift's and nobody else's. */
  holds(ownerId: string | undefined): boolean {
    return ownerId !== undefined && this.lock.owner === ownerId;
  }

  /** Whether a page still speaks of where its boat was before the lift had it. */
  isOld(ownerId: string, to: Pose): boolean {
    const at = this.room.fleet.of(ownerId)?.at;
    const since = this.host.now() - (this.outSince.get(ownerId) ?? Number.NEGATIVE_INFINITY);
    return at !== undefined && since < LATE && Math.hypot(at.x - to.x, at.z - to.z) > OLD;
  }

  /** Where somebody is put down whose boat goes from under them on the lake. */
  shore({ placed }: Seat): { x: number; z: number } | undefined {
    const { lake, shore } = this.rules;
    return this.host.roomAt(placed.x, placed.z) === lake ? shore : undefined;
  }

  /** A boat has sailed: with its bow in a mouth the tub takes it, or comes for it. Says whether it has it now. */
  sailed(seat: Seat): boolean {
    const afloat = this.room.fleet.of(seat.id);
    if (!afloat) return false;
    const mouth = lockMouthAt(this.rules, afloat.boat, afloat.at);
    if (mouth === undefined) {
      this.waiting.delete(seat.id);
      // Past the mouth and not taken: out again, before the tub comes down on it.
      if (!underTub(this.rules, afloat.boat, afloat.at)) return false;
      this.sendBack(seat);
      return true;
    }
    return this.ask(seat, mouth);
  }

  private ask(seat: Seat, mouth: 0 | 1): boolean {
    const afloat = this.room.fleet.of(seat.id);
    if (!afloat) return false;
    const aboard = this.host.aboardOf(seat.id);
    if (aboard.some(({ host }) => host.busy)) return this.waits(seat, 'fishing');
    const now = this.host.now();
    const before = this.lock.ride;
    const answer = this.lock.asks(seat.id, mouth, afloat.at, now);
    if (this.lock.ride !== before) this.show();
    if (answer !== 'taken') return this.waits(seat, answer);
    this.waiting.delete(seat.id);
    for (const one of aboard) {
      one.host.pullIn('The lift has the boat.');
      this.tell(one, { type: 'taken', way: mouth === 0 ? 'up' : 'down' });
    }
    if (mouth === 1) {
      const { at } = lockPose(this.rules, afloat.boat, { kind: 'down', from: afloat.at }, 0);
      this.put(seat, at);
    }
    this.carry();
    return true;
  }

  private waits(seat: Seat, why: 'comes' | 'busy' | 'fishing'): false {
    const now = this.host.now();
    const last = this.waiting.get(seat.id);
    if (last?.why === why && now - last.at < TELLS) return false;
    this.waiting.set(seat.id, { why, at: now });
    this.tell(seat, { type: 'waits', why });
    return false;
  }

  private sendBack(seat: Seat): void {
    const afloat = this.room.fleet.of(seat.id);
    if (afloat) this.put(seat, outOfLock(this.rules, afloat.boat, 0));
    this.waits(seat, 'busy');
  }

  private put(seat: Seat, to: Pose): void {
    this.room.fleet.carry(seat.id, to, performance.now());
    this.outSince.set(seat.id, this.host.now());
    this.host.moved(seat, this.rules.place);
  }

  /** Five times a second: the tub goes on, and the boat in it; and whoever waits is asked again. */
  tick(): void {
    const { ride } = this.lock;
    if (this.lock.tick(this.host.now())) {
      this.show();
      if (ride && ride.kind !== 'comes') this.letOut(ride.owner, ride.kind);
    }
    this.carry();
    for (const id of [...this.waiting.keys()]) {
      const seat = this.room.seat(id);
      const afloat = this.room.fleet.of(id);
      const mouth = afloat && lockMouthAt(this.rules, afloat.boat, afloat.at);
      if (!seat || mouth === undefined || seat.aboard?.ownerId !== id) this.waiting.delete(id);
      else this.ask(seat, mouth);
    }
  }

  /** Moves the boat in the tub to where that is now. */
  private carry(): void {
    const { ride } = this.lock;
    const { fleet } = this.room;
    if (!ride || ride.kind === 'comes') return;
    const afloat = fleet.of(ride.owner);
    if (!afloat) return;
    const { at } = lockPose(this.rules, afloat.boat, ride, this.host.now() - ride.since);
    // Under way for as long as it hangs there, so that nobody casts from it.
    fleet.carry(ride.owner, at, performance.now());
    afloat.movedAt = performance.now();
    this.host.carried(ride.owner);
  }

  private letOut(owner: string, kind: 'up' | 'down'): void {
    const seat = this.room.seat(owner);
    const afloat = this.room.fleet.of(owner);
    if (!seat || !afloat) return;
    this.put(seat, outOfLock(this.rules, afloat.boat, kind === 'up' ? 1 : 0));
    for (const one of this.host.aboardOf(owner)) {
      this.tell(one, { type: 'out', at: kind === 'up' ? 'lake' : 'sea' });
    }
  }

  private show(): void {
    for (const seat of this.room.seats()) this.greet(seat);
  }

  private tell(seat: Seat, message: LockMessage): void {
    this.room.send(seat, ROOM.lock, message);
  }
}
