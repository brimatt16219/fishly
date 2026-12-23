import type { Boss } from '@fishly/content';
import type { Random } from '../random.ts';
import type { BossEvent } from './fight.ts';
import {
  type LineAttack,
  type LineSetup,
  type LineState,
  markFor,
  startLine,
  stepLine,
  TRACK,
} from './line.ts';
import { angleTo, inLair, isHitBy, type Mark, outAlong, type Spot } from './marks.ts';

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
  { type: 'cast' } | { type: 'press'; turn: number; step: number; held: boolean };

/** Seconds between two looks round for a way out of a mark. */
const THINKS = 0.1;
/** The fewest steps between a press and letting go. */
const THUMB = 6;
/** How near the edges of the ring it walks, as metres from the middle of the basin. */
const NEAR = 10.4;
const FAR = 14.2;

export class BossBot {
  /** Where it stands, in the sea. */
  x: number;
  z: number;
  private readonly boss: Boss;
  private readonly skill: BotSkill;
  private readonly random: Random;
  private readonly walks: number;
  /** Where it goes back to when nothing strikes: an angle, and how far out. */
  private readonly home: { angle: number; out: number };

  private turn = 0;
  private turnAt = 0;
  private path: number[] = [];
  private attacks: LineAttack[] = [];
  private line: BotLine | undefined;
  private castAt = 0;
  private hooked = false;
  private marks: { mark: Mark; at: number; from: number }[] = [];
  private downUntil = 0;
  private goal: { angle: number; out: number } | undefined;
  private thinksAt = 0;
  /** Spots it walks to one after another before anything else, such as the way back from the shrine. */
  way: Spot[] = [];

  constructor(boss: Boss, skill: BotSkill, random: Random, walks: number) {
    this.boss = boss;
    this.skill = skill;
    this.random = random;
    this.walks = walks;
    this.home = { angle: random() * Math.PI * 2, out: 11 + random() * 2 };
    const { x, z } = outAlong(boss, this.home.angle, this.home.out);
    this.x = x;
    this.z = z;
  }

  /** Hears something the room said, `now` in seconds on its own clock. */
  hear(event: BossEvent, now: number): void {
    switch (event.type) {
      case 'path':
        if (event.turn !== this.turn) {
          this.turn = event.turn;
          this.path = [];
          this.attacks = [];
          this.line = undefined;
          this.castAt = now + 0.6 + this.random() * 1.2;
        }
        this.hooked = true;
        this.turnAt = now - event.now / this.boss.line.stepsPerSecond;
        event.path.forEach((at, i) => {
          this.path[event.from + i] = at;
        });
        this.attacks.push(...event.attacks);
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
        if (this.line) this.line.state = { ...event.line };
        break;
      case 'marks':
        this.hooked = false;
        this.line = undefined;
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
      case 'wakes':
        // The room says where, which `put` passes on. From there back by the gate.
        this.way = [
          outAlong(this.boss, this.boss.arena.way.angle, 27),
          outAlong(this.boss, this.boss.arena.way.angle, 14),
        ];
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
    if (now < this.downUntil) return [];
    this.walk(now, passed);
    if (!this.hooked) return [];
    if (!this.line) {
      if (now < this.castAt || !inLair(this.boss, this)) return [];
      this.castAt = now + 1.5;
      return [{ type: 'cast' }];
    }
    return this.reel(now);
  }

  private reel(now: number): BotAct[] {
    const { line } = this;
    if (!line) return [];
    const acts: BotAct[] = [];
    const until = Math.floor((now - this.turnAt) * this.boss.line.stepsPerSecond);
    while (line.state.step <= until && this.path[line.state.step] !== undefined) {
      if (line.state.snapped) break;
      const { step } = line.state;
      const held = steerLine(line, this.path, this.attacks, this.skill);
      if (held !== line.holding) {
        line.holding = held;
        line.changed = step;
        acts.push({ type: 'press', turn: this.turn, step, held });
      }
      stepLine(line.state, line.setup, this.path[step] ?? 500, this.attacks, held);
    }
    if (line.state.snapped) this.line = undefined;
    return acts;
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
    // With a line out nobody walks.
    if (this.line) {
      this.goal = undefined;
      return;
    }
    if (now >= this.thinksAt) {
      this.thinksAt = now + THINKS;
      this.goal = this.wayOut(now);
    }
    const { goal } = this;
    if (!goal) return;
    const angle = angleTo(this.boss, this);
    const out = Math.hypot(this.x - this.boss.arena.x, this.z - this.boss.arena.z);
    const turn = Math.atan2(Math.sin(goal.angle - angle), Math.cos(goal.angle - angle));
    const metres = Math.hypot(turn * out, goal.out - out);
    const share = metres > far ? far / metres : 1;
    if (share === 1) this.goal = undefined;
    const to = outAlong(this.boss, angle + turn * share, out + (goal.out - out) * share);
    this.x = to.x;
    this.z = to.z;
  }

  /** The nearest spot round it that nothing strikes, if it stands where something does. */
  private wayOut(now: number): { angle: number; out: number } | undefined {
    this.marks = this.marks.filter(({ mark, at }) => now < at + (mark.lasts ?? 0) + 0.5);
    const seen = this.marks.filter(({ from }) => now >= from).map(({ mark }) => mark);
    if (seen.length === 0) return undefined;
    const struck = (spot: Spot): boolean => seen.some((mark) => isHitBy(this.boss, mark, spot));
    if (!struck(this)) return undefined;
    const angle = angleTo(this.boss, this);
    const out = Math.hypot(this.x - this.boss.arena.x, this.z - this.boss.arena.z);
    let best: { angle: number; out: number } | undefined;
    let least = Number.POSITIVE_INFINITY;
    for (let i = -24; i <= 24; i++) {
      for (const to of [NEAR, 11.2, 12.4, 13.4, FAR]) {
        const turned = angle + (i * 0.5) / 12;
        const metres = Math.hypot((i * 0.5 * out) / 12, to - out);
        if (metres >= least || struck(outAlong(this.boss, turned, to))) continue;
        least = metres;
        best = { angle: turned, out: to };
      }
    }
    return best;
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
  { reaction, heeds }: BotSkill,
): boolean {
  // A thumb does not change its mind sixty times a second.
  if (state.step - changed < THUMB) return holding;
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
    } else {
      want = Math.min(high - half - 0.02, Math.max(low + half + 0.02, want));
    }
  }
  const braking = state.speed >= 0 ? setup.drift : setup.push;
  const coast = (state.speed * Math.abs(state.speed)) / (2 * braking);
  return want > state.bar + coast;
}
