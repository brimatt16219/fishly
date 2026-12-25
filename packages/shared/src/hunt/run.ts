import type { Hunt, HuntRules, RodStats } from '@fishly/content';
import type { FightRules, HuntSecret } from '@fishly/content/secret';
import { Pull, type PullEvent } from './pull.ts';
import { makeThing } from './things/index.ts';
import type { HuntMood, Thing } from './things/thing.ts';
import { fromBody, type Going, goneBy, type HuntWay, type OnWay, wayOf } from './way.ts';

/**
 * One visit of a great fish, from its coming up until it has gone. The room
 * runs it on its own clock and passes on what it says; `pnpm hunt` runs the
 * same with stand-in players. Server only.
 *
 * It keeps who did what. Whatever only one hunt has is a rule of its own in
 * `things`, which moves this along.
 */

/** A rod, as far as a hunt minds: how it reels, what it holds, and whether lava takes it. */
export type HuntRod = Pick<RodStats, 'control' | 'calm' | 'strength'> & { heatproof?: boolean };

/** A player, as a visit sees them. `id` lasts for as long as their part should. */
export interface HuntPlayer {
  id: string;
  x: number;
  z: number;
  rod: HuntRod;
  /** How far they throw, in metres. */
  casts: number;
  /** They can throw a line now: ashore, or aboard a boat that lies still. */
  ready: boolean;
  /** They are about, whatever they are doing. */
  near?: boolean;
}

/** What somebody has of a visit once it is over. */
export type HuntPart =
  /** One of its fish is theirs. */
  | 'lands'
  /** They helped, and it was landed. */
  | 'helped'
  /** They pulled or helped, and it got away. */
  | 'gone'
  /** It was too late for the fish it was, and is theirs as another. */
  | 'cooled'
  | 'none';

export type HuntEvent =
  | PullEvent
  | { type: 'snapped'; to: string }
  /** Somebody did its other work: whether it counted, and how often it has by now. */
  | { type: 'worked'; to: string; good: boolean; count: number };

export interface HuntSaid {
  to?: string;
  event: HuntEvent;
}

interface Part extends HuntPlayer {
  /** Seconds they have pulled with the mark in the bar. */
  pulled: number;
  pulledAt: number;
  worked: number;
  landed: boolean;
  seenAt: number;
}

export interface HuntRunOptions {
  hunt: Hunt;
  secret: HuntSecret;
  rules: HuntRules;
  moves: FightRules;
  seed: number;
  /** Seconds on any clock that only goes forward. It comes up now. */
  now: number;
  /** Players in the sea as it comes up. */
  players: number;
  /** The lightest of its fish, in kilograms: a rod weaker than that does not hold it. */
  kg: number;
  /** Seconds of its stay that are over already, for a room that opens in the middle of it. */
  late?: number;
  /** Which of its visits this is, for one that comes to another place each time. */
  turn?: number;
  /**
   * The number its turns at the line are counted from. No two great fish of a room may share a
   * turn: a page tells by it that a new one has begun, and would think itself minutes into it.
   */
  firstPull?: number;
}

/** Somebody who has pulled nothing for this long is not counted for its strength. */
const IDLE = 40;
/** A cast from this much farther than the page would allow is still good, in metres. */
const CAST_SLACK = 1.2;
/** Seconds from its last moment until nothing is left to see. */
const FAREWELL = 14;

export class HuntRun {
  readonly hunt: Hunt;
  readonly secret: HuntSecret;
  readonly way: HuntWay;
  readonly thing: Thing;
  readonly pull: Pull | undefined;
  readonly startedAt: number;
  readonly seed: number;
  readonly turn: number;
  /** Holes in the ice over its way, for the one that goes under ice. */
  holes: readonly { id: number; x: number; z: number }[] = [];
  readonly endsAt: number;
  going: Going;
  mood: HuntMood = 'swims';
  moodAt: number;
  /** What is left of it, or of this meeting, from 1 to 0. */
  strength = 1;
  /** When it was landed, or left. */
  overAt: number | undefined;
  won = false;
  /** What there is to say of the last throw that was for nothing, if anything. */
  refusal: string | undefined;
  private readonly kg: number;
  private readonly parts = new Map<string, Part>();
  private said: HuntSaid[] = [];
  private now: number;

  constructor({
    hunt,
    secret,
    rules,
    moves,
    seed,
    now,
    players,
    kg,
    late = 0,
    turn = 0,
    firstPull = 0,
  }: HuntRunOptions) {
    this.kg = kg;
    this.hunt = hunt;
    this.secret = secret;
    this.way = wayOf(hunt);
    this.now = now;
    this.seed = seed;
    this.turn = turn;
    this.startedAt = now;
    this.moodAt = now;
    this.endsAt = now + Math.max(0, hunt.stays - late);
    this.going = { along: hunt.way.speed * late, speed: hunt.way.speed, since: now };
    if (secret.pull) {
      this.pull = new Pull({ rules: rules.line, how: secret.pull, moves, seed, first: firstPull });
    }
    this.thing = makeThing(this, Math.max(1, players));
    this.thing.begin(now);
  }

  /** The moment it is at, for what a rule says of now. */
  get time(): number {
    return this.now;
  }

  // -------------------------------------------------------------- where it is

  /** Metres along its way now. */
  along(now = this.now): number {
    return goneBy(this.going, now);
  }

  at(now = this.now): OnWay {
    return this.way.at(this.along(now));
  }

  /** It goes on from where it is, at another speed. */
  setSpeed(speed: number, now: number): void {
    if (speed === this.going.speed) return;
    this.going = { along: this.along(now), speed, since: now };
  }

  /** It is at this place of its way now, and goes on from there. */
  place(along: number, speed: number, now: number): void {
    this.going = { along, speed, since: now };
  }

  /** How far a spot is from its body, in metres: 0 or less under it. */
  away(x: number, z: number, now = this.now): number {
    return fromBody(this.hunt.body, this.at(now), x, z);
  }

  enter(mood: HuntMood, now: number): void {
    this.mood = mood;
    this.moodAt = now;
  }

  get isOver(): boolean {
    return this.overAt !== undefined;
  }

  /** Nothing of it is left to see, and it can be forgotten. */
  isDone(now: number): boolean {
    return this.overAt !== undefined && now - this.overAt > FAREWELL;
  }

  /** It is over: landed by all who pulled, or gone. */
  finish(won: boolean, now: number): void {
    if (this.isOver) return;
    this.won = won;
    this.overAt = now;
    this.pull?.stop();
    this.enter(won ? 'lands' : 'leaves', now);
  }

  // -------------------------------------------------------------- who is there

  /** Says where a player is, and what they fish with. */
  put(player: HuntPlayer): void {
    const known = this.parts.get(player.id);
    if (known) Object.assign(known, player, { seenAt: this.now });
    else {
      this.parts.set(player.id, {
        ...player,
        pulled: 0,
        pulledAt: Number.NEGATIVE_INFINITY,
        worked: 0,
        landed: false,
        seenAt: this.now,
      });
    }
  }

  player(id: string): Readonly<Part> | undefined {
    return this.parts.get(id);
  }

  everybody(): readonly Readonly<Part>[] {
    return [...this.parts.values()];
  }

  /** The players its strength is measured by: those pulling, and those who lately have. */
  get counted(): number {
    let count = 0;
    for (const { id, pulledAt } of this.parts.values()) {
      if (this.pull?.has(id) || this.now - pulledAt < IDLE) count++;
    }
    return Math.max(1, count);
  }

  /** Whether a player's rod can hold it at all. */
  holds({ strength, heatproof }: Pick<HuntRod, 'strength' | 'heatproof'>): boolean {
    if (this.hunt.dreamt) return true;
    return strength >= this.kg && (!this.hunt.heat || heatproof === true);
  }

  /** How many had a part in it. */
  get company(): number {
    return this.everybody().filter(({ id }) => this.partOf(id) !== 'none').length;
  }

  // -------------------------------------------------------------- what they do

  /** Throws a player's line at it, or lets it down by this share of what there is. Any that reaches it while it can be held takes hold at once. */
  cast(id: string, now: number, out?: number): boolean {
    const part = this.parts.get(id);
    this.refusal = undefined;
    if (!part?.ready || this.isOver || !this.pull || !this.holds(part.rod)) return false;
    const { reach, within = Number.POSITIVE_INFINITY } = this.hunt;
    const most = Math.min(within, part.casts + reach) + CAST_SLACK;
    if (this.away(part.x, part.z, now) > most) return false;
    if (!this.pull.holds) {
      this.refusal = this.thing.touched(now);
      return false;
    }
    if (this.pull.has(id)) return false;
    this.refusal = this.thing.misses(out);
    if (this.refusal !== undefined || !this.pull.cast(id, part.rod, now)) return false;
    this.thing.hooked(part, now);
    return true;
  }

  press(id: string, turn: number, step: number, held: boolean): void {
    this.pull?.press(id, turn, step, held);
  }

  /** A player's line is in, or they walked off. */
  drop(id: string): void {
    this.pull?.drop(id);
  }

  /** Its other work, which takes no rod. */
  work(id: string, now: number): void {
    const part = this.parts.get(id);
    if (!part || this.isOver) return;
    const good = this.thing.work(part, now);
    if (good === undefined) return;
    this.credit(id, good);
  }

  /** What somebody's work came to, for a rule that can say so only afterwards. */
  credit(id: string, good: boolean): void {
    const part = this.parts.get(id);
    if (!part) return;
    if (good) part.worked++;
    this.said.push({ to: id, event: { type: 'worked', to: id, good, count: part.worked } });
  }

  /** Somebody has landed one of those that everybody fights for themselves. */
  landed(id: string): void {
    const part = this.parts.get(id);
    if (part) part.landed = true;
  }

  /** What a player has of it, now that it is over. */
  partOf(id: string): HuntPart {
    const part = this.parts.get(id);
    if (!part) return 'none';
    if (part.landed) return 'lands';
    const { pull, works } = this.secret;
    const pulled = pull !== undefined && part.pulled >= pull.lands;
    if (this.won && pulled) return 'lands';
    // Half of a part is no fish, and is not nothing.
    const helped =
      (works > 0 && part.worked >= works) || (pull !== undefined && part.pulled >= pull.lands / 2);
    if (!helped) return 'none';
    // Where everybody lands their own, it was landed if anybody did.
    const landed = this.won || this.everybody().some((one) => one.landed);
    return landed ? 'helped' : 'gone';
  }

  // -------------------------------------------------------------- time

  /** Lets time pass until `now`, and gives all there is to say. Call many times a second. */
  tick(now: number): HuntSaid[] {
    this.now = now;
    if (!this.isOver) {
      this.thing.tick(now);
      if (this.pull) this.pullOn(this.pull, now);
      if (!this.isOver && now >= this.endsAt && this.thing.mayLeave) this.finish(false, now);
    } else this.thing.after(now);
    const { said } = this;
    this.said = [];
    return said;
  }

  private pullOn(pull: Pull, now: number): void {
    const { counted, secret } = this;
    const how = secret.pull;
    if (!how) return;
    const needed = counted === 1 ? how.alone : 1 + how.eachMore * (counted - 1);
    const each = 1 / (how.seconds * needed);
    const said = pull.tick(now, (id, seconds) => {
      const part = this.parts.get(id);
      if (part) {
        part.pulled += seconds;
        part.pulledAt = now;
      }
      this.strength = this.thing.drain(id, each * seconds);
      return this.strength > 0;
    });
    for (const one of said) {
      if ('snapped' in one) this.said.push({ to: one.to, event: { type: 'snapped', to: one.to } });
      else this.said.push(one);
    }
    if (this.strength <= 0) this.thing.tired(now);
  }
}
