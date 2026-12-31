import type { LineId, LineRules, Weather } from '@fishly/content';
import {
  type Along,
  Chase,
  carId,
  carOf,
  HighWater,
  type LineMessage,
  type LineProblem,
  type LineRequest,
  type LineRun,
  LineTrack,
  letGo,
  type Pose,
  pullBrake,
  ROOM,
  readLineRequest,
  startRun,
  stepRun,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { Carrier } from './Carrier.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from where they get on, in metres. */
const REACH_SLACK = 0.8;
/** How far a car has gone while a page's word is on its way: what is in reach there may be past here. */
const LATE_SLACK = 0.9;
/** Seconds after which those on a raft that is chased are told again how it stands. */
const CHASE_TOLD = 0.6;

/** One car or raft as whoever is on it has it: something that carries them, as the Dawdler does. */
class LineBack extends Carrier {
  private readonly pose: () => Pose;

  constructor(rules: LineRules, car: number, pose: () => Pose) {
    super({
      id: carId(rules.id, car),
      name: rules.body.name,
      note: rules.body.description,
      radius: 4,
      area: rules.area,
      body: rules.body,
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

export interface LinesHost {
  now: () => number;
  /** Sits a player down on a car, at a spot of its deck. */
  board(seat: Seat, ownerId: string, on: Pose): void;
  putAshore(seat: Seat, spot: { x: number; z: number }, why: string): void;
  /** What they are on has come into another room. */
  moved(seat: Seat, place: string): void;
  /** Where on the deck they stand is where the car is now. */
  carried(seat: Seat): void;
  hour(): number;
  weather(): Weather;
  seed(): number;
  /** What was behind them has passed, or they were first at the sea. */
  raced(seat: Seat, isFirst: boolean, line: LineRules): void;
  /** They have what hung beside the way. */
  snatched(seat: Seat, hook: string): void;
}

interface Line {
  rules: LineRules;
  track: LineTrack;
  backs: readonly LineBack[];
  /** The cars that somebody is on. The others wait at the start. */
  runs: Map<number, LineRun>;
  /** What was last shown of them. */
  shown: string;
  /** Whether the river is high, where one can be. */
  water: HighWater;
  isHigh: boolean;
}

/**
 * The Ninepenny Line and the Long Way Down, as the room has them: which car is out and how
 * far it has come (`packages/shared/src/line.ts`). Who is on one follows from what they are
 * aboard of, so whatever else takes a player off a car leaves nothing behind here.
 */
export class Lines {
  readonly backs: readonly Carrier[];
  private readonly room: Around;
  private readonly host: LinesHost;
  private readonly lines: ReadonlyMap<LineId, Line>;
  /** What each has snatched on this ride. */
  private readonly had = new Map<string, Set<string>>();
  private last: number | undefined;

  constructor(room: Around, rules: readonly LineRules[], host: LinesHost) {
    this.room = room;
    this.host = host;
    this.lines = new Map(
      rules.map((one): [LineId, Line] => {
        const track = new LineTrack(one);
        const runs = new Map<number, LineRun>();
        const start: Along = { leg: 0, s: 0 };
        const backs = Array.from(
          { length: one.cars },
          (_, car) => new LineBack(one, car, () => track.at(runs.get(car) ?? start)),
        );
        return [
          one.id,
          { rules: one, track, backs, runs, shown: '', water: new HighWater(), isHigh: false },
        ];
      }),
    );
    this.backs = [...this.lines.values()].flatMap(({ backs }) => backs);
  }

  // ------------------------------------------------------------ who is on one

  /** The car that a player is on. */
  private rideOf(seat: Seat | undefined): { line: Line; run: LineRun } | undefined {
    const ownerId = seat?.aboard?.ownerId;
    if (ownerId === undefined) return undefined;
    for (const line of this.lines.values()) {
      const car = line.backs.findIndex(({ id }) => id === ownerId);
      const run = line.runs.get(car);
      if (run) return { line, run };
    }
    return undefined;
  }

  private riders({ backs }: Line, car: number): Seat[] {
    const id = backs[car]?.id;
    return [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === id);
  }

  /** Where on land a player belongs who is on one: the landing that they set out from. */
  outside(seat: Seat): { x: number; z: number } | undefined {
    const rules = this.rideOf(seat)?.line.rules;
    return rules?.out ?? rules?.off;
  }

  greet(seat: Seat): void {
    for (const line of this.lines.values()) {
      if (line.runs.size > 0) this.show(line, [seat]);
      if (line.isHigh) this.tell(seat, { type: 'river', high: true });
    }
  }

  left(seat: Seat): void {
    this.had.delete(seat.id);
  }

  /** Something is behind the raft that they are on: no line goes out. */
  isChased(seat: Seat): boolean {
    return this.rideOf(seat)?.run.chase !== undefined;
  }

  // ------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readLineRequest(raw);
    const problem = request && this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, request: LineRequest): LineProblem | undefined {
    if (request.type === 'board') return this.board(seat, request.line, request.quiet === true);
    const ride = this.rideOf(seat);
    if (!ride) return 'away';
    const { line, run } = ride;
    switch (request.type) {
      case 'off':
        if (seat.host.busy) return 'fishing';
        this.putOff(seat, line, line.track.leg(run.leg)?.off ?? line.rules.off, false);
        return undefined;
      case 'brake':
        if (!request.on) letGo(run, this.host.now());
        else if (!pullBrake(line.rules, run, this.host.now())) return 'worn';
        return undefined;
      case 'lean':
        if (!line.track.forkBy(run)) return 'away';
        run.lean = request.to;
        return undefined;
      case 'steer':
        if (!run.chase) return undefined;
        run.chase.lean(seat.id, request.way, request.time);
        // The others aboard see at once which way she leans.
        this.show(line, this.riders(line, run.car));
        return undefined;
      case 'snatch':
        return this.snatch(seat, line, run);
    }
  }

  private board(seat: Seat, id: LineId, isQuiet: boolean): LineProblem | undefined {
    const line = this.lines.get(id);
    if (!line || seat.aboard || this.room.isTrading(seat)) return 'away';
    const { rules, runs, track } = line;
    if (!this.room.stands(seat, rules.board, rules.board.reach + REACH_SLACK)) return 'away';
    if (seat.host.busy) return 'fishing';
    const isRace = line.isHigh && !isQuiet;
    // Whoever is blocked by somebody in the waiting car takes the next.
    const waiting = [...runs.values()].find((run) => {
      if (run.leaves === undefined || (run.isRace === true) !== isRace) return false;
      const riders = this.riders(line, run.car);
      return riders.length < rules.body.places && !riders.some((one) => this.room.apart(one, seat));
    });
    const run = waiting ?? this.fresh(line);
    if (!run) return 'none';
    if (isRace) run.isRace = true;
    const taken = this.riders(line, run.car).map(({ aboard }) => aboard?.on);
    const spots = spotsOn(rules);
    const free = (spot: { x: number; z: number }) =>
      !taken.some((on) => on && Math.hypot(on.x - spot.x, on.z - spot.z) < 0.5);
    const on = spots.find(free) ?? spots[0] ?? { x: 0, z: 0 };
    this.had.delete(seat.id);
    const back = line.backs[run.car];
    if (!back) return 'none';
    runs.set(run.car, run);
    this.host.board(seat, back.id, { ...on, facing: 0 });
    this.tell(seat, { type: 'aboard', line: track.rules.id, car: run.car });
    this.show(line);
    return undefined;
  }

  /** The next car, once the one before has gone a little way. */
  private fresh({ rules, track, runs }: Line): LineRun | undefined {
    const start = { leg: 0, s: 0, lean: 0 as const };
    if ([...runs.values()].some((run) => track.gapTo(start, run) < rules.gap)) return undefined;
    const car = Array.from({ length: rules.cars }, (_, i) => i).find((i) => !runs.has(i));
    return car === undefined ? undefined : startRun(rules, car, this.host.now());
  }

  private snatch(seat: Seat, { track }: Line, run: LineRun): LineProblem | undefined {
    const hook = track.hookBy(run, LATE_SLACK);
    if (!hook) return 'missed';
    if (run.stop) return 'still';
    const had = this.had.get(seat.id) ?? new Set();
    if (had.has(hook.id)) return 'had';
    this.had.set(seat.id, had.add(hook.id));
    this.tell(seat, { type: 'snatched', hook: hook.id });
    this.host.snatched(seat, hook.id);
    return undefined;
  }

  private putOff(
    seat: Seat,
    { rules }: Line,
    spot: { x: number; z: number },
    arrived: boolean,
  ): void {
    this.had.delete(seat.id);
    this.host.putAshore(seat, spot, arrived ? 'You have arrived.' : 'You got off.');
    this.tell(seat, { type: 'off', line: rules.id, arrived });
  }

  // ------------------------------------------------------------ going on

  /** Five times a second: every car goes on, and whoever is on it with it. */
  tick(): void {
    const now = this.host.now();
    const seconds = Math.min(1, now - (this.last ?? now));
    this.last = now;
    for (const line of this.lines.values()) {
      this.rise(line);
      for (const run of [...line.runs.values()]) this.go(line, run, now, seconds);
      this.show(line);
    }
  }

  /** The river comes up with the rain, and goes down some hours after it. */
  private rise(line: Line): void {
    const { chase } = line.rules;
    if (!chase) return;
    const isHigh = line.water.tick(chase, this.host.hour(), this.host.weather());
    if (isHigh === line.isHigh) return;
    line.isHigh = isHigh;
    for (const seat of this.room.seats()) this.tell(seat, { type: 'river', high: isHigh });
  }

  /** Something comes round the bend behind, draws nearer, and passes or does not. */
  private chased(line: Line, run: LineRun, from: Along, seconds: number, riders: Seat[]): void {
    const { track, rules } = line;
    const { chase: how } = rules;
    if (!how || !run.isRace) return;
    if (!run.chase) {
      if (track.leg(run.leg)?.id !== how.from.leg || run.s < how.from.s) return;
      run.chase = new Chase(track, how, this.host.seed());
      for (const { host } of riders) host.pullIn(how.words.comes);
      this.show(line);
      return;
    }
    const { chase } = run;
    const ids = riders.map(({ id }) => id);
    const end = chase.step(from, run, seconds, ids);
    // Where the river parts next, it goes the way they lean now.
    const way = chase.wayAt(chase.time, ids);
    if (way !== 0) run.lean = way < 0 ? 0 : 1;
    if (!end) {
      const told = Math.floor(chase.time / CHASE_TOLD);
      if (told !== Math.floor((chase.time - seconds) / CHASE_TOLD)) this.show(line, riders);
      return;
    }
    delete run.chase;
    delete run.isRace;
    this.show(line);
    for (const seat of riders) this.host.raced(seat, end === 'first', rules);
  }

  private go(line: Line, run: LineRun, now: number, seconds: number): void {
    const { track, runs, rules } = line;
    const riders = this.riders(line, run.car);
    // Nobody is on it any more: it is back at the start.
    if (riders.length === 0) {
      runs.delete(run.car);
      return;
    }
    const fishing = riders.some(({ host }) => host.busy);
    const from = { leg: run.leg, s: run.s };
    const { turned, arrived } = stepRun(track, run, [...runs.values()], now, seconds, fishing);
    if (arrived) {
      runs.delete(run.car);
      const { arrives = rules.arrives } = track.leg(run.leg) ?? {};
      riders.forEach((seat, i) => {
        this.putOff(seat, line, arrives[i] ?? rules.off, true);
      });
      return;
    }
    this.chased(line, run, from, seconds, riders);
    for (const seat of riders) {
      if (!turned) this.host.carried(seat);
      else {
        seat.host.pullIn(rules.words.ends);
        this.host.moved(seat, rules.place);
      }
    }
  }

  /** Tells pages of the cars of a line once one of them has set off, stopped, turned or gone. */
  private show(line: Line, only?: readonly Seat[]): void {
    const { rules, runs } = line;
    const now = this.host.now();
    const shown = [...runs.values()]
      .map(({ car, leg, stop, lean, chase }) => [car, leg, stop, lean, chase?.seed])
      .join('|');
    if (!only && shown === line.shown) return;
    if (!only) line.shown = shown;
    const cars = [...runs.values()].map((run) =>
      carOf(run, now, run.chase && this.riders(line, run.car).map(({ id }) => id)),
    );
    for (const seat of only ?? this.room.seats()) {
      this.tell(seat, { type: 'cars', line: rules.id, cars });
    }
  }

  private tell(seat: Seat, message: LineMessage): void {
    this.room.send(seat, ROOM.line, message);
  }

  // ------------------------------------------------------------ for looking at it

  /** Puts a player on a car that has already come to a leg, so many metres along it: `dark:20`. `spring:9:chase` has something come after them. */
  put(seat: Seat, where: string): void {
    const [id = '', metres = '0', how] = where.split(':');
    for (const line of this.lines.values()) {
      const leg = line.track.indexOf(id);
      if (leg < 0) continue;
      const car = Array.from({ length: line.rules.cars }, (_, i) => i).find(
        (i) => !line.runs.has(i),
      );
      const back = car === undefined ? undefined : line.backs[car];
      if (car === undefined || !back) return;
      const isRace = how === 'chase' && { isRace: true as const };
      line.runs.set(car, { car, leg, s: Number(metres) || 0, lean: 0, ...isRace });
      this.host.board(seat, back.id, { x: 0, z: 0, facing: 0 });
      this.host.moved(seat, line.rules.place);
      this.tell(seat, { type: 'aboard', line: line.rules.id, car });
      this.show(line);
    }
  }
}

/** Where on a deck they stand, one after another: beside and behind each other. */
function spotsOn({ body }: LineRules): { x: number; z: number }[] {
  const [x0, z0, x1, z1] = body.deck[0] ?? [0, 0, 0, 0];
  const [x, z] = [(x1 - x0) * 0.24, (z1 - z0) * 0.24];
  return [
    { x: -x, z },
    { x, z },
    { x: -x, z: -z },
    { x, z: -z },
  ];
}
