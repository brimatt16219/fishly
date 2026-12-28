import type { Boat, Boss, SeaBoss } from '@fishly/content';
import type { Random } from '../random.ts';
import { bedFeet } from './botBed.ts';
import { type BotFeet, iceFeet, ringFeet } from './botFeet.ts';
import { type NaveFeet, naveFeet } from './botNave.ts';
import { BotHull, wallFeet } from './botSea.ts';
import { BotVoice } from './botSong.ts';
import type { BossEvent, FightBoat } from './fight.ts';
import {
  copyLine,
  type LineAttack,
  type LineSetup,
  type LineState,
  markFor,
  playLine,
  startLine,
  TRACK,
} from './line.ts';
import type { Mark, Spot } from './marks.ts';
import type { BossWork } from './messages.ts';
import type { SongNote } from './song.ts';

/**
 * A stand-in player for the balance tool, the load test and the tests: it
 * plays its own line as a page would, steps out of marks on its own feet, and
 * runs back from the shrine. It is not part of the game, and nothing in the
 * game may depend on how well it plays.
 */
export interface BotSkill {
  /** Steps by which it sees the mark on the bar late, and seconds by which it sees a mark on the ground late. */
  reaction: number;
  sees: number;
  /** The chance that it does not notice a mark on the ground at all. */
  misses: number;
  /** Whether it minds what attacks its bar. */
  heeds: boolean;
}

export const BOT_SKILLS: Readonly<Record<'sharp' | 'steady' | 'slow' | 'careless', BotSkill>> = {
  sharp: { reaction: 9, sees: 0.35, misses: 0.03, heeds: true },
  steady: { reaction: 15, sees: 0.5, misses: 0.1, heeds: true },
  slow: { reaction: 24, sees: 0.75, misses: 0.24, heeds: true },
  careless: { reaction: 15, sees: 0.6, misses: 0.35, heeds: false },
};

export type BotAct =
  | { type: 'cast'; out?: number }
  | { type: 'press'; turn: number; step: number; held: boolean }
  | { type: 'saw'; facing: number }
  | { type: 'work'; what: BossWork };

/** Seconds between two looks round for a way out of a mark. */
const THINKS = 0.1;
/** Steps before a beat at which it lets go. */
const LETS_GO = 4;
/** The fewest steps between a press and letting go. */
const THUMB = 6;
/** And in a hush, where each press is heard. */
const SELDOM = 18;

export class BossBot {
  /** Where it stands, in the sea. */
  x: number;
  z: number;
  private readonly boss: Boss;
  private readonly skill: BotSkill;
  private readonly random: Random;
  private readonly walks: number;
  private readonly feet: BotFeet;
  /** The boat it fights from at sea. Without one it stands on the wall. */
  private readonly hull: BotHull | undefined;
  /** The same feet, if they are where there is work to do. */
  private readonly nave: NaveFeet | undefined;
  private worksAt = 0;
  /** The forks that hum, and until when. */
  private hot: { forks: number[]; until: number } = { forks: [], until: 0 };

  private turn = 0;
  private turnAt = 0;
  private path: number[] = [];
  private attacks: LineAttack[] = [];
  private notes: SongNote[] = [];
  private voice: BotVoice | undefined;
  private line: BotLine | undefined;
  private castAt = 0;
  private hooked = false;
  private marks: { mark: Mark; at: number; from: number }[] = [];
  private downUntil = 0;
  private goal: Spot | undefined;
  private thinksAt = 0;
  /** It stands and saws until then. */
  private sawsUntil = 0;
  /** Spots it walks to one after another before anything else, such as the way back from the shrine. */
  way: Spot[] = [];

  constructor(
    boss: Boss,
    skill: BotSkill,
    random: Random,
    walks: number,
    boat?: { id: string; boat: Boat },
    id = '',
  ) {
    this.boss = boss;
    this.skill = skill;
    this.random = random;
    this.walks = walks;
    if (boss.ground === 'nave') this.nave = naveFeet(boss, random, id, skill.heeds);
    else if (boss.ground === 'bed') this.nave = bedFeet(boss, random, id, skill);
    this.feet =
      this.nave ??
      (boss.ground === 'ring'
        ? ringFeet(boss, random)
        : boss.ground === 'ice'
          ? iceFeet(boss, random)
          : wallFeet(boss as SeaBoss, random));
    this.hull =
      boat && boss.ground === 'sea' ? new BotHull(boss, boat.boat, boat.id, random) : undefined;
    const { x, z } = this.hull?.sailing ?? this.feet.start;
    this.x = x;
    this.z = z;
  }

  /** Hears something the room said, `now` in seconds on its own clock. */
  hear(event: BossEvent, now: number): void {
    this.feet.hear(event);
    this.hull?.hear(event, now);
    switch (event.type) {
      case 'path':
        if (event.turn !== this.turn) {
          this.turn = event.turn;
          this.path = [];
          this.attacks = [];
          this.notes = [];
          this.voice = event.notes && new BotVoice(this.skill, this.random);
          this.line = undefined;
          this.castAt = now + 0.6 + this.random() * 1.2;
        }
        this.hooked = true;
        this.turnAt = now - event.now / this.boss.line.stepsPerSecond;
        event.path.forEach((at, i) => {
          this.path[event.from + i] = at;
        });
        this.attacks.push(...event.attacks);
        if (event.notes) this.notes.push(...event.notes);
        break;
      case 'line':
        this.line = {
          setup: event.setup,
          state: startLine(event.setup, event.from),
          holding: false,
          changed: 0,
        };
        break;
      case 'fix':
        if (this.line) this.line.state = copyLine(event.line);
        break;
      case 'marks':
        // At sea they come up while it is on the line as well.
        if (this.boss.ground !== 'sea') this.loose();
        for (const mark of event.marks) {
          if (this.random() < this.skill.misses) continue;
          this.marks.push({ mark, at: now + mark.lands, from: now + this.skill.sees });
        }
        break;
      case 'struck':
        if (event.by === 'snap') this.castAt = now + this.boss.line.recastSeconds + 0.4;
        if (event.flames <= 0) {
          this.downUntil = now + this.boss.seconds.down + 0.5;
          this.line = undefined;
        }
        break;
      case 'off':
        this.line = undefined;
        this.castAt = now + 1;
        break;
      case 'forks':
        this.hot = { forks: event.hot, until: now + event.seconds };
        break;
      case 'caught':
        this.hot.forks = this.hot.forks.filter((fork) => fork !== event.fork);
        break;
      case 'wakes':
        if (this.hull) break;
        // The room says where, which `put` passes on. From there back by the gate.
        this.way = this.feet.back(this);
        break;
      case 'lifted':
        this.x = event.x;
        this.z = event.z;
        this.goal = undefined;
        break;
    }
  }

  /** The turn on the line is over. */
  loose(): void {
    this.hooked = false;
    this.line = undefined;
  }

  get hasLine(): boolean {
    return this.line !== undefined;
  }

  /** Lets time pass, and gives what it does. */
  tick(now: number, passed: number): BotAct[] {
    if (this.hull) this.sails(this.hull, now, passed);
    if (now < this.downUntil) return [];
    if (!this.hull) this.walk(now, passed);
    if (!this.hooked) return this.works(now);
    if (!this.line) {
      if (now < this.castAt || now < this.sawsUntil) return [];
      if (!(this.hull ? this.hull.isInReach(now) : this.feet.holds(this))) return [];
      const first = this.feet.before(this);
      if (first && 'go' in first) {
        this.goal ??= first.go;
        return [];
      }
      if (first && this.boss.ground === 'ice') {
        this.goal = undefined;
        this.sawsUntil = now + this.boss.hole.seconds + 0.5;
        return [{ type: 'saw', facing: first.saw }];
      }
      this.castAt = now + 1.5;
      const out = this.feet.lets?.();
      return [{ type: 'cast', ...(out !== undefined && { out }) }];
    }
    return this.reel(now);
  }

  private reel(now: number): BotAct[] {
    const { line, path, attacks, notes } = this;
    if (!line) return [];
    const acts: BotAct[] = [];
    const until = Math.floor((now - this.turnAt) * this.boss.line.stepsPerSecond);
    while (line.state.step <= until && this.path[line.state.step] !== undefined) {
      if (line.state.snapped) break;
      const { step } = line.state;
      const held =
        (line.setup.song && this.voice?.holds(step, notes, line.setup.song)) ??
        steerLine(line, this.path, this.attacks, this.skill);
      if (held !== line.holding) {
        line.holding = held;
        line.changed = step;
        acts.push({ type: 'press', turn: this.turn, step, held });
      }
      playLine(line.state, line.setup, { path, attacks, notes }, held);
    }
    if (line.state.snapped) this.line = undefined;
    return acts;
  }

  /** Where the room has its boat, if it has one. */
  get aboard(): FightBoat | undefined {
    return this.hull?.place;
  }

  private sails(hull: BotHull, now: number, passed: number): void {
    // A wave is still on its way to it for a while after it has gone over the middle.
    this.marks = this.marks.filter(({ mark, at }) => now < at + (mark.kind === 'foam' ? 6 : 0.5));
    const seen = this.marks.filter(({ from }) => now >= from);
    hull.go(now, passed, seen, now < this.downUntil);
    this.x = hull.sailing.x;
    this.z = hull.sailing.z;
  }

  /** On the wall: it goes to a fork that hums, if nothing is about to come down on it, and holds it up. */
  private works(now: number): BotAct[] {
    const { boss, hot } = this;
    if (this.nave) {
      const does = this.nave.works(this, now);
      if (does && 'go' in does) this.goal ??= does.go;
      if (!does || !('act' in does) || now < this.worksAt) return [];
      this.worksAt = now + 0.5 + this.skill.sees;
      return [{ type: 'work', what: does.act }];
    }
    if (boss.ground !== 'sea' || this.hull || !this.skill.heeds || now > hot.until) return [];
    const away = ([x, z]: readonly [number, number]): number => Math.hypot(this.x - x, this.z - z);
    const spots = hot.forks.flatMap((fork) => boss.forks.at.slice(fork, fork + 1));
    const near = spots.sort((a, b) => away(a) - away(b))[0];
    if (!near) return [];
    if (away(near) <= boss.forks.reach) return [{ type: 'work', what: 'fork' }];
    this.goal ??= { x: near[0], z: near[1] };
    return [];
  }

  private walk(now: number, passed: number): void {
    const far = this.walks * passed;
    const [next] = this.way;
    if (next) {
      const away = Math.hypot(next.x - this.x, next.z - this.z);
      if (away <= far) this.way.shift();
      const share = away > 0 ? Math.min(1, far / away) : 1;
      this.x += (next.x - this.x) * share;
      this.z += (next.z - this.z) * share;
      return;
    }
    // With a line out nobody walks, nor while sawing.
    if (this.line || now < this.sawsUntil) {
      this.goal = undefined;
      return;
    }
    if (now >= this.thinksAt) {
      this.thinksAt = now + THINKS;
      this.goal = this.wayOut(now);
    }
    const { goal } = this;
    if (!goal) return;
    const { at, isThere } = this.feet.step(this, goal, far);
    if (isThere) this.goal = undefined;
    this.x = at.x;
    this.z = at.z;
  }

  /** Seconds that a ring of sound takes to it. */
  private runs(mark: Mark): number {
    if (this.boss.ground !== 'nave') return 0;
    return Math.hypot(mark.x - this.x, mark.z - this.z) / this.boss.toll.speed;
  }

  /** The nearest spot round it that nothing strikes, if it stands where something does. */
  private wayOut(now: number): Spot | undefined {
    // A ring is still on its way over the floor when it has left the bell.
    this.marks = this.marks.filter(
      ({ mark, at }) =>
        now < at + (mark.lasts ?? 0) + (mark.kind === 'toll' ? this.runs(mark) : 0) + 0.5,
    );
    const seen = this.marks.filter(({ from }) => now >= from).map(({ mark }) => mark);
    return seen.length === 0 ? undefined : this.feet.wayOut(this, seen);
  }
}

/** A line as a stand-in plays it. */
export interface BotLine {
  setup: LineSetup;
  state: LineState;
  holding: boolean;
  /** The step of its last press. */
  changed: number;
}

/** Whether a stand-in would hold the button on the next step of its line. */
export function steerLine(
  { state, setup, holding, changed }: BotLine,
  path: readonly number[],
  attacks: readonly LineAttack[],
  { reaction, heeds, misses }: BotSkill,
): boolean {
  // It lets go a little before the track lights up, and now and then it forgets.
  for (const { kind, from, until } of heeds ? attacks : []) {
    if (kind !== 'beat' || state.step < from - LETS_GO - reaction / 4 || state.step >= until) {
      continue;
    }
    if (((from * 37) % 100) / 100 >= misses / 2) return false;
  }
  // A thumb does not change its mind sixty times a second.
  // In a hush it presses seldom, if it minds that at all.
  const hush = attacks.find(
    ({ kind, from, until }) => kind === 'hush' && state.step >= from && state.step < until,
  );
  if (state.step - changed < (hush && heeds ? SELDOM : THUMB)) return holding;
  let want = markFor(setup, path[Math.max(0, state.step - reaction)] ?? 500);
  const half = (setup.width * state.size) / 2;
  for (const attack of heeds ? attacks : []) {
    if (state.step < attack.shown + reaction || state.step >= attack.until) continue;
    const low = attack.low / TRACK;
    const high = attack.high / TRACK;
    if (attack.kind === 'beam') {
      // Out of the light before it burns, to the side nearer the mark.
      const left = low - half - 0.02;
      const right = high + half + 0.02;
      if (want + half > low - 0.02 && want - half < high + 0.02) {
        const canLeft = left >= half;
        const canRight = right <= 1 - half;
        const nearLeft = Math.abs(want - left) < Math.abs(want - right);
        want = canLeft && (!canRight || nearLeft) ? left : right;
      }
    } else if (attack.kind === 'whirl') {
      if (want > low && want < high) {
        const near = want - low < high - want ? low - 0.01 : high + 0.01;
        if (Math.abs(near - want) < half * 0.9) want = near;
      }
    } else if (attack.kind === 'hands') {
      want = Math.min(high - half - 0.02, Math.max(low + half + 0.02, want));
    }
  }
  const braking = state.speed >= 0 ? setup.drift : setup.push;
  const slow = hush ? (setup.hush ?? 1) : 1;
  const coast = (state.speed * Math.abs(state.speed)) / (2 * braking * slow);
  return want > state.bar + coast;
}
