import type { Boss, MarkKind, RodStats } from '@fishly/content';
import type { BossPhaseSecret, BossSecret, FightRules } from '@fishly/content/secret';
import { createFishPath, type FishPath, movementLeft } from '../fishPath.ts';
import { type Random, stream, streamSeed } from '../random.ts';
import { type AttackSource, createAttacks } from './attacks.ts';
import {
  type LineAttack,
  type LineSetup,
  type LineState,
  lineSetup,
  startLine,
  stepLine,
  TRACK,
} from './line.ts';
import {
  angleTo,
  inLair,
  isStruck,
  type Laid,
  layLunge,
  layTail,
  layWave,
  type Mark,
  onWay,
  sideAt,
} from './marks.ts';

/**
 * A whole fight with a great boss, from its rearing up to its end, for
 * everybody in it. The room runs it on its own clock and passes on what it
 * says; `pnpm boss` runs the same with stand-in players. Server only.
 *
 * By turns the boss is on everybody's line, and loose. On the line it is a
 * rolling replay: the room plays each player's line about a second behind now,
 * from the presses it has heard. A press for a step already played counts from
 * the next one, and the page is told where its line really stands.
 */

export type BossStage = 'entrance' | 'line' | 'loose' | 'shatter' | 'won' | 'sunk';

/** Steps the room plays a line behind now, so that presses on a slow connection still count. */
const BEHIND = 60;
/** Steps of the path sent ahead of now, and how often more of it is sent. */
const AHEAD = 90;
const SEND_EVERY = 30;
/** Steps from a throw until the line holds. */
const TAKES_HOLD = 6;
/** Somebody who has left the lair this long ago is still in the fight, in seconds. */
const KEPT = 20;
/** Somebody who pulls nothing for this long is not counted for its strength. */
const IDLE = 75;
const NEWLY = 40;
/** Seconds between two looks at who stands in a mark: only somebody inside both times is struck. */
const LOOKS = 0.25;
/** The most a slow connection is waited for, in seconds. */
const MOST_LAG = 0.45;
/** Seconds after a hit in which nothing else strikes. */
const SPARED = 1.3;
/** Waiting on the way in for this long brings the tail down. */
const LINGERS = 3;
/** Seconds after the lunge lands until it can be hooked again. */
const HOOKED_AFTER = 0.5;

/** What the fight has to say. `to` is one player; without it, everybody. */
export type BossEvent =
  /** The next steps of the path, from a step of this turn on, and the attacks that show in them. */
  | { type: 'path'; turn: number; now: number; from: number; path: number[]; attacks: LineAttack[] }
  /** A player's line holds from this step. */
  | { type: 'line'; to: string; turn: number; from: number; setup: LineSetup }
  /** Where a player's line really stands. */
  | { type: 'fix'; to: string; turn: number; line: LineState; holding: boolean }
  | { type: 'marks'; marks: Mark[] }
  | { type: 'struck'; to: string; by: 'mark' | 'snap'; flames: number }
  /** A knocked-out player wakes, elsewhere. */
  | { type: 'wakes'; to: string };

export interface BossFighter {
  id: string;
  x: number;
  z: number;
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
  onWaySince: number | undefined;
}

interface Landing {
  mark: Mark;
  at: number;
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
  /** The way it faces: the middle of one of the ring's sides. */
  facing: number;
  /** Counts the turns on the line. */
  turn = 0;

  private readonly secret: BossSecret;
  private readonly moves: FightRules;
  private readonly seed: number;
  private readonly random: Random;
  private readonly fighters = new Map<string, Fighter>();
  private events: BossEvent[] = [];

  private path: FishPath | undefined;
  private source: AttackSource | undefined;
  private steps: number[] = [];
  private attacks: LineAttack[] = [];
  private sentUntil = 0;
  private pathSent = 0;
  /** The strength at which it breaks loose in this turn: half way, and at the end. */
  private bound = 0.5;

  private wavesLeft = 0;
  private nextWaveAt = 0;
  private lungeAt: number | undefined;
  private tailUntil = 0;
  private landings: Landing[] = [];
  private marked = 0;
  private readonly seen = new Set<MarkKind>();
  private emptySince: number;
  private last: number;

  constructor({ boss, secret, moves, seed, now }: BossFightOptions) {
    this.boss = boss;
    this.secret = secret;
    this.moves = moves;
    this.seed = seed;
    this.random = stream(seed, 'boss');
    this.stageAt = now;
    this.startedAt = now;
    this.emptySince = now;
    this.last = now;
    // It comes up looking down the way that everybody comes by.
    this.facing = boss.arena.way.angle;
  }

  // -------------------------------------------------------------- the players

  /** Says where a player is, and what they fish with. Everybody the room has is put in here. */
  put(
    id: string,
    x: number,
    z: number,
    rod: Pick<RodStats, 'control' | 'calm'>,
    now: number,
  ): void {
    const inside = inLair(this.boss, { x, z });
    let one = this.fighters.get(id);
    if (!one) {
      if (!inside) return;
      one = {
        id,
        x,
        z,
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
        onWaySince: undefined,
      };
      this.fighters.set(id, one);
      this.catchUp(id, now);
    }
    one.x = x;
    one.z = z;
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
    }
  }

  /** A player has left the server for good. */
  remove(id: string): void {
    this.fighters.delete(id);
  }

  /** A player's connection dropped: their line is gone, and they stand where they stood. */
  drop(id: string): void {
    const one = this.fighters.get(id);
    if (one) one.line = undefined;
  }

  fighter(id: string): Readonly<BossFighter> | undefined {
    return this.fighters.get(id);
  }

  everybody(): readonly Readonly<BossFighter>[] {
    return [...this.fighters.values()];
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
    if (!one.there && one.downUntil === undefined && now - one.leftAt > KEPT) return false;
    return now - one.pulledAt < IDLE || now - one.cameAt < NEWLY;
  }

  // -------------------------------------------------------------- the line

  /** Throws a player's line at it. Any line that lands while it lies hooked takes hold at once. */
  cast(id: string, now: number): boolean {
    const one = this.fighters.get(id);
    if (!one || this.stage !== 'line' || one.line || !one.there) return false;
    if (one.downUntil !== undefined || now < one.recastAt) return false;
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
    this.source = createAttacks(secret, seed, rate);
    this.steps = [];
    this.attacks = [];
    this.sentUntil = 0;
    this.pathSent = 0;
    this.bound = this.strength > 0.5 ? 0.5 : 0;
    this.facing = this.busiestSide();
    for (const one of this.fighters.values()) one.line = undefined;
    this.sendPath(now);
  }

  private sendPath(now: number): void {
    const step = this.stepAt(now);
    if (this.sentUntil > 0 && step < this.pathSent + SEND_EVERY) return;
    this.pathSent = step;
    const { path, source } = this;
    if (!path || !source) return;
    const from = this.sentUntil;
    const until = step + AHEAD;
    for (let i = from; i < until; i++) this.steps.push(Math.round(path.next() * TRACK));
    const attacks = source.until(until);
    this.attacks.push(...attacks);
    this.sentUntil = until;
    const sent = this.steps.slice(from, until);
    this.events.push({ type: 'path', turn: this.turn, now: step, from, path: sent, attacks });
  }

  /** Sends somebody who comes into a turn what the others have already. */
  private catchUp(to: string, now: number): void {
    if (this.stage !== 'line' || this.sentUntil === 0) return;
    const step = this.stepAt(now);
    const from = Math.min(step, this.sentUntil);
    const attacks = this.attacks.filter(({ until }) => until > step);
    const path = this.steps.slice(from, this.sentUntil);
    const event = { type: 'path', turn: this.turn, now: step, from, path, attacks } as const;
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
        stepLine(state, line.setup, this.steps[state.step] ?? 500, this.attacks, line.holding);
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
          line: { ...state },
          holding: line.holding,
        });
      }
    }
  }

  // -------------------------------------------------------------- loose

  private breakLoose(now: number): void {
    this.enter('loose', now);
    for (const one of this.fighters.values()) {
      one.line = undefined;
      one.onWaySince = undefined;
    }
    this.wavesLeft = this.phaseSecret.count;
    this.nextWaveAt = now + this.secret.firstStrike;
    this.lungeAt = undefined;
    this.tailUntil = 0;
    this.facing = this.somebodysSide();
  }

  private standing(): Fighter[] {
    return [...this.fighters.values()].filter(
      ({ there, downUntil }) => there && downUntil === undefined,
    );
  }

  private lay(now: number, laid: readonly Laid[]): void {
    const marks = laid.map((one): Mark => ({ ...one, id: ++this.marked }));
    for (const { kind } of marks) this.seen.add(kind);
    for (const mark of marks) {
      this.landings.push({ mark, at: now + mark.lands, looks: new Map() });
    }
    this.events.push({ type: 'marks', marks });
  }

  /** The first time a fight shows a kind of mark it takes half as long again. */
  private readonly warningOf = (kind: MarkKind): number => {
    const { warning } = this.boss.marks[kind];
    return this.seen.has(kind) ? warning : warning * 1.5;
  };

  private strike(now: number): void {
    const { random, facing, boss, warningOf: warning } = this;
    const onRing = this.standing().filter((one) => !onWay(boss, one));
    const of = { boss, random, facing, spots: onRing, count: this.counted, warning };
    if (now >= this.tailUntil && this.lungeAt === undefined) {
      const waits = this.standing().some(
        ({ onWaySince }) => onWaySince !== undefined && now - onWaySince > LINGERS,
      );
      if (waits) {
        const tail = layTail(of);
        this.tailUntil = now + tail.lands + 1.5;
        this.lay(now, [tail]);
      }
    }
    if (now < this.nextWaveAt) return;
    const { waves, every, together } = this.phaseSecret;
    if (this.wavesLeft > 0) {
      this.wavesLeft--;
      const first = Math.floor(random() * waves.length);
      const kinds = [waves[first], waves[(first + 1) % waves.length]].slice(0, together);
      const laid = kinds.flatMap((kind) => (kind ? layWave(kind, of) : []));
      // A grasp takes the whole ring, so nothing else comes with it.
      const grasp = laid.find(({ kind }) => kind === 'grasp');
      const marks = grasp ? [grasp] : laid;
      this.lay(now, marks);
      const slowest = Math.max(...marks.map(({ lands }) => lands), 0);
      this.nextWaveAt = now + Math.max(every, slowest + 0.7);
      return;
    }
    if (this.lungeAt === undefined) {
      this.facing = this.somebodysSide();
      const lunge = layLunge({ ...of, facing: this.facing });
      this.lungeAt = now + lunge.lands;
      this.lay(now, [lunge]);
    }
  }

  private judge(now: number): void {
    for (const landing of this.landings) {
      const { mark, at, looks } = landing;
      const most = 1 + Math.floor((mark.lasts ?? 0) / LOOKS);
      for (const one of this.standing()) {
        const look = looks.get(one.id) ?? { taken: 0, inside: false };
        looks.set(one.id, look);
        if (look.taken > most || now < at + one.lag + look.taken * LOOKS) continue;
        look.taken++;
        const inside = isStruck(this.boss, mark, one);
        if (inside && look.inside && now >= one.sparedUntil) this.hurt(one, 'mark', now);
        look.inside = inside;
      }
    }
    this.landings = this.landings.filter(
      ({ mark, at }) => now < at + (mark.lasts ?? 0) + MOST_LAG + LOOKS * 3,
    );
  }

  private hurt(one: Fighter, by: 'mark' | 'snap', now: number): void {
    one.hits++;
    one.flames--;
    one.sparedUntil = now + SPARED;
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
    if (!this.isOver) this.play(now);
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
        if (since >= seconds.entrance) this.hook(now);
        break;
      case 'line':
        this.sendPath(now);
        this.playLines(now);
        if (this.strength <= 0) this.breakMask(now);
        else if (this.strength <= this.bound || since >= this.secret.hookedSeconds) {
          this.breakLoose(now);
        }
        break;
      case 'loose':
        this.strike(now);
        this.judge(now);
        if (this.lungeAt !== undefined && now >= this.lungeAt + HOOKED_AFTER) this.hook(now);
        break;
      case 'shatter':
        this.judge(now);
        if (since >= seconds.shatter) this.hook(now);
        break;
    }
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
    one.stayed += passed;
    if (!onWay(this.boss, one)) one.onWaySince = undefined;
    else one.onWaySince ??= now;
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
  }

  private end(stage: 'won' | 'sunk', now: number): void {
    for (const one of this.fighters.values()) {
      one.line = undefined;
      // Whoever lies there as it ends gets up again where they are.
      if (one.downUntil !== undefined) one.downUntil = now;
    }
    this.enter(stage, now);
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

  /** The side of the ring most players stand on, or as it faces if nobody does. */
  private busiestSide(): number {
    const sides = new Map<number, number>();
    for (const one of this.standing()) {
      const side = sideAt(angleTo(this.boss, one));
      sides.set(side, (sides.get(side) ?? 0) + 1);
    }
    let most = 0;
    let best = this.facing;
    for (const [side, count] of sides) {
      if (count > most) [most, best] = [count, side];
    }
    return best;
  }

  private somebodysSide(): number {
    const there = this.standing();
    const one = there[Math.floor(this.random() * there.length)];
    return one ? sideAt(angleTo(this.boss, one)) : this.facing;
  }
}
