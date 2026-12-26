import type { AreaId, Beast, CarrierRules, DaylightRules } from '@fishly/content';
import {
  type BeastNow,
  type BeastRun,
  beastRound,
  bowSpot,
  byItsHead,
  type DaylightMessage,
  type DaylightProblem,
  deckOf,
  EVENINGS_RECORD,
  eveningsOf,
  inHollow,
  isGreenNight,
  isNear,
  isStill,
  kindOf,
  lagOf,
  ledgeAfter,
  newQuest,
  nextStand,
  onTheWalk,
  ownHour,
  type Pose,
  perchAt,
  poseAt,
  type QuestRecord,
  ROOM,
  readDaylightRequest,
  wouldBow,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { Carrier } from './Carrier.ts';
import type { Afloat } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.8;
/** Those who are put down together stand so far from one another. */
const APART = 0.9;
/** Seconds after it has put somebody down in which a beast bows to nobody. */
const RESTS = 12;

/** One beast as whoever is on it has it: something that carries them, as the Dawdler does. */
export class BeastBack extends Carrier {
  private readonly daylight: Daylight;
  private readonly index: number;

  constructor(daylight: Daylight, index: number, rules: CarrierRules) {
    super(rules);
    this.daylight = daylight;
    this.index = index;
  }

  override get at(): Pose {
    return this.daylight.perch(this.index);
  }

  /** It changes no water, and lies over none. */
  override waterAt(): undefined {
    return undefined;
  }

  override covers(): boolean {
    return false;
  }

  /** While it walks or bows it is under way, and nobody casts from it. */
  override get afloat(): Afloat {
    const still = this.daylight.isStill(this.index);
    return { ...super.afloat, movedAt: still ? Number.NEGATIVE_INFINITY : performance.now() };
  }

  /** Nobody gets on it from a boat, and nothing hangs on it to ring. */
  override canClimb(): boolean {
    return false;
  }

  override atBell(): boolean {
    return false;
  }
}

export interface DaylightEvents {
  hour: () => number;
  now: () => number;
  /** Stands a player on a beast, and puts one down at a spot. */
  climbOn(seat: Seat, back: Carrier): void;
  putAshore(seat: Seat, spot: { x: number; z: number }): void;
  /** Seconds that a player has not taken a step. */
  still(seat: Seat): number;
  /** Somebody has stood in the ring this evening: kept, and what it earns given. */
  stood(seat: Seat, record: QuestRecord): void;
  /** The ring was full this evening, whoever stood in it. */
  filled(): void;
  /** Whether somebody carries some of the light for the oldest, and wants to go with it. */
  wantsWalk(seat: Seat): boolean;
  /** Somebody went beside it all the way. */
  walkedOut(seat: Seat): void;
}

/**
 * Old Daylight, as the room has it: the beasts that somebody has made stop, whom
 * they carry, who stands in the seventh hollow while the ring breathes, and
 * whether it was full this evening. Where a beast is that nobody has stopped
 * follows from the hour (`packages/shared/src/daylight.ts`).
 */
export class Daylight {
  readonly backs: readonly BeastBack[];
  private readonly room: Around;
  private readonly events: DaylightEvents;
  private readonly rules: DaylightRules;
  private readonly runs = new Map<number, BeastRun>();
  /** When the first of those that a beast carries got on it. */
  private readonly since = new Map<number, number>();
  /** Beasts whose riders have been told that it walks on. */
  private readonly going = new Set<number>();
  /** Until when one that has just put somebody down bows to nobody. */
  private readonly rests = new Map<number, number>();
  private readonly evenings = new Map<string, number>();
  private readonly standing = new Map<string, number>();
  /** Tonight the oldest goes out into the surf, and seconds that each player has gone beside it. */
  private walking = false;
  private readonly beside = new Map<string, number>();
  private gone = 0;
  /** Where each player stood a moment ago, for who runs. */
  private readonly before = new Map<string, { x: number; z: number; at: number; fast: number }>();
  private breathing = false;
  private full = false;
  private last: number | undefined;

  constructor(room: Around, rules: DaylightRules, events: DaylightEvents) {
    this.room = room;
    this.rules = rules;
    this.events = events;
    this.backs = rules.beasts.map((beast, i) => {
      const body = deckOf(rules, beast);
      const area: AreaId = rules.area;
      return new BeastBack(this, i, {
        id: beast.id,
        name: beast.name,
        note: body.description,
        radius: 24,
        area,
        body,
        girths: [],
        climb: -1,
        ledge: -1,
        hitches: [],
        bell: { x: 0, z: 0, reach: -1 },
        people: [],
      });
    });
  }

  // ------------------------------------------------------------ what the room asks

  perch(beast: number): Pose {
    const { x, z, facing } = perchAt(
      this.rules,
      this.beast(beast),
      this.runs.get(beast),
      this.events.hour(),
      this.events.now(),
    );
    return { x, z, facing };
  }

  isStill(beast: number): boolean {
    return isStill(this.rules, this.beast(beast), this.runs.get(beast), this.events.hour());
  }

  /** Whether there is water of a kind now: the hollows are dry but on a night after a full ring. */
  holds(habitat: string | undefined): boolean {
    return (
      habitat !== this.rules.hollows || isGreenNight(this.rules, this.events.hour(), this.full)
    );
  }

  /** Water that is not there every day, where no job of the week sends anybody. */
  isFleeting(habitat: string): boolean {
    return habitat === this.rules.hollows;
  }

  count(seat: Seat): number {
    return this.evenings.get(seat.id) ?? 0;
  }

  // ------------------------------------------------------------ who comes and goes

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.evenings.set(seat.id, eveningsOf(quests));
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.send(seat, { type: 'evenings', count: this.count(seat) });
    this.send(seat, this.told);
  }

  left(seat: Seat): void {
    this.evenings.delete(seat.id);
    this.standing.delete(seat.id);
    this.beside.delete(seat.id);
    this.before.delete(seat.id);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDaylightRequest(raw);
    if (!request) return;
    const problem =
      request.type === 'up'
        ? this.up(seat, request.beast)
        : request.type === 'down'
          ? this.down(seat)
          : this.climbDown(seat);
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private up(seat: Seat, index: number): DaylightProblem | undefined {
    const beast = this.rules.beasts[index] && this.beast(index);
    const back = this.backs[index];
    const run = this.runs.get(index);
    if (!beast || !back) return 'unknown';
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.aboard || seat.inside || seat.host.busy || this.room.isHeld(seat)) return 'busy';
    if (run?.mood !== 'waits') return 'away';
    if (!isNear(this.rules, beast, run.hour, seat.placed, REACH_SLACK)) return 'away';
    const riders = this.riders(beast);
    if (riders.length >= this.rules.lift.places) return 'full';
    if (riders.length === 0) this.since.set(index, this.events.now());
    this.events.climbOn(seat, back);
    return undefined;
  }

  private down(seat: Seat): DaylightProblem | undefined {
    const index = this.rules.beasts.findIndex(({ id }) => id === seat.aboard?.ownerId);
    if (index < 0) return 'away';
    const beast = this.beast(index);
    const run = this.runs.get(index);
    // It still has its head on the ground: one only steps off.
    if (run?.mood === 'waits') {
      this.setDown(beast, run.hour, [seat]);
      return undefined;
    }
    if (!this.isStill(index)) return 'moving';
    this.lower(index);
    this.tellAll();
    return undefined;
  }

  private climbDown(seat: Seat): DaylightProblem | undefined {
    const { roots } = this.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.busy || this.room.isHeld(seat)) return 'busy';
    if (!this.room.stands(seat, roots, roots.reach + REACH_SLACK)) return 'away';
    this.events.putAshore(seat, roots.to);
    return undefined;
  }

  // ------------------------------------------------------------ as time passes

  tick(): void {
    this.pace();
    let changed = this.walk();
    for (const index of this.backs.keys()) changed = this.step(index) || changed;
    changed = this.breathe() || changed;
    if (changed) this.tellAll();
  }

  /** One beast goes on. Says whether the pages have to hear of it. */
  private step(index: number): boolean {
    const beast = this.beast(index);
    const { lift } = this.rules;
    const [hour, now] = [this.events.hour(), this.events.now()];
    const run = this.runs.get(index);
    const riders = this.riders(beast);
    const past = now - (run?.since ?? now);
    switch (run?.mood) {
      case 'bows':
        return past >= lift.bows && this.turnTo(index, run, 'waits');
      case 'waits': {
        const first = this.since.get(index) ?? now;
        const isFull = riders.length >= lift.places;
        const goes = riders.length > 0 ? isFull || now - first >= lift.others : past >= lift.waits;
        return goes && this.turnTo(index, run, 'lifts');
      }
      case 'lifts':
        if (past < lift.lifts) return false;
        this.goOn(index, run, riders.length > 0);
        return true;
      case 'lowers':
        if (past < lift.lowers) return false;
        this.setDown(beast, run.hour, riders);
        this.rests.set(index, now + RESTS);
        return this.turnTo(index, run, 'lifts');
      case 'shies':
        if (past < lift.shies.seconds) return false;
        this.goOn(index, run, false);
        return true;
      default:
        return (
          this.caughtUp(index, hour) ||
          (riders.length > 0 ? this.carry(index, riders) : this.look(index))
        );
    }
  }

  /** What it does with those that it carries, while nothing else is asked of it. */
  private carry(index: number, riders: readonly Seat[]): boolean {
    const beast = this.beast(index);
    const { lift } = this.rules;
    const { evening } = lift;
    const hour = this.events.hour();
    if (!this.isStill(index)) {
      if (this.going.has(index)) return false;
      this.going.add(index);
      for (const seat of riders) seat.host.pullIn('It walks on.');
      return false;
    }
    this.going.delete(index);
    const round = beastRound(this.rules, beast, ownHour(this.runs.get(index), hour));
    const next = nextStand(beast, round.stand, ownHour(this.runs.get(index), hour));
    const isLate = next === 'ring' && round.leaves < lift.lowers + lift.lifts + 2;
    const isLong = this.events.now() - (this.since.get(index) ?? 0) > lift.carries;
    // The light goes down soon, and it is wanted.
    const isEvening = hour >= evening[0] && hour < evening[1];
    if (!isLate && !isLong && !isEvening) return false;
    this.lower(index);
    return true;
  }

  /** Bows to somebody who has stood still by it. */
  private look(index: number): boolean {
    const beast = this.beast(index);
    const hour = this.events.hour();
    const run = this.runs.get(index);
    if (this.events.now() < (this.rests.get(index) ?? 0)) return false;
    if (!wouldBow(this.rules, beast, run, hour)) return false;
    // It has other things to think of tonight.
    if (this.walking && beast.id === this.rules.oldest) return false;
    const own = ownHour(run, hour);
    for (const seat of this.room.seats()) {
      if (seat.aboard || seat.inside || seat.host.busy) continue;
      if (!isNear(this.rules, beast, own, seat.placed)) continue;
      if (this.runsAt(seat, bowSpot(this.rules, beast, own)))
        return this.turnTo(index, { lag: run?.lag ?? 0, hour: own, since: 0 }, 'shies');
      if (this.events.still(seat) < this.rules.lift.still) continue;
      return this.turnTo(index, { lag: run?.lag ?? 0, hour: own, since: 0 }, 'bows');
    }
    return false;
  }

  /** How fast everybody goes, from where they stood a moment ago. */
  private pace(): void {
    const now = this.events.now();
    for (const { id, placed } of this.room.seats()) {
      const was = this.before.get(id);
      if (was && now - was.at < 0.25) continue;
      const far = was ? Math.hypot(placed.x - was.x, placed.z - was.z) : 0;
      const fast = was ? far / (now - was.at) : 0;
      // Somebody who was put somewhere has not run there.
      this.before.set(id, { x: placed.x, z: placed.z, at: now, fast: far > 6 ? 0 : fast });
    }
  }

  /** Whether somebody comes at the head of a beast at a run. */
  private runsAt({ id, placed }: Seat, [x, z]: readonly [number, number]): boolean {
    const { near, runs } = this.rules.lift.shies;
    return (
      (this.before.get(id)?.fast ?? 0) > runs && Math.hypot(placed.x - x, placed.z - z) <= near
    );
  }

  /** It has done what it stopped for: on by its own hour, and one that flies up to its ledge at once. */
  private goOn(index: number, run: BeastRun, carries: boolean): void {
    const beast = this.beast(index);
    const hour = this.events.hour();
    const round = beastRound(this.rules, beast, run.hour);
    const stands = round.walked === undefined;
    const ledge = carries && stands ? ledgeAfter(this.rules, beast, round.stand) : undefined;
    const until = beast.round.find(({ stand }) => stand === round.stand)?.until;
    const own = ledge && until !== undefined ? until : run.hour;
    const lag = lagOf(own, hour);
    // One that came early to where it stands waits there for the clock.
    if (lag < 0 && !ledge && stands) this.runs.set(index, { ...run, mood: 'keeps', lag });
    else this.runs.set(index, { lag, hour: own, since: this.events.now() });
    this.going.delete(index);
    this.caughtUp(index, hour);
  }

  /** Whether one that was late or early is where the clock has it, and so by the clock again. */
  private caughtUp(index: number, hour: number): boolean {
    const run = this.runs.get(index);
    if (!run) return false;
    const beast = this.beast(index);
    const own = beastRound(this.rules, beast, ownHour(run, hour));
    if (own.walked !== undefined) return false;
    const clock = beastRound(this.rules, beast, hour);
    if (clock.stand === own.stand && clock.walked === undefined) {
      this.runs.delete(index);
      return true;
    }
    if (run.mood !== 'keeps' && run.lag < 0) {
      const now = this.events.now();
      this.runs.set(index, { lag: run.lag, mood: 'keeps', hour: ownHour(run, hour), since: now });
      return true;
    }
    return false;
  }

  private turnTo(index: number, run: BeastRun, mood: NonNullable<BeastRun['mood']>): boolean {
    this.runs.set(index, { ...run, mood, since: this.events.now() });
    return true;
  }

  private lower(index: number): void {
    const run = this.runs.get(index);
    const hour = ownHour(run, this.events.hour());
    for (const seat of this.riders(this.beast(index)))
      seat.host.pullIn(
        byItsHead(kindOf(this.rules, this.beast(index))) ? 'It puts its head down.' : 'It kneels.',
      );
    this.turnTo(index, { lag: run?.lag ?? 0, hour, since: 0 }, 'lowers');
  }

  /** Stands them beside one another where it bows. */
  private setDown(beast: Beast, own: number, seats: readonly Seat[]): void {
    const [x, z] = bowSpot(this.rules, beast, own);
    seats.forEach((seat, i) => {
      this.events.putAshore(seat, { x: x + (i - (seats.length - 1) / 2) * APART, z });
    });
  }

  // ------------------------------------------------------------ the walk

  /**
   * The oldest looks out to sea in the ring. If somebody stands by it with some of the light
   * once the breathing is over, it goes out farther that night than it ever has. Says
   * whether the pages have to hear.
   */
  private walk(): boolean {
    const { rules, walking } = this;
    const { walk, hours, oldest } = rules;
    const hour = this.events.hour();
    const index = rules.beasts.findIndex(({ id }) => id === oldest);
    const beast = this.beast(index);
    if (!walking) {
      const [first] = walk.round;
      if (hour < hours.rises || hour >= (first?.until ?? 0) || this.runs.has(index)) return false;
      if (![...this.room.seats()].some((seat) => this.goesWith(seat, beast, hour))) return false;
      this.walking = true;
      this.gone = 0;
      this.beside.clear();
      return true;
    }
    const at = beastRound(rules, beast, hour);
    if (at.stand !== walk.stand) {
      // Back on its usual round, or a clock that was put on.
      if (at.stand === 'ring' && hour >= hours.rises) return false;
      if (at.walked !== undefined || (hour < walk.over && hour >= hours.dawn)) return false;
      this.walking = false;
      return true;
    }
    const now = this.events.now();
    const passed = Math.min(1, Math.max(0, now - (this.last ?? now)));
    if (at.walked !== undefined) {
      this.gone += passed;
      for (const seat of this.room.seats())
        if (this.goesWith(seat, beast, hour))
          this.beside.set(seat.id, (this.beside.get(seat.id) ?? 0) + passed);
      return false;
    }
    if (this.gone === 0) return false;
    const enough = this.gone * walk.share;
    this.gone = 0;
    for (const [id, went] of this.beside) {
      const seat = this.room.seat(id);
      if (!seat || !this.events.wantsWalk(seat)) continue;
      if (went >= enough) this.events.walkedOut(seat);
      else this.send(seat, { type: 'lagged' });
    }
    this.beside.clear();
    return false;
  }

  private goesWith(seat: Seat, beast: Beast, hour: number): boolean {
    if (seat.aboard || seat.inside || !this.events.wantsWalk(seat)) return false;
    const { x, z } = poseAt(this.rules, beast, hour);
    return Math.hypot(seat.placed.x - x, seat.placed.z - z) <= this.rules.walk.near;
  }

  // ------------------------------------------------------------ the ring

  /** The breathing of the evening, and what comes of it. Says whether the pages have to hear. */
  private breathe(): boolean {
    const { hours, hollow } = this.rules;
    const [hour, now] = [this.events.hour(), this.events.now()];
    const passed = Math.min(1, Math.max(0, now - (this.last ?? now)));
    this.last = now;
    if (hour >= hours.breathes && hour < hours.rises) {
      if (!this.breathing) this.standing.clear();
      this.breathing = true;
      for (const seat of this.room.seats()) {
        if (seat.aboard || seat.inside || !inHollow(this.rules, seat.placed.x, seat.placed.z))
          continue;
        this.standing.set(seat.id, (this.standing.get(seat.id) ?? 0) + passed);
      }
      return false;
    }
    if (this.breathing) {
      this.breathing = false;
      const there = [...this.standing].filter(([, stood]) => stood >= hollow.stands);
      this.standing.clear();
      this.full = there.length > 0;
      if (this.full) this.events.filled();
      for (const [id] of there) this.stoodThere(id);
      return this.full;
    }
    if (!this.full || hour < hours.dawn || hour >= hours.sinks) return false;
    this.full = false;
    return true;
  }

  private stoodThere(id: string): void {
    const seat = this.room.seat(id);
    if (!seat) return;
    const count = this.count(seat) + 1;
    this.evenings.set(id, count);
    this.events.stood(seat, { ...newQuest(EVENINGS_RECORD), count });
    this.send(seat, { type: 'evenings', count, stood: true });
  }

  // ------------------------------------------------------------ what is said

  private get told(): DaylightMessage {
    const now = this.events.now();
    const beasts = [...this.runs].map(([beast, { since, ...run }]): BeastNow => {
      return { beast, ...run, ago: Math.round((now - since) * 100) / 100 };
    });
    return { type: 'now', full: this.full, beasts, ...(this.walking && { walk: true }) };
  }

  private tellAll(): void {
    const { told } = this;
    for (const seat of this.room.seats()) this.send(seat, told);
  }

  private send(seat: Seat, message: DaylightMessage): void {
    this.room.send(seat, ROOM.daylight, message);
  }

  private beast(index: number): Beast {
    const beast = this.rules.beasts[index];
    if (!beast) throw new Error(`there is no beast ${index}`);
    return this.walking ? onTheWalk(this.rules, beast) : beast;
  }

  private riders({ id }: Beast): Seat[] {
    return [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === id);
  }

  // ------------------------------------------------------------ development tools

  /** Has the ring have been full, or a player have stood in it so many evenings, or gives where a beast bows. */
  force(seat: Seat | undefined, change: unknown): { x: number; z: number } | undefined {
    const { full, evenings, beast } = (change ?? {}) as Record<string, unknown>;
    if (typeof full === 'boolean') this.full = full;
    if (seat && typeof evenings === 'number') {
      this.evenings.set(seat.id, evenings);
      this.send(seat, { type: 'evenings', count: evenings });
    }
    this.tellAll();
    const index = this.rules.beasts.findIndex(({ id }) => id === `beast-${beast}`);
    const one = this.rules.beasts[index];
    if (!one) return undefined;
    const [x, z] = bowSpot(this.rules, one, ownHour(this.runs.get(index), this.events.hour()));
    return { x, z };
  }
}
