import {
  type AreaId,
  type Boat,
  type HarbourLift,
  type HarbourRules,
  LOW_BOATS,
  type MachineId,
} from '@fishly/content';
import {
  airshipAt,
  type BridgeBoat,
  Courtesy,
  carriageId,
  type HarbourMessage,
  type HarbourProblem,
  type HarbourRequest,
  liftAt,
  liftId,
  type Pose,
  Railway,
  ROOM,
  readHarbourRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { Carrier } from './Carrier.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from where they get on, in metres. */
const REACH_SLACK = 0.9;
/** Seconds after it has left that a train or a lift is still got on: a page's word was on its way. */
const LATE = 0.6;
/** So near an airship a parcel comes down, in metres. */
const DRIFTS = 9;

type Spot = { x: number; z: number };

/** A carriage, the floor of a lift or a platform, as something that carries whoever is on it. */
export class MovingBack extends Carrier {
  private readonly pose: () => Pose;

  constructor(area: AreaId, id: string, body: Boat, pose: () => Pose) {
    super({
      id,
      name: body.name,
      note: body.description,
      radius: 4,
      area,
      body,
      girths: [],
      climb: -1,
      ledge: -1,
      hitches: [],
      bell: { x: 0, z: 0, reach: -1 },
      people: [],
    });
    this.pose = pose;
  }

  override get at(): Pose {
    return this.pose();
  }

  /** It changes no water, and lies over none that matters. */
  override waterAt(): undefined {
    return undefined;
  }

  override covers(): boolean {
    return false;
  }

  /** Nobody gets on it from a boat, and nothing hangs on it to ring. */
  override canClimb(): boolean {
    return false;
  }

  override atBell(): boolean {
    return false;
  }
}

export interface HarbourHost {
  /** The clock that everything there goes by, in seconds: the same in every room. */
  clock(): number;
  /** Sits a player down on what carries them, at a spot of its deck. */
  board(seat: Seat, id: string, on: Pose): void;
  putAshore(seat: Seat, spot: Spot, why: string): void;
  /** Where on the deck they stand is where it is now. */
  carried(seat: Seat): void;
  /** The boats that are out near a spot. */
  boats(at: Spot, reach: number): Iterable<Omit<BridgeBoat, 'isLow'> & { boat: string }>;
  /** Whether masts go through the bridge: the sea's map is told. */
  raise(model: string, isRaised: boolean): void;
  /** Somebody woke one of the machines. */
  woke(seat: Seat, id: MachineId): void;
  /** They have come to a stop by train. */
  rode(seat: Seat, stop: string): void;
}

type Ride =
  | { on: 'train'; train: number; from: string; leaves: boolean }
  | { on: 'lift'; lift: HarbourLift; from: 'low' | 'high' };

/**
 * What moves in Burnishaw, as the room has it (`packages/shared/src/harbour.ts`). The trains and
 * the lifts go by the clock, so all that is kept is who is on one and where they got on. What
 * takes a player off one by itself, such as leaving the game, finds the stop they came from.
 */
export class Harbour {
  readonly backs: readonly Carrier[];
  readonly courtesy: Courtesy;
  private readonly room: Around;
  private readonly rules: HarbourRules;
  private readonly host: HarbourHost;
  private readonly railway: Railway;
  private readonly rides = new Map<string, Ride>();
  private readonly awakeUntil = new Map<MachineId, number>();

  constructor(room: Around, rules: HarbourRules, host: HarbourHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    const { train, lifts, bridge } = rules;
    const railway = new Railway(train);
    this.railway = railway;
    this.courtesy = new Courtesy(bridge);
    this.backs = [
      ...Array.from({ length: train.trains * train.carriages }, (_, i) => {
        const [one, carriage] = [Math.floor(i / train.carriages), i % train.carriages];
        return new MovingBack(rules.area, carriageId(one, carriage), train.body, () =>
          railway.pose(railway.carriage(railway.train(host.clock(), one).s, carriage)),
        );
      }),
      ...lifts.each.map(
        ({ id, x, z, facing }) =>
          new MovingBack(rules.area, liftId(id), lifts.body, () => ({ x, z, facing })),
      ),
    ];
  }

  // ------------------------------------------------------------ who is on what

  /** What a player rides, if they are still on it: whatever else took them off leaves nothing here. */
  private rideOf(seat: Seat): Ride | undefined {
    const ride = this.rides.get(seat.id);
    if (!ride) return undefined;
    if (this.backs.some(({ id }) => id === seat.aboard?.ownerId)) return ride;
    this.rides.delete(seat.id);
    return undefined;
  }

  /** Whether they are on a train or a lift, where no line goes out. */
  carries(seat: Seat): boolean {
    return this.rideOf(seat) !== undefined;
  }

  /** Where on land a player belongs who is on one: the stop, or the end of the lift, that they got on at. */
  outside(seat: Seat): Spot | undefined {
    const ride = this.rideOf(seat);
    if (!ride) return undefined;
    if (ride.on === 'lift') return ride.lift[ride.from];
    return this.platform(ride.from);
  }

  private platform(stop: string): Spot | undefined {
    return this.rules.train.stops.find(({ id }) => id === stop)?.platform;
  }

  greet(seat: Seat): void {
    this.tell(seat, this.now());
  }

  left(seat: Seat): void {
    this.rides.delete(seat.id);
  }

  /** The machines that are awake: some fish bite only while theirs is. */
  get awake(): readonly MachineId[] {
    const clock = this.host.clock();
    return [...this.awakeUntil].filter(([, until]) => until > clock).map(([id]) => id);
  }

  // ------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readHarbourRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: HarbourRequest): HarbourProblem | undefined {
    if (request.type === 'off') return this.off(seat);
    if (seat.aboard || this.room.isTrading(seat)) return 'away';
    if (seat.host.busy) return 'fishing';
    if (request.type === 'machine') return this.wake(seat, request.id);
    return request.type === 'train'
      ? this.boardTrain(seat, request.stop)
      : this.boardLift(seat, request.lift);
  }

  private boardTrain(seat: Seat, id: string): HarbourProblem | undefined {
    const { train } = this.rules;
    const stop = train.stops.find((one) => one.id === id);
    if (!stop || !this.room.stands(seat, stop.platform, train.reach + REACH_SLACK)) return 'away';
    // It stands there now, or did when the page sent this.
    const clock = this.host.clock();
    const next = [clock, clock - LATE]
      .map((at) => this.railway.nextAt(at, id))
      .find(({ stands }) => stands);
    if (!next) return 'gone';
    for (let carriage = 0; carriage < train.carriages; carriage++) {
      if (!this.sit(seat, carriageId(next.train, carriage), train.body)) continue;
      this.rides.set(seat.id, { on: 'train', train: next.train, from: id, leaves: false });
      return undefined;
    }
    return 'full';
  }

  private boardLift(seat: Seat, id: string): HarbourProblem | undefined {
    const { lifts } = this.rules;
    const lift = lifts.each.find((one) => one.id === id);
    if (!lift) return 'away';
    const clock = this.host.clock();
    const at = liftAt(lifts, lift, clock).at ?? liftAt(lifts, lift, clock - LATE).at;
    const isBy = (end: 'low' | 'high') =>
      this.room.stands(seat, lift[end], lifts.reach + REACH_SLACK);
    if (!isBy('low') && !isBy('high')) return 'away';
    if (!at || !isBy(at)) return 'gone';
    if (!this.sit(seat, liftId(id), lifts.body)) return 'full';
    this.rides.set(seat.id, { on: 'lift', lift, from: at });
    return undefined;
  }

  /** Finds them a place that nobody has. Says whether there was one. */
  private sit(seat: Seat, id: string, { deck, places }: Boat): boolean {
    const riders = [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === id);
    if (riders.length >= places || riders.some((one) => this.room.apart(one, seat))) return false;
    const [x0, z0, x1, z1] = deck[0] ?? [0, 0, 0, 0];
    const spots = [0.25, -0.25, 0.75, -0.75].flatMap((far) =>
      [-0.6, 0.6].map((side) => ({ x: (side * (x1 - x0)) / 2, z: (far * (z1 - z0)) / 2 })),
    );
    const on = spots.find(
      (spot) =>
        !riders.some(
          ({ aboard }) => aboard && Math.hypot(aboard.on.x - spot.x, aboard.on.z - spot.z) < 0.4,
        ),
    ) ?? { x: 0, z: 0 };
    this.host.board(seat, id, { ...on, facing: 0 });
    this.tell(seat, { type: 'aboard', id });
    return true;
  }

  /** Off the train where it stands, or at the next stop; and out of a lift that has not left. */
  private off(seat: Seat): HarbourProblem | undefined {
    const ride = this.rideOf(seat);
    if (!ride) return 'away';
    const clock = this.host.clock();
    if (ride.on === 'lift') {
      if (liftAt(this.rules.lifts, ride.lift, clock).at !== ride.from) return 'gone';
      this.putOff(seat, ride.lift[ride.from], ride.from);
      return undefined;
    }
    const { stop } = this.railway.train(clock, ride.train);
    if (stop) this.leaveAt(seat, stop);
    else {
      ride.leaves = !ride.leaves;
      this.tell(seat, { type: 'queued', on: ride.leaves });
    }
    return undefined;
  }

  private leaveAt(seat: Seat, stop: string): void {
    const platform = this.platform(stop);
    if (!platform) return;
    this.putOff(seat, platform, stop);
    this.host.rode(seat, stop);
  }

  private putOff(seat: Seat, spot: Spot, at: string): void {
    this.rides.delete(seat.id);
    this.host.putAshore(seat, spot, 'You got off.');
    this.tell(seat, { type: 'off', at });
  }

  private wake(seat: Seat, id: MachineId): HarbourProblem | undefined {
    const machine = this.rules.machines.find((one) => one.id === id);
    if (!machine || !this.room.stands(seat, machine, machine.reach + REACH_SLACK)) return 'away';
    if (this.awake.includes(id)) return 'awake';
    this.awakeUntil.set(id, this.host.clock() + this.rules.awake);
    this.tellAll({ type: 'machine', id, awake: true });
    this.tellAll(this.now());
    this.host.woke(seat, id);
    return undefined;
  }

  // ------------------------------------------------------------ going on

  /** Five times a second: whoever rides goes along, and gets off where they are to. */
  tick(): void {
    const clock = this.host.clock();
    for (const id of [...this.rides.keys()]) {
      const seat = this.room.seat(id);
      const ride = seat && this.rideOf(seat);
      if (!seat || !ride) {
        this.rides.delete(id);
        continue;
      }
      this.host.carried(seat);
      if (ride.on === 'lift') {
        const { at } = liftAt(this.rules.lifts, ride.lift, clock);
        if (at && at !== ride.from) this.putOff(seat, ride.lift[at], at);
        continue;
      }
      const { stop } = this.railway.train(clock, ride.train);
      if (!stop) continue;
      if (ride.leaves) this.leaveAt(seat, stop);
      // Whoever leaves the game aboard wakes on the landing nearest to the last stop.
      else ride.from = stop;
    }
    for (const [id, until] of [...this.awakeUntil]) {
      if (until > clock) continue;
      this.awakeUntil.delete(id);
      this.tellAll({ type: 'machine', id, awake: false });
      this.tellAll(this.now());
    }
    this.mind(clock);
  }

  /** The bridge: it rises for masts, and nobody is ever on it then. */
  private mind(clock: number): void {
    const { bridge } = this.rules;
    const { courtesy } = this;
    const boats = [...this.host.boats(bridge, bridge.hears.along + 20)].map((boat) => ({
      ...boat,
      isLow: LOW_BOATS.includes(boat.boat),
    }));
    const isLeaving =
      courtesy.phase === 'rings' && clock - courtesy.since >= bridge.rings && courtesy.isOpen;
    if (isLeaving || !courtesy.isOpen) this.walkOff();
    if (!courtesy.step(clock, boats, true)) return;
    this.host.raise(bridge.model, courtesy.isRaised);
    this.tellAll(this.now());
  }

  /** Whoever still stands on it is walked to the nearer end. */
  private walkOff(): void {
    const { bridge } = this.rules;
    for (const seat of this.room.seats()) {
      if (seat.aboard || seat.inside) continue;
      const { x, z } = seat.placed;
      if (Math.abs(x - bridge.x) > bridge.long / 2 || Math.abs(z - bridge.z) > bridge.half)
        continue;
      const end = bridge.ends[x < bridge.x ? 0 : 1];
      this.host.putAshore(seat, end, 'The bridge goes up.');
      this.tell(seat, { type: 'refused', problem: 'bridge' });
    }
  }

  // ------------------------------------------------------------ the airships

  /** The airship that is near enough to a boat to drop something for it, and where that comes down. */
  dropsBy(boat: Spot): { airship: number; x: number; z: number } | undefined {
    const clock = this.host.clock();
    const near = this.rules.airships
      .map((ship, airship) => ({ airship, ...airshipAt(ship, clock) }))
      .map((ship) => ({ ...ship, away: Math.hypot(ship.x - boat.x, ship.z - boat.z) }))
      .sort((a, b) => a.away - b.away)[0];
    if (!near || near.away > this.rules.drops) return undefined;
    // It comes down between the two, not far under the airship.
    const share = Math.min(1, DRIFTS / (near.away || 1));
    return {
      airship: near.airship,
      x: near.x + (boat.x - near.x) * share,
      z: near.z + (boat.z - near.z) * share,
    };
  }

  /** Their page shows it come down. */
  dropped(seat: Seat, parcel: { airship: number; x: number; z: number }): void {
    this.tell(seat, { type: 'parcel', ...parcel });
  }

  // ------------------------------------------------------------ messages

  private now(): HarbourMessage {
    const { phase, since } = this.courtesy;
    return {
      type: 'now',
      clock: this.host.clock(),
      bridge: { phase, since },
      machines: Object.fromEntries(this.awakeUntil),
    };
  }

  private tell(seat: Seat, message: HarbourMessage): void {
    this.room.send(seat, ROOM.harbour, message);
  }

  private tellAll(message: HarbourMessage): void {
    for (const seat of this.room.seats()) this.tell(seat, message);
  }
}
