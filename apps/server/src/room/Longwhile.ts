import type { LongwhileRules, QuarterRules, SeaRules, WorksPlatform } from '@fishly/content';
import {
  holeAt,
  holeUnder,
  isHoleOpen,
  isTurned,
  type LongwhileMessage,
  type LongwhileProblem,
  type LongwhileRequest,
  type Pose,
  type Pull,
  placeSky,
  platformAt,
  platformId,
  ROOM,
  readLongwhileRequest,
  seasonsAt,
  thirteenthAt,
  turnedWater,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Carrier } from './Carrier.ts';
import { MovingBack } from './Harbour.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they take hold of, in metres. */
const SLACK = 0.9;
/** Seconds after it has left that a platform is still stepped onto: a page's word was on its way. */
const LATE = 0.6;
/** So long after the quarters moved a fish still counts for the season it was hooked in, in seconds. */
const STILL_COUNTS = 90;

type Spot = { x: number; z: number };

export interface LongwhileHost {
  /** The clock that its platforms go by, in seconds: the same in every room. */
  clock(): number;
  hour(): number;
  /** The middle of a room, on the sea's map. */
  room(id: string): Spot;
  board(seat: Seat, id: string, on: Pose): void;
  putAshore(seat: Seat, spot: Spot, why: string): void;
  carried(seat: Seat): void;
  /** Something somebody did there, for quests. */
  did(seat: Seat, act: 'lever' | 'saw' | 'works'): void;
}

interface Ride {
  platform: WorksPlatform;
  from: 'low' | 'high';
}

/**
 * Longwhile, as the room has it (`packages/shared/src/longwhile.ts`): when the lever was last
 * pulled, which holes in the ice are open, and who stands on a platform of the Works. All of it
 * is for everybody in the room, and nothing of it is saved.
 */
export class Longwhile {
  readonly backs: readonly Carrier[];
  private readonly room: Around;
  private readonly rules: LongwhileRules;
  private readonly host: LongwhileHost;
  private readonly rides = new Map<string, Ride>();
  /** Until when each hole is open. */
  private readonly holes: number[];
  private pull: Pull | undefined;
  /** How they lay before they last moved, and since when they do not. */
  private was = { shift: 0, until: Number.NEGATIVE_INFINITY };
  private shiftNow = 0;

  constructor(room: Around, rules: LongwhileRules, host: LongwhileHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.holes = rules.ice.holes.map(() => Number.NEGATIVE_INFINITY);
    const { works, area } = rules;
    this.backs = works.platforms.map(
      (one) =>
        new MovingBack(area, platformId(one.id), works.body, () => {
          const middle = host.room(works.room);
          const { x, z, facing } = platformAt(works, one, host.clock());
          return { x: middle.x + x, z: middle.z + z, facing };
        }),
    );
  }

  // ------------------------------------------------------------ the seasons

  /** By how many quarters the seasons have gone on. */
  get shift(): number {
    return seasonsAt(this.rules.turn, this.pull, this.host.clock()).shift;
  }

  /** What bites only now and then there, and does now. */
  get awake(): readonly 'turned'[] {
    return isTurned(this) ? ['turned'] : [];
  }

  /** Whether the thirteenth door is there. */
  get isThirteenth(): boolean {
    return thirteenthAt(this.rules.thirteenth, this.host.hour()) === 'open';
  }

  /** The water at a spot, as the seasons lie. */
  water<T extends { area: string; habitat: string }>(
    quarters: QuarterRules,
    sea: SeaRules,
    water: T,
    { x, z }: Spot,
  ): T {
    const { season } = placeSky(sea, x, z, { hour: 0, weather: 'clear', shift: this.shift });
    return turnedWater(quarters, water, season);
  }

  /** How the seasons lie or lay a moment ago: a fish hooked before they moved counts for its own. */
  get shiftsThatCount(): readonly number[] {
    const { shift } = this;
    return this.host.clock() < this.was.until ? [shift, this.was.shift] : [shift];
  }

  /** Why nothing is fished at a spot, if that is so: the ice there is whole. */
  shut(water: { habitat: string }, { x, z }: Spot): { shut?: string } {
    const { ice } = this.rules;
    if (water.habitat !== ice.habitat) return {};
    const hole = holeUnder(ice, x, z);
    return hole !== undefined && isHoleOpen(this.openHoles, hole) ? {} : { shut: ice.shut };
  }

  private get openHoles(): number {
    const clock = this.host.clock();
    return this.holes.reduce((bits, until, i) => (until > clock ? bits | (1 << i) : bits), 0);
  }

  // ------------------------------------------------------------ the platforms

  private rideOf(seat: Seat): Ride | undefined {
    const ride = this.rides.get(seat.id);
    if (!ride) return undefined;
    if (seat.aboard?.ownerId === platformId(ride.platform.id)) return ride;
    this.rides.delete(seat.id);
    return undefined;
  }

  /** Whether they stand on a platform, where no line goes out. */
  carries(seat: Seat): boolean {
    return this.rideOf(seat) !== undefined;
  }

  /** The edge that a player on a platform stepped off from, if they are on one. */
  outside(seat: Seat): Spot | undefined {
    const ride = this.rideOf(seat);
    return ride && this.edge(ride.platform, ride.from);
  }

  private edge(platform: WorksPlatform, end: 'low' | 'high'): Spot {
    const { x, z } = this.host.room(this.rules.works.room);
    const at = end === 'low' ? platform.from : platform.to;
    return { x: x + at.x, z: z + at.z };
  }

  greet(seat: Seat): void {
    this.tell(seat, this.now());
  }

  left(seat: Seat): void {
    this.rides.delete(seat.id);
  }

  // ------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readLongwhileRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: LongwhileRequest): LongwhileProblem | undefined {
    if (request.type === 'off') return this.off(seat);
    if (seat.aboard || seat.inside || this.room.isTrading(seat)) return 'away';
    if (seat.host.busy) return 'fishing';
    if (request.type === 'pull') return this.pulled(seat);
    if (request.type === 'saw') return this.saw(seat);
    return this.step(seat, request.platform);
  }

  private pulled(seat: Seat): LongwhileProblem | undefined {
    const { turn } = this.rules;
    if (!this.room.stands(seat, turn.lever, turn.lever.reach + SLACK)) return 'away';
    const clock = this.host.clock();
    if (seasonsAt(turn, this.pull, clock).phase !== 'still') return 'rests';
    this.pull = { at: clock, count: (this.pull?.count ?? 0) + 1 };
    this.tellAll({ ...this.now(), by: seat.id });
    this.host.did(seat, 'lever');
    return undefined;
  }

  private saw(seat: Seat): LongwhileProblem | undefined {
    const { ice } = this.rules;
    const hole = holeAt(ice, seat.placed, SLACK);
    if (hole === undefined) return 'away';
    if (isHoleOpen(this.openHoles, hole)) return 'open';
    this.holes[hole] = this.host.clock() + ice.open;
    this.tellAll(this.now());
    this.host.did(seat, 'saw');
    return undefined;
  }

  private step(seat: Seat, id: string): LongwhileProblem | undefined {
    const { works } = this.rules;
    const platform = works.platforms.find((one) => one.id === id);
    if (!platform) return 'away';
    const clock = this.host.clock();
    const at =
      platformAt(works, platform, clock).at ?? platformAt(works, platform, clock - LATE).at;
    const isBy = (end: 'low' | 'high') =>
      this.room.stands(seat, this.edge(platform, end), works.reach + SLACK);
    if (!isBy('low') && !isBy('high')) return 'away';
    if (!at || !isBy(at)) return 'gone';
    const owner = platformId(id);
    const riders = [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === owner);
    if (riders.length >= works.body.places || riders.some((one) => this.room.apart(one, seat)))
      return 'full';
    const corner = riders.length % 4;
    const on = { x: corner % 2 ? 0.5 : -0.5, z: corner < 2 ? 0.5 : -0.5, facing: 0 };
    this.host.board(seat, owner, on);
    this.rides.set(seat.id, { platform, from: at });
    this.tell(seat, { type: 'aboard', id: owner });
    return undefined;
  }

  /** Back off a platform that has not left yet. */
  private off(seat: Seat): LongwhileProblem | undefined {
    const ride = this.rideOf(seat);
    if (!ride) return 'away';
    const { at } = platformAt(this.rules.works, ride.platform, this.host.clock());
    if (at !== ride.from) return 'gone';
    this.putOff(seat, ride, at);
    return undefined;
  }

  private putOff(seat: Seat, ride: Ride, at: 'low' | 'high'): void {
    this.rides.delete(seat.id);
    this.host.putAshore(seat, this.edge(ride.platform, at), 'You stepped off.');
    this.tell(seat, { type: 'off', at });
  }

  // ------------------------------------------------------------ going on

  /** Five times a second: whoever rides goes along, and is set down at the other end. */
  tick(): void {
    const clock = this.host.clock();
    const { shift } = this;
    if (shift !== this.shiftNow) {
      this.was = { shift: this.shiftNow, until: clock + STILL_COUNTS };
      this.shiftNow = shift;
    }
    for (const id of [...this.rides.keys()]) {
      const seat = this.room.seat(id);
      const ride = seat && this.rideOf(seat);
      if (!seat || !ride) {
        this.rides.delete(id);
        continue;
      }
      this.host.carried(seat);
      const { at } = platformAt(this.rules.works, ride.platform, clock);
      if (!at || at === ride.from) continue;
      this.putOff(seat, ride, at);
      this.host.did(seat, 'works');
    }
    this.freeze(clock);
  }

  /** A hole freezes over, but never on somebody's line. */
  private freeze(clock: number): void {
    const { ice } = this.rules;
    let hasFrozen = false;
    this.holes.forEach((until, i) => {
      if (until === Number.NEGATIVE_INFINITY || until > clock + 1) return;
      const hole = ice.holes[i];
      const isFished = [...this.room.seats()].some(
        ({ host, placed }) =>
          host.busy && hole && Math.hypot(placed.x - hole.x, placed.z - hole.z) < 20,
      );
      if (isFished) this.holes[i] = clock + 10;
      else if (until <= clock) {
        this.holes[i] = Number.NEGATIVE_INFINITY;
        hasFrozen = true;
      }
    });
    if (hasFrozen) this.tellAll(this.now());
  }

  /** For looking at it: so many quarters on, in the middle of their time, or 0 for as they belong. */
  force(shift: number): void {
    const { warns } = this.rules.turn;
    this.pull = shift > 0 ? { at: this.host.clock() - warns, count: shift } : undefined;
    this.tellAll(this.now());
  }

  // ------------------------------------------------------------ messages

  private now(): Extract<LongwhileMessage, { type: 'now' }> {
    const clock = this.host.clock();
    const isOver = seasonsAt(this.rules.turn, this.pull, clock).phase === 'still';
    return {
      type: 'now',
      clock,
      holes: this.openHoles,
      ...(this.pull && !isOver && { pull: this.pull }),
    };
  }

  private tell(seat: Seat, message: LongwhileMessage): void {
    this.room.send(seat, ROOM.longwhile, message);
  }

  private tellAll(message: LongwhileMessage): void {
    for (const seat of this.room.seats()) this.tell(seat, message);
  }
}
