import type { TrayRules, TrayWay } from '@fishly/content';
import { createRandom, type Random } from '../random.ts';
import {
  type PlaceNews,
  type PlaceRequest,
  type PlaceRun,
  type PlaceView,
  type Someone,
  STAND_IN,
} from './messages.ts';

/**
 * The swinging tray of Lashings: what a grab has taken hold of comes up on a
 * tray, and a hand keeps it level. It is worked out in fixed steps from a seed
 * and from the steps at which hands closed and opened, so that the room and
 * every page come to the same end, as with the reel: adding, multiplying,
 * dividing and comparing only.
 */

/** One thing on the tray, in metres from its middle. */
export interface TrayLoad {
  kind: string;
  x: number;
  v: number;
  isSliding: boolean;
  /** The step in which it went over the edge, and over which. */
  fell?: number;
  over?: -1 | 1;
}

/** A hand closed, or opened, at a step. */
export interface Grip {
  step: number;
  hand: 0 | 1;
  held: boolean;
}

export class Tray {
  step = 0;
  /** Metres up for each metre to the right, and how fast that changes. */
  tilt = 0;
  turn = 0;
  /** How far up it is, from 0 to 1. */
  up = 0;
  /** The two ends, for the way with two ropes, in metres. */
  readonly ends: [number, number] = [0, 0];
  /** Which end has caught on something, and until which step. */
  caught: { end: 0 | 1; until: number } | undefined;
  readonly load: TrayLoad[];
  isOver = false;

  private sway = 0;
  private swayUntil = 0;
  private catchAt: number;
  private readonly random: Random;

  readonly rules: TrayRules;
  readonly way: TrayWay;
  /** How much harder it is than the first haul: 1 is as hard. */
  readonly hard: number;

  constructor(rules: TrayRules, way: TrayWay, seed: number, haul: number) {
    this.rules = rules;
    this.way = way;
    this.hard = 1 + rules.harder * haul;
    this.random = createRandom(seed);
    const kinds = rules.hauls[haul % rules.hauls.length] ?? [];
    const wide = kinds.map((kind) => rules.things[kind]?.wide ?? 1);
    const gap = 0.35;
    const all = wide.reduce((sum, one) => sum + one + gap, -gap);
    let x = -all / 2 + (this.random() - 0.5) * 0.8;
    this.load = kinds.map((kind, i) => {
      const half = (wide[i] ?? 1) / 2;
      x += half;
      const thing = { kind, x, v: 0, isSliding: false };
      x += half + gap;
      return thing;
    });
    this.catchAt = (rules.two.every * 0.7 + this.random()) * rules.steps;
  }

  get kept(): readonly TrayLoad[] {
    return this.load.filter(({ fell }) => fell === undefined);
  }

  /** Where the weight on it lies, in metres from the middle, and all of the weight. */
  private balance(): { x: number; weight: number } {
    let weight = 0;
    let moment = 0;
    for (const { kind, x, fell } of this.load) {
      if (fell !== undefined) continue;
      const heavy = this.rules.things[kind]?.weight ?? 1;
      weight += heavy;
      moment += heavy * x;
    }
    return { x: weight > 0 ? moment / weight : 0, weight };
  }

  advance(held: readonly [boolean, boolean]): void {
    if (this.isOver) return;
    const { rules } = this;
    const dt = 1 / rules.steps;
    this.step += 1;
    if (this.way === 'level') this.levels(held[0], dt);
    else if (this.way === 'wind') this.winds(held[0], dt);
    else this.hoists(held, dt);
    if (this.tilt > rules.steepest || this.tilt < -rules.steepest) {
      this.tilt = this.tilt > 0 ? rules.steepest : -rules.steepest;
      this.turn = 0;
    }
    this.slide(dt);
    if (this.up >= 1 || this.kept.length === 0 || this.step >= rules.most * rules.steps) {
      this.isOver = true;
    }
  }

  /** Held, its right end goes up, and it sinks as the hand opens. It comes up by itself. */
  private levels(held: boolean, dt: number): void {
    const { push, load, drag, sways, swayFor, rises } = this.rules.level;
    if (this.step >= this.swayUntil) {
      this.sway = (this.random() * 2 - 1) * sways * this.hard;
      this.swayUntil = this.step + swayFor * (0.6 + this.random() * 0.8) * this.rules.steps;
    }
    const pull = (held ? push : -push) + this.sway - this.balance().x * load * this.hard;
    this.turn += (pull - this.turn * drag) * dt;
    this.tilt += this.turn * dt;
    this.up += dt / rises;
  }

  /**
   * Winding brings it up and feeds its swing, most as it goes through the
   * middle and hardly at the ends of it. Left alone it calms.
   */
  private winds(held: boolean, dt: number): void {
    const { back, feeds, calms, nudge, nudgeFor, rises } = this.rules.wind;
    if (this.step >= this.swayUntil) {
      this.sway = (this.random() < 0.5 ? -1 : 1) * nudge * this.hard;
      this.swayUntil = this.step + nudgeFor * (0.7 + this.random() * 0.6) * this.rules.steps;
      this.turn += this.sway;
    }
    const moving = this.turn * this.turn;
    const all = moving + back * this.tilt * this.tilt;
    const feed = held ? (feeds * this.hard * moving) / (all + 0.0001) : -calms;
    this.turn += (feed * this.turn - back * this.tilt) * dt;
    this.tilt += this.turn * dt;
    if (held) this.up += dt / rises;
  }

  /** A rope at each end, and a hand on each. The heavier end is slower, and now and then one catches. */
  private hoists(held: readonly [boolean, boolean], dt: number): void {
    const { depth, speed, heavy, every, catches } = this.rules.two;
    const { half, steps } = this.rules;
    if (this.step >= this.catchAt) {
      const end = this.random() < 0.5 ? 0 : 1;
      this.caught = { end, until: this.step + catches * this.hard * steps };
      this.catchAt = this.step + (catches + every * (0.6 + this.random() * 0.8)) * steps;
    }
    if (this.caught && this.step >= this.caught.until) this.caught = undefined;
    const off = this.balance().x / half;
    for (const end of [0, 1] as const) {
      if (!held[end] || this.caught?.end === end) continue;
      const over = end === 1 ? (1 + off) / 2 : (1 - off) / 2;
      this.ends[end] = Math.min(depth, this.ends[end] + speed * (1 - heavy * over) * dt);
    }
    const [left, right] = this.ends;
    this.tilt = (right - left) / (half * 2);
    this.up = Math.min(left, right) / depth;
  }

  private slide(dt: number): void {
    const { grips, stops, slides, half, things } = this.rules;
    const steep = this.tilt < 0 ? -this.tilt : this.tilt;
    const down = this.tilt > 0 ? -1 : 1;
    for (const one of this.load) {
      if (one.fell !== undefined) continue;
      if (!one.isSliding && steep > grips) one.isSliding = true;
      if (!one.isSliding) continue;
      if (steep > stops) one.v += down * slides * (steep - stops) * dt;
      else {
        // Nothing pushes it any more: it comes to rest.
        const slower = one.v < 0 ? one.v + 2.2 * dt : one.v - 2.2 * dt;
        const hasStopped = slower === 0 || slower < 0 !== one.v < 0;
        one.v = hasStopped ? 0 : slower;
        if (hasStopped) one.isSliding = false;
      }
      one.x += one.v * dt;
    }
    // Things push each other along; none goes through another.
    const lying = this.load.filter(({ fell }) => fell === undefined);
    for (let i = 1; i < lying.length; i++) {
      const [a, b] = [lying[i - 1], lying[i]];
      if (!a || !b) continue;
      const apart = ((things[a.kind]?.wide ?? 1) + (things[b.kind]?.wide ?? 1)) / 2;
      const into = apart - (b.x - a.x);
      if (into <= 0) continue;
      a.x -= into / 2;
      b.x += into / 2;
      const both = (a.v + b.v) / 2;
      a.v = both;
      b.v = both;
      if (both !== 0) {
        a.isSliding = true;
        b.isSliding = true;
      }
    }
    for (const one of lying) {
      if (one.x <= half && one.x >= -half) continue;
      one.fell = this.step;
      one.over = one.x > 0 ? 1 : -1;
    }
  }
}

/** One haul from its beginning, as whoever knows its grips sees it. */
export class Haul {
  private tray: Tray;
  private grips: Grip[] = [];
  private next = 0;
  private readonly held: [boolean, boolean] = [false, false];

  readonly rules: TrayRules;
  readonly way: TrayWay;
  readonly seed: number;
  readonly count: number;

  constructor(rules: TrayRules, way: TrayWay, seed: number, count: number) {
    this.rules = rules;
    this.way = way;
    this.seed = seed;
    this.count = count;
    this.tray = new Tray(rules, way, seed, count);
  }

  /** Every hand's grips. What has been worked out already is worked out again if they differ there. */
  set(grips: readonly Grip[]): void {
    const sorted = [...grips].sort((a, b) => a.step - b.step);
    const same = (a: Grip | undefined, b: Grip | undefined): boolean =>
      a?.step === b?.step && a?.hand === b?.hand && a?.held === b?.held;
    const isKept =
      this.grips.slice(0, this.next).every((one, i) => same(one, sorted[i])) &&
      (sorted[this.next]?.step ?? Number.POSITIVE_INFINITY) >= this.tray.step;
    this.grips = sorted;
    if (isKept) return;
    this.tray = new Tray(this.rules, this.way, this.seed, this.count);
    this.next = 0;
    this.held[0] = false;
    this.held[1] = false;
  }

  /** The tray at a step, which only goes forward unless grips have changed. */
  at(step: number): Tray {
    while (this.tray.step < step && !this.tray.isOver) {
      for (let one = this.grips[this.next]; one && one.step <= this.tray.step; ) {
        this.held[one.hand] = one.held;
        this.next += 1;
        one = this.grips[this.next];
      }
      this.tray.advance(this.held);
    }
    return this.tray;
  }

  isHeld(hand: 0 | 1): boolean {
    return this.held[hand];
  }
}

export interface TrayView {
  test: 'tray';
  way: TrayWay;
  /** Which haul it is, from 0, its seed, and when its first step is. */
  haul: number;
  seed: number;
  from: number;
  /** Whose hand is on which rope. */
  hands: readonly (string | undefined)[];
  grips: readonly Grip[];
  /** The last word of each page on its hand that is in `grips`. */
  heard: Readonly<Record<string, number>>;
  /** What was kept and how much there was, once it is over. */
  end?: { kept: number; of: number; up: boolean };
  /** Over all hauls. */
  total: { kept: number; of: number };
}

/** Seconds that the room waits before it takes a step for settled. */
const LATE = 0.45;
/** A page's clock may seem so many steps ahead. */
const AHEAD = 4;

export class TrayRun implements PlaceRun {
  version = 0;
  private players: string[] = [];
  private haul = 0;
  private seed: number;
  private from: number;
  private grips: Grip[] = [];
  private heard: Record<string, number> = {};
  private work: Haul;
  private end: TrayView['end'];
  private readonly total = { kept: 0, of: 0 };
  private nextAt = 0;
  private botHeld = false;
  private botRests = 0;
  private readonly random: Random;

  private readonly rules: TrayRules;
  private readonly way: TrayWay;
  private readonly isAlone: boolean;

  constructor(rules: TrayRules, way: TrayWay, isAlone: boolean, seed: number, now: number) {
    this.rules = rules;
    this.way = way;
    this.isAlone = isAlone;
    this.random = createRandom(seed);
    this.seed = Math.floor(this.random() * 0xffffffff);
    this.from = now + rules.ready;
    this.work = new Haul(rules, way, this.seed, 0);
  }

  readonly hasRoom = true;

  join(id: string): void {
    this.players.push(id);
    this.version += 1;
  }

  leave(id: string, now: number): void {
    const { hands } = this;
    const hand = hands.indexOf(id);
    if (hand === 0 || hand === 1) this.grip(hand, false, this.stepAt(now));
    this.players = this.players.filter((one) => one !== id);
    this.version += 1;
  }

  /** With one rope, those who are there take turns, a haul each. */
  private get hands(): (string | undefined)[] {
    const { players } = this;
    if (this.way !== 'two') return [players[this.haul % Math.max(1, players.length)]];
    return [players[0], players[1] ?? (this.isAlone ? undefined : STAND_IN)];
  }

  private stepAt(now: number): number {
    return Math.max(0, Math.round((now - this.from) * this.rules.steps));
  }

  private grip(hand: 0 | 1, held: boolean, step: number): void {
    const last = this.grips.filter((one) => one.hand === hand).at(-1);
    if ((last?.held ?? false) === held) return;
    this.grips.push({ hand, held, step: Math.max(step, last?.step ?? 0) });
    this.version += 1;
  }

  hear(id: string, request: PlaceRequest, now: number): void {
    if (request.type !== 'grip' || request.haul !== this.haul || this.end) return;
    const hand = this.hands.indexOf(id);
    if (hand !== 0 && hand !== 1) return;
    // As the page says, but never in what is settled already, and not ahead of now.
    const settled = this.stepAt(now - LATE);
    const step = Math.max(settled, Math.min(this.stepAt(now) + AHEAD, request.step));
    this.grip(hand, request.held, step);
    this.heard[id] = request.n;
    this.version += 1;
  }

  tick(now: number): readonly { news: PlaceNews }[] {
    if (this.end) {
      if (now >= this.nextAt) this.begin(now);
      return [];
    }
    if (this.way === 'two' && this.hands[1] === STAND_IN) this.standIn(now);
    this.work.set(this.grips);
    const tray = this.work.at(this.stepAt(now - LATE));
    if (!tray.isOver) return [];
    const kept = tray.kept.length;
    const of = tray.load.length;
    this.end = { kept, of, up: tray.up >= 1 };
    this.total.kept += tray.up >= 1 ? kept : 0;
    this.total.of += of;
    this.nextAt = now + this.rules.shown;
    this.version += 1;
    return [];
  }

  /** A hand that means well: it winds in fits, and waits once its own end is well ahead. */
  private standIn(now: number): void {
    const step = this.stepAt(now);
    if (step <= 0) return;
    const [left, right] = this.work.at(this.stepAt(now - LATE)).ends;
    if (now >= this.botRests) {
      this.botHeld = !this.botHeld;
      this.botRests = now + (this.botHeld ? 2.2 + this.random() * 2.4 : 0.5 + this.random() * 0.7);
    }
    const ahead = right - left;
    const wants = ahead > 1.1 ? false : ahead < -0.7 ? true : this.botHeld;
    this.grip(1, wants, step);
  }

  private begin(now: number): void {
    this.haul += 1;
    this.seed = Math.floor(this.random() * 0xffffffff);
    this.from = now + this.rules.ready;
    this.grips = [];
    this.heard = {};
    this.end = undefined;
    this.work = new Haul(this.rules, this.way, this.seed, this.haul);
    this.version += 1;
  }

  view(): PlaceView {
    const { way, haul, seed, from, hands, grips, heard, end, total } = this;
    return {
      ...{ test: 'tray', way, haul, seed, from, hands, grips, heard: { ...heard } },
      ...{ total: { ...total }, ...(end && { end }) },
    };
  }

  people(): readonly Someone[] {
    return [];
  }
}
