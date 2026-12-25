import type { BossLineRules, RodStats } from '@fishly/content';
import type { FightRules, HuntSecret } from '@fishly/content/secret';
import { type AttackSource, createAttacks } from '../boss/attacks.ts';
import type { BossEvent } from '../boss/fight.ts';
import {
  type LineAttack,
  type LineSetup,
  type LineState,
  lineSetup,
  startLine,
  stepLine,
  TRACK,
} from '../boss/line.ts';
import { createFishPath, type FishPath, movementLeft } from '../fishPath.ts';
import { streamSeed } from '../random.ts';

/**
 * Many lines on one great body, as the room plays them: the rolling replay of
 * the boss fights (`boss/fight.ts`), with nothing round it. The room plays each
 * line about a second behind now, by the very rules the page plays it with, so
 * nobody's page is believed; a press for a step already played counts from the
 * next, and the page is told where its line really stands. Server only.
 */

/** Steps a line is played behind now, sent ahead of now, and between two pieces sent. */
const BEHIND = 60;
const AHEAD = 90;
const SEND_EVERY = 30;
/** Steps from a throw until the line holds. */
const TAKES_HOLD = 6;

/** What is said to a page of its line. The boss fights say the same. */
export type PullEvent = Extract<BossEvent, { type: 'path' | 'line' | 'fix' }>;
export type PullSaid = { to?: string; event: PullEvent } | { to: string; snapped: true };

interface Running {
  setup: LineSetup;
  state: LineState;
  holding: boolean;
  /** Presses heard and not yet played, in order. */
  presses: { step: number; held: boolean }[];
  lastPress: number;
  late: boolean;
}

export class Pull {
  /** Counts the times it could be held. */
  turn = 0;
  private readonly rules: BossLineRules;
  private readonly how: NonNullable<HuntSecret['pull']>;
  private readonly moves: FightRules;
  private readonly seed: number;
  private readonly first: number;
  private readonly lines = new Map<string, Running>();
  private readonly rests = new Map<string, number>();
  private startedAt = 0;
  /** The step this turn ends at, once that is known. */
  private last = Number.POSITIVE_INFINITY;
  /** Steps at which every line that is held taut comes off. */
  private shocks: number[] = [];
  private isOn = false;
  private path: FishPath | undefined;
  private source: AttackSource | undefined;
  private steps: number[] = [];
  private attacks: LineAttack[] = [];
  private sentUntil = 0;
  private pathSent = 0;
  private said: PullSaid[] = [];

  constructor(options: {
    rules: BossLineRules;
    how: NonNullable<HuntSecret['pull']>;
    moves: FightRules;
    seed: number;
    /** Its turns are counted from here. */
    first: number;
  }) {
    this.rules = options.rules;
    this.how = options.how;
    this.moves = options.moves;
    this.seed = options.seed;
    this.first = options.first;
    this.turn = options.first;
  }

  /** It can be held from now on. Every turn moves another way. */
  begin(now: number): void {
    this.turn++;
    this.isOn = true;
    this.startedAt = now;
    this.last = Number.POSITIVE_INFINITY;
    const seed = streamSeed(this.seed, `turn ${this.turn - this.first}`);
    const rate = this.rules.stepsPerSecond;
    const { tempo, behaviours } = this.how;
    this.path = createFishPath(seed, { stamina: 1, tempo, behaviours }, 0, this.moves, rate);
    this.source = createAttacks(this.how, seed, rate);
    this.steps = [];
    this.attacks = [];
    this.shocks = [];
    this.sentUntil = 0;
    this.pathSent = 0;
    this.lines.clear();
    this.send(now);
  }

  /** It lets go of every line now. What was pulled up to this moment is still counted, a second later. */
  end(now: number): void {
    this.last = Math.min(this.last, this.stepAt(now));
  }

  /** Every line on which the button is down at this moment comes off. It is known who that was a second later. */
  shock(now: number): void {
    this.shocks.push(this.stepAt(now));
  }

  /** Nothing more is played, not even what is owed. */
  stop(): void {
    this.isOn = false;
    this.lines.clear();
  }

  /** Lines can be thrown now. */
  get holds(): boolean {
    return this.isOn && this.last === Number.POSITIVE_INFINITY;
  }

  get count(): number {
    return this.holds ? this.lines.size : 0;
  }

  has(id: string): boolean {
    return this.holds && this.lines.has(id);
  }

  cast(id: string, rod: Pick<RodStats, 'control' | 'calm'>, now: number): boolean {
    if (!this.holds || this.lines.has(id) || now < (this.rests.get(id) ?? 0)) return false;
    const from = this.stepAt(now) + TAKES_HOLD;
    const setup = lineSetup(this.rules, rod, movementLeft(rod.calm, this.moves));
    const state = startLine(setup, from);
    this.lines.set(id, { setup, state, holding: false, presses: [], lastPress: -1, late: false });
    this.said.push({ to: id, event: { type: 'line', to: id, turn: this.turn, from, setup } });
    return true;
  }

  press(id: string, turn: number, step: number, held: boolean): void {
    const line = this.lines.get(id);
    // Out of order, of another turn, or on a step not sent yet: not a press this game makes.
    if (!line || turn !== this.turn || step < line.lastPress || step >= this.sentUntil) return;
    line.lastPress = step;
    if (step < line.state.step) line.late = true;
    line.presses.push({ step, held });
  }

  /** A player's line is in: they walked off, or their connection is gone. */
  drop(id: string): void {
    this.lines.delete(id);
  }

  /** Sends somebody who comes near what the others have already. */
  catchUp(to: string, now: number): void {
    if (!this.holds || this.sentUntil === 0) return;
    const step = this.stepAt(now);
    const from = Math.min(step, this.sentUntil);
    const attacks = this.attacks.filter(({ until }) => until > step);
    const path = this.steps.slice(from, this.sentUntil);
    this.said.push({
      to,
      event: { type: 'path', turn: this.turn, now: step, from, path, attacks },
    });
  }

  /**
   * Lets time pass. `pulled` is told of every line with the seconds it pulled since the last time,
   * and says whether there is anything left to pull at.
   */
  tick(now: number, pulled: (id: string, seconds: number) => boolean): PullSaid[] {
    if (this.isOn) {
      if (this.holds) this.send(now);
      this.play(now, pulled);
    }
    const { said } = this;
    this.said = [];
    return said;
  }

  private play(now: number, pulled: (id: string, seconds: number) => boolean): void {
    const rate = this.rules.stepsPerSecond;
    const until = Math.min(this.stepAt(now) - BEHIND, this.sentUntil, this.last);
    for (const [id, line] of this.lines) {
      const { state } = line;
      let goes = true;
      while (state.step < until && !state.snapped && goes) {
        for (let press = line.presses[0]; press && press.step <= state.step; ) {
          line.holding = press.held;
          line.presses.shift();
          press = line.presses[0];
        }
        if (line.holding && this.shocks.includes(state.step)) {
          state.snapped = true;
          break;
        }
        stepLine(state, line.setup, this.steps[state.step] ?? 500, this.attacks, line.holding);
        if (state.inside) goes = pulled(id, 1 / rate);
      }
      if (!goes) {
        this.stop();
        return;
      }
      if (state.snapped) {
        this.lines.delete(id);
        this.rests.set(id, this.startedAt + state.step / rate + this.rules.recastSeconds);
        this.said.push({ to: id, snapped: true });
      } else if (line.late) {
        line.late = false;
        const { turn } = this;
        const event = {
          type: 'fix',
          to: id,
          turn,
          line: { ...state },
          holding: line.holding,
        } as const;
        this.said.push({ to: id, event });
      }
    }
    if (until >= this.last) this.stop();
  }

  stepAt(now: number): number {
    return Math.max(0, Math.floor((now - this.startedAt) * this.rules.stepsPerSecond));
  }

  private send(now: number): void {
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
    this.said.push({
      event: {
        type: 'path',
        turn: this.turn,
        now: step,
        from,
        path: this.steps.slice(from, until),
        attacks,
      },
    });
  }
}
