import type { Boat, Boss, MarkKind, MarkSizes, RodStats } from '@fishly/content';
import type { BossPhaseSecret, BossSecret, FightRules } from '@fishly/content/secret';
import { createFishPath, type FishPath, movementLeft } from '../fishPath.ts';
import { type Random, stream, streamSeed } from '../random.ts';
import type { Pose } from '../sail.ts';
import { type AttackSource, createAttacks } from './attacks.ts';
import { BedGround } from './bedGround.ts';
import type { BedEvent } from './bedWay.ts';
import type { BossGround, GroundTools } from './ground.ts';
import type { IceFloor, Lifted } from './iceFloor.ts';
import { IceGround } from './iceGround.ts';
import {
  copyLine,
  type LineAttack,
  type LineSetup,
  type LineState,
  lineSetup,
  playLine,
  startLine,
  TRACK,
} from './line.ts';
import type { Laid, Mark, Spot } from './marks.ts';
import type { BossWork } from './messages.ts';
import { NaveGround } from './naveGround.ts';
import type { NaveEvent, NaveSide } from './naveWay.ts';
import { RingGround } from './ringGround.ts';
import { SeaGround } from './seaGround.ts';
import type { SeaEvent } from './seaWay.ts';
import { createSong, type SongNote, type SongSource } from './song.ts';

/**
 * A whole fight with a great boss, from its rearing up to its end, for
 * everybody in it. The room runs it on its own clock and passes on what it
 * says; `pnpm boss` runs the same with stand-in players. Server only.
 *
 * By turns the boss is on everybody's line, and loose. On the line it is a
 * rolling replay: the room plays each player's line about a second behind now,
 * from the presses it has heard. A press for a step already played counts from
 * the next one, and the page is told where its line really stands.
 *
 * What it is fought on, and so how it strikes, is a `BossGround`.
 */

export type BossStage = 'entrance' | 'line' | 'loose' | 'shatter' | 'won' | 'sunk';

/** Steps the room plays a line behind now, so that presses on a slow connection still count. */
const BEHIND = 60;
/** Steps of the path sent ahead of now, and how often more of it is sent. */
const AHEAD = 90;
const SEND_EVERY = 30;
/** Notes of a song are sent further ahead, since a page shows them on their way. */
const NOTES_AHEAD = 120;
/** Steps from a throw until the line holds. */
const TAKES_HOLD = 6;
/** Somebody who has left the lair this long ago is still in the fight, in seconds. */
const KEPT = 20;
/** Somebody who pulls nothing for this long is not counted for its strength. */
const IDLE = 75;
const NEWLY = 40;
/** Seconds between two looks at who stands in a mark: only somebody inside both times is struck. */
const LOOKS = 0.25;
/** What is left of a phase that nothing but a line takes off it. */
const LEAST_LEFT = 0.08;
/** The most a slow connection is waited for, in seconds. */
const MOST_LAG = 0.45;
/** Seconds after a hit in which nothing else strikes. */
const SPARED = 1.3;

/** What the fight has to say. `to` is one player; without it, everybody. */
export type BossEvent =
  /** The next steps of the path, from a step of this turn on, and the attacks that show in them. */
  | {
      type: 'path';
      turn: number;
      now: number;
      from: number;
      path: number[];
      attacks: LineAttack[];
      /** With a boss that sings, the notes that come next. */
      notes?: SongNote[];
    }
  /** A player's line holds from this step. */
  | { type: 'line'; to: string; turn: number; from: number; setup: LineSetup }
  /** Where a player's line really stands. */
  | { type: 'fix'; to: string; turn: number; line: LineState; holding: boolean }
  | { type: 'marks'; marks: Mark[] }
  | { type: 'struck'; to: string; by: 'mark' | 'snap'; flames: number }
  /** A knocked-out player wakes, elsewhere. */
  | { type: 'wakes'; to: string }
  /** On ice: how the floor is now, who it has its eyes on and for how long, and somebody who has begun to saw. */
  | ({ type: 'floor' } & IceFloor)
  | { type: 'eyes'; on: string; seconds: number }
  | { type: 'saws'; by: string; x: number; z: number; seconds: number }
  /** The floor went from under a player, and they are put on another piece of it. */
  | ({ type: 'lifted'; to: string } & Lifted)
  | SeaEvent
  | NaveEvent
  | BedEvent;

/** The boat somebody is aboard, and where that is. */
export interface FightBoat {
  /** Its owner's id, who alone sails it. */
  id: string;
  boat: Boat;
  at: Pose;
  /** This is the one who sails it; and whether they are aboard at all. */
  helm: boolean;
  manned: boolean;
}

/** Where somebody stands, and on what. */
export interface Place extends Spot {
  boat?: FightBoat | undefined;
}

export interface BossFighter extends Place {
  id: string;
  /** In the lair, and on their feet. */
  there: boolean;
  flames: number;
  /** Until when they lie where they fell. */
  downUntil: number | undefined;
  /** Seconds they have pulled and been there, and how often they were hit. */
  pulled: number;
  stayed: number;
  hits: number;
}

interface Running {
  from: number;
  setup: LineSetup;
  state: LineState;
  holding: boolean;
  /** Presses heard and not yet played, in order. */
  presses: { step: number; held: boolean }[];
  lastPress: number;
  /** A press came too late: the page has to be told. */
  late: boolean;
}

interface Fighter extends BossFighter {
  rod: Pick<RodStats, 'control' | 'calm'>;
  line: Running | undefined;
  recastAt: number;
  cameAt: number;
  leftAt: number;
  pulledAt: number;
  lag: number;
  sparedUntil: number;
}

interface Landing {
  mark: Mark;
  at: number;
  /** It has come down, and its ground has been told. */
  isDown?: true;
  /** For each player, the looks taken so far and whether they stood in it at the last. */
  looks: Map<string, { taken: number; inside: boolean }>;
}

export interface BossFightOptions {
  boss: Boss;
  secret: BossSecret;
  /** How each behaviour moves the mark along the bar. */
  moves: FightRules;
  seed: number;
  /** Seconds on any clock that only goes forward. */
  now: number;
  /** In the Nave, the side that it takes. */
  side?: NaveSide;
}

export class BossFight {
  readonly boss: Boss;
  stage: BossStage = 'entrance';
  /** When this stage began, and when the fight did. */
  stageAt: number;
  readonly startedAt: number;
  phase = 0;
  /** What is left of the face in front, from 1 to 0. */
  strength = 1;
  /** The way it faces. On a ring, the middle of one of its sides. */
  facing = 0;
  /** Counts the turns on the line. */
  turn = 0;

  private readonly secret: BossSecret;
  private readonly ground: BossGround;
  private readonly moves: FightRules;
  private readonly seed: number;
  private readonly random: Random;
  private readonly fighters = new Map<string, Fighter>();
  private events: BossEvent[] = [];

  private path: FishPath | undefined;
  private source: AttackSource | undefined;
  private steps: number[] = [];
  private attacks: LineAttack[] = [];
  private song: SongSource | undefined;
  private notes: SongNote[] = [];
  private sentUntil = 0;
  private pathSent = 0;
  /** The strength at which it breaks loose in this turn: half way, and at the end. */
  private bound = 0.5;

  private landings: Landing[] = [];
  private marked = 0;
  private readonly seen = new Set<MarkKind>();
  private emptySince: number;
  private last: number;

  constructor({ boss, secret, moves, seed, now, side = 1 }: BossFightOptions) {
    this.boss = boss;
    this.secret = secret;
    this.moves = moves;
    this.seed = seed;
    this.random = stream(seed, 'boss');
    this.stageAt = now;
    this.startedAt = now;
    this.emptySince = now;
    this.last = now;
    this.ground = this.groundOf(boss, side);
  }

  private groundOf(boss: Boss, side: NaveSide): BossGround {
    const fight = this;
    const tools = <B extends Boss>(own: B): GroundTools<B> => ({
      boss: own,
      secret: this.secret,
      side,
      random: this.random,
      phase: () => this.phaseSecret,
      number: () => this.phase,
      standing: () => this.standing(),
      counted: () => this.counted,
      warning: this.warningOf,
      lay: (now, laid) => this.lay(now, laid),
      say: (event) => this.events.push(event),
      get facing() {
        return fight.facing;
      },
      set facing(way) {
        fight.facing = way;
      },
      weaken: (share) => {
        this.strength = Math.min(this.strength, Math.max(LEAST_LEFT, this.strength - share));
      },
      left: () => this.strength,
      finish: () => {
        if (this.stage === 'loose') this.strength = 0;
      },
      mend: (share) => {
        this.strength = Math.min(this.strength > 0.5 ? 1 : 0.5, this.strength + share);
      },
      hurt: (one, now) => {
        const own = this.fighters.get(one.id);
        if (own && now >= own.sparedUntil) this.hurt(own, 'mark', now);
      },
      hasLine: (id) => this.hasLine(id),
      letGo: (id) => {
        const own = this.fighters.get(id);
        if (!own?.line) return;
        own.line = undefined;
        this.events.push({ type: 'off', to: id });
      },
    });
    if (boss.ground === 'ring') return new RingGround(tools(boss));
    if (boss.ground === 'nave') return new NaveGround(tools(boss));
    if (boss.ground === 'bed') return new BedGround(tools(boss));
    return boss.ground === 'ice' ? new IceGround(tools(boss)) : new SeaGround(tools(boss));
  }

  // -------------------------------------------------------------- the players

  /** Says where a player is, and what they fish with. Everybody the room has is put in here. */
  put(
    id: string,
    x: number,
    z: number,
    rod: Pick<RodStats, 'control' | 'calm'>,
    now: number,
    boat?: FightBoat,
  ): void {
    const inside = this.ground.holds({ x, z, boat });
    let one = this.fighters.get(id);
    if (!one) {
      if (!inside) return;
      one = {
        id,
        x,
        z,
        boat,
        rod,
        there: true,
        flames: this.boss.flames,
        downUntil: undefined,
        pulled: 0,
        stayed: 0,
        hits: 0,
        line: undefined,
        recastAt: 0,
        cameAt: now,
        leftAt: now,
        pulledAt: Number.NEGATIVE_INFINITY,
        lag: 0,
        sparedUntil: 0,
      };
      this.fighters.set(id, one);
      this.catchUp(id, now);
    }
    one.x = x;
    one.z = z;
    one.boat = boat;
    one.rod = rod;
    if (one.downUntil !== undefined) return;
    if (inside && !one.there) {
      one.cameAt = now;
      one.there = true;
      this.catchUp(id, now);
    } else if (!inside && one.there) {
      one.there = false;
      one.leftAt = now;
      one.line = undefined;
      this.ground.gone?.(id);
    }
  }

  /** A player has left the server for good. */
  remove(id: string): void {
    this.ground.gone?.(id);
    this.fighters.delete(id);
  }

  /** A player's connection dropped: their line is gone, and they stand where they stood. */
  drop(id: string): void {
    this.ground.gone?.(id);
    const one = this.fighters.get(id);
    if (one) one.line = undefined;
  }

  fighter(id: string): Readonly<BossFighter> | undefined {
    return this.fighters.get(id);
  }

  everybody(): readonly Readonly<BossFighter>[] {
    return [...this.fighters.values()];
  }

  /** Where its head lies, for lines thrown at it. */
  headAt(): Spot {
    return this.ground.headAt();
  }

  /** Everything about the ground that somebody has to know who comes to see it. */
  news(): BossEvent[] {
    return this.ground.news?.() ?? [];
  }

  /** A player begins to saw a hole before them, where there is ice to saw. */
  saw(id: string, facing: number, now: number): void {
    const one = this.fighters.get(id);
    if (!one?.there || one.downUntil !== undefined || one.line || this.isOver) return;
    this.ground.saw?.(one, facing, now);
  }

  /** A player uses what stands by them, where a boss is fought by such things. */
  work(id: string, what: BossWork, now: number): void {
    const one = this.fighters.get(id);
    if (!one?.there || one.downUntil !== undefined || this.isOver) return;
    const before = one.pulled;
    this.ground.work?.(one, what, now);
    if (one.pulled > before) one.pulledAt = now;
  }

  /** Whether it draws a boat along now, which then goes faster than it could by itself. */
  tows(boat: string): boolean {
    return this.stage === 'line' && this.ground.tows?.(boat) === true;
  }

  /** Whether a spot belongs to the fight, for whoever would do something else there. */
  claims(spot: Place): boolean {
    return this.ground.claims?.(spot) ?? this.ground.holds(spot);
  }

  /** Whether somebody has a part in it, and does not only stand by. */
  tookPart(id: string): boolean {
    return this.fighters.has(id) && this.ground.tookPart?.(id) !== false;
  }

  hasLine(id: string): boolean {
    return this.fighters.get(id)?.line !== undefined;
  }

  /** How long a message takes to a player's page and back, in seconds. */
  setLag(id: string, seconds: number): void {
    const one = this.fighters.get(id);
    if (one) one.lag = Math.min(MOST_LAG, Math.max(0, seconds));
  }

  /** Whether a player did enough to be counted among those who fought. */
  helped(id: string): boolean {
    const one = this.fighters.get(id);
    const { pulling, there } = this.secret.helped;
    return one !== undefined && (one.pulled >= pulling || one.stayed >= there);
  }

  /** The players its strength is measured by. */
  get counted(): number {
    let count = 0;
    for (const one of this.fighters.values()) if (this.counts(one)) count++;
    return Math.max(1, count);
  }

  private counts(one: Fighter): boolean {
    const now = this.last;
    if (this.ground.tookPart?.(one.id) === false) return false;
    if (!one.there && one.downUntil === undefined && now - one.leftAt > KEPT) return false;
    return now - one.pulledAt < IDLE || now - one.cameAt < NEWLY;
  }

  // -------------------------------------------------------------- the line

  /**
   * Throws a player's line at it. Any line that lands while it lies hooked takes hold at
   * once; where it is let down, only with the right share of it out.
   */
  cast(id: string, now: number, out?: number): boolean {
    const one = this.fighters.get(id);
    if (!one || this.stage !== 'line' || one.line || !one.there) return false;
    if (one.downUntil !== undefined || now < one.recastAt) return false;
    if (!this.ground.mayCast(one, out)) return false;
    const from = this.stepAt(now) + TAKES_HOLD;
    const setup = lineSetup(this.boss.line, one.rod, movementLeft(one.rod.calm, this.moves));
    one.line = {
      from,
      setup,
      state: startLine(setup, from),
      holding: false,
      presses: [],
      lastPress: -1,
      late: false,
    };
    this.events.push({ type: 'line', to: id, turn: this.turn, from, setup });
    this.ground.took?.(one, now);
    return true;
  }

  /** A player pressed or let go, on a step of this turn. */
  press(id: string, turn: number, step: number, held: boolean): void {
    const line = this.fighters.get(id)?.line;
    // Out of order, of another turn, or on a step not sent yet: not a press this game makes.
    if (!line || turn !== this.turn || step < line.lastPress || step >= this.sentUntil) return;
    line.lastPress = step;
    if (step < line.state.step) line.late = true;
    line.presses.push({ step, held });
  }

  private stepAt(now: number): number {
    return Math.max(0, Math.floor((now - this.stageAt) * this.boss.line.stepsPerSecond));
  }

  private hook(now: number): void {
    this.enter('line', now);
    this.turn++;
    const secret = this.phaseSecret;
    const { tempo, behaviours } = secret;
    const seed = streamSeed(this.seed, `turn ${this.turn}`);
    const rate = this.boss.line.stepsPerSecond;
    // The path is everybody's alike: each rod's Calm is taken out of it afterwards.
    this.path = createFishPath(seed, { stamina: 1, tempo, behaviours }, 0, this.moves, rate);
    // A boss that sings does nothing to a bar, for there is none.
    this.source = secret.song ? undefined : createAttacks(secret, seed, rate);
    this.song = secret.song && createSong(secret, seed, rate);
    this.notes = [];
    this.steps = [];
    this.attacks = [];
    this.sentUntil = 0;
    this.pathSent = 0;
    this.bound = this.strength > 0.5 ? 0.5 : 0;
    this.ground.hook();
    for (const one of this.fighters.values()) one.line = undefined;
    this.sendPath(now);
  }

  private sendPath(now: number): void {
    const step = this.stepAt(now);
    if (this.sentUntil > 0 && step < this.pathSent + SEND_EVERY) return;
    this.pathSent = step;
    const { path, source, song } = this;
    if (!path) return;
    const from = this.sentUntil;
    const until = step + AHEAD;
    for (let i = from; i < until; i++) this.steps.push(Math.round(path.next() * TRACK));
    const attacks = source?.until(until) ?? [];
    this.attacks.push(...attacks);
    const notes = song?.until(until + NOTES_AHEAD);
    if (notes) this.notes.push(...notes);
    this.sentUntil = until;
    const sent = this.steps.slice(from, until);
    this.events.push({
      ...{ type: 'path', turn: this.turn, now: step, from, path: sent, attacks },
      ...(notes && { notes }),
    });
  }

  /** Sends somebody who comes into a turn what the others have already. */
  private catchUp(to: string, now: number): void {
    if (this.stage !== 'line' || this.sentUntil === 0) return;
    const step = this.stepAt(now);
    const from = Math.min(step, this.sentUntil);
    const attacks = this.attacks.filter(({ until }) => until > step);
    const path = this.steps.slice(from, this.sentUntil);
    const notes = this.song && this.notes.filter((note) => note.until > step);
    const event = {
      ...({ type: 'path', turn: this.turn, now: step, from, path, attacks } as const),
      ...(notes && { notes }),
    };
    this.toOne.push({ to, event });
  }
  /** Paths for one player alone. */
  private toOne: { to: string; event: BossEvent }[] = [];

  private playLines(now: number): void {
    if (this.strength <= 0) return;
    const until = Math.min(this.stepAt(now) - BEHIND, this.sentUntil);
    const rate = this.boss.line.stepsPerSecond;
    const { pullSeconds } = this.phaseSecret;
    const { alone, eachMore } = this.secret;
    const { counted } = this;
    const needed = counted === 1 ? alone : 1 + eachMore * (counted - 1);
    const pull = 1 / (pullSeconds * rate * needed);
    const score = { path: this.steps, attacks: this.attacks, notes: this.notes };
    for (const one of this.fighters.values()) {
      const { line } = one;
      if (!line) continue;
      const { state } = line;
      while (state.step < until && !state.snapped && this.strength > this.bound) {
        for (let press = line.presses[0]; press && press.step <= state.step; ) {
          line.holding = press.held;
          line.presses.shift();
          press = line.presses[0];
        }
        playLine(state, line.setup, score, line.holding);
        if (state.inside) {
          this.strength -= pull;
          one.pulled += 1 / rate;
          one.pulledAt = now;
        }
      }
      if (state.snapped) {
        one.line = undefined;
        one.recastAt = this.stageAt + state.step / rate + this.boss.line.recastSeconds;
        this.hurt(one, 'snap', now);
      } else if (line.late) {
        line.late = false;
        const { turn } = this;
        this.events.push({
          type: 'fix',
          to: one.id,
          turn,
          line: copyLine(state),
          holding: line.holding,
        });
      }
    }
  }

  // -------------------------------------------------------------- loose

  private breakLoose(now: number): void {
    this.enter('loose', now);
    for (const one of this.fighters.values()) one.line = undefined;
    this.ground.breakLoose(now);
  }

  private standing(): Fighter[] {
    return [...this.fighters.values()].filter(
      ({ there, downUntil }) => there && downUntil === undefined,
    );
  }

  private lay(now: number, laid: readonly Laid[]): readonly Mark[] {
    const marks = laid.map((one): Mark => ({ ...one, id: ++this.marked }));
    for (const { kind } of marks) this.seen.add(kind);
    for (const mark of marks) {
      this.landings.push({ mark, at: now + mark.lands, looks: new Map() });
    }
    this.events.push({ type: 'marks', marks });
    return marks;
  }

  /** The first time a fight shows a kind of mark it takes half as long again. */
  private readonly warningOf = (kind: MarkKind): number => {
    const marks: Partial<MarkSizes<MarkKind>> = this.boss.marks;
    const warning = marks[kind]?.warning ?? 2;
    return this.seen.has(kind) ? warning : warning * 1.5;
  };

  private judge(now: number): void {
    for (const landing of this.landings) {
      const { mark, at, looks } = landing;
      if (now >= at && !landing.isDown) {
        landing.isDown = true;
        this.ground.landed?.(mark, now);
      }
      const most = 1 + Math.floor((mark.lasts ?? 0) / LOOKS);
      for (const one of this.standing()) {
        const look = looks.get(one.id) ?? { taken: 0, inside: false };
        looks.set(one.id, look);
        const later = this.ground.later?.(mark, one) ?? 0;
        if (look.taken > most || now < at + later + one.lag + look.taken * LOOKS) continue;
        look.taken++;
        const inside = this.ground.isHit(mark, one);
        if (inside && look.inside && now >= one.sparedUntil) this.hurt(one, 'mark', now);
        look.inside = inside;
      }
    }
    this.landings = this.landings.filter(
      ({ mark, at }) =>
        now < at + (mark.lasts ?? 0) + (this.ground.later?.(mark) ?? 0) + MOST_LAG + LOOKS * 3,
    );
  }

  private hurt(one: Fighter, by: 'mark' | 'snap', now: number): void {
    one.hits++;
    if (by === 'snap' || !this.ground.spares?.(one)) one.flames--;
    one.sparedUntil = now + SPARED;
    this.ground.struck?.(one.id, by, now);
    this.events.push({ type: 'struck', to: one.id, by, flames: one.flames });
    if (one.flames > 0) return;
    one.line = undefined;
    one.downUntil = now + this.boss.seconds.down;
  }

  // -------------------------------------------------------------- the turns

  /** Lets time pass until `now`, and gives all there is to say. Call many times a second. */
  tick(now: number): { to?: string; event: BossEvent }[] {
    const passed = Math.max(0, now - this.last);
    this.last = now;
    for (const one of this.fighters.values()) this.keep(one, now, passed);
    if (!this.isOver) {
      this.ground.tick?.(now);
      this.play(now);
    }
    const out: { to?: string; event: BossEvent }[] = this.events.map((event) =>
      'to' in event ? { to: event.to, event } : { event },
    );
    out.push(...this.toOne);
    this.events = [];
    this.toOne = [];
    return out;
  }

  get isOver(): boolean {
    return this.stage === 'won' || this.stage === 'sunk';
  }

  private play(now: number): void {
    const { seconds } = this.boss;
    if (this.standing().length > 0) this.emptySince = now;
    const stays = now - this.startedAt < seconds.stays;
    if (!stays || now - this.emptySince > seconds.alone) {
      this.end('sunk', now);
      return;
    }
    const since = now - this.stageAt;
    switch (this.stage) {
      case 'entrance':
        if (since >= seconds.entrance) this.begin(now);
        break;
      case 'line':
        this.sendPath(now);
        this.playLines(now);
        if (this.ground.strikesOnLine) this.judge(now);
        if (this.strength <= 0) this.breakMask(now);
        else if (this.strength <= this.bound || since >= this.liesFor) {
          this.breakLoose(now);
        }
        break;
      case 'loose':
        {
          const isStill = this.ground.strike(now);
          this.judge(now);
          if (this.strength <= 0) this.breakMask(now);
          else if (isStill) this.hook(now);
        }
        break;
      case 'shatter':
        this.judge(now);
        if (since >= seconds.shatter) this.begin(now);
        break;
    }
  }

  /** A phase begins, on the line or loose. */
  private begin(now: number): void {
    if (this.phaseSecret.loose) this.breakLoose(now);
    else this.hook(now);
  }

  private get liesFor(): number {
    return this.ground.lies?.() ?? this.secret.hookedSeconds;
  }

  private keep(one: Fighter, now: number, passed: number): void {
    if (one.downUntil !== undefined && now >= one.downUntil) {
      one.downUntil = undefined;
      one.flames = this.boss.flames;
      one.there = false;
      one.leftAt = now;
      this.events.push({ type: 'wakes', to: one.id });
    }
    if (!one.there || one.downUntil !== undefined) return;
    if (this.ground.tookPart?.(one.id) !== false) one.stayed += passed;
    const before = one.pulled;
    this.ground.keep(one, now);
    if (one.pulled > before) one.pulledAt = now;
  }

  private breakMask(now: number): void {
    this.strength = 0;
    if (this.phase + 1 >= this.boss.phases.length) {
      this.end('won', now);
      return;
    }
    for (const one of this.fighters.values()) {
      one.line = undefined;
      if (one.downUntil === undefined) one.flames = Math.min(this.boss.flames, one.flames + 1);
    }
    this.phase++;
    this.strength = 1;
    this.enter('shatter', now);
    this.ground.phase?.(now);
  }

  private end(stage: 'won' | 'sunk', now: number): void {
    for (const one of this.fighters.values()) {
      one.line = undefined;
      // Whoever lies there as it ends gets up again where they are.
      if (one.downUntil !== undefined) one.downUntil = now;
    }
    this.enter(stage, now);
    this.ground.end?.();
  }

  private enter(stage: BossStage, now: number): void {
    this.stage = stage;
    this.stageAt = now;
    if (stage !== 'line') this.landings = this.landings.filter(({ at }) => at <= now);
  }

  private get phaseSecret(): BossPhaseSecret {
    const found = this.secret.phases[this.phase];
    if (!found) throw new Error(`${this.boss.id} has no phase ${this.phase}`);
    return found;
  }
}
