import type { BeastMood, Boat, TowRules, TowWay } from '@fishly/content';
import { createRandom, type Random } from '../random.ts';
import { DRIFT, type Pose, type Sailing, toSea } from '../sail.ts';
import { believed, Course, onStretch, type Stretch, Trail } from './course.ts';
import { hookAt, lineAfter, mayHold, tension, towed } from './tow.ts';

/** A stretch of its way, with how long the mood it is in still lasts, and what comes then. */
export interface TowStretch extends Stretch<BeastMood> {
  until: number;
  comes: BeastMood;
}

/** A place on the water that it strikes at a moment of the room's clock. */
export interface TowMark {
  id: number;
  x: number;
  z: number;
  radius: number;
  lands: number;
}

/** One boat's line, as the pages are told of it. */
export interface TowLine {
  id: string;
  on: boolean;
  slot: number;
  /** Metres of line out, which only matters in `haul`. */
  length: number;
  /** From 0 to 1, where it parts (`haul`). */
  strain: number;
  /** Its crew has just been knocked over. */
  wet: boolean;
}

export interface TowHandView {
  id: string;
  boat: string;
  on: boolean;
  held: boolean;
  /** Of this hand's own line, from 0 to 1 (`swing`). */
  strain: number;
}

export type TowEnd = 'won' | 'lost';

export type TowEvent =
  | { type: 'way'; stretches: TowStretch[] }
  | { type: 'marks'; marks: TowMark[] }
  | { type: 'told'; what: 'hooked' | 'parted' | 'off' | 'struck'; boat: string; hand?: string }
  | { type: 'ended'; how: TowEnd; seconds: number };

/** What the room keeps of a boat. */
interface TowBoat {
  id: string;
  boat: Boat;
  trail: Trail;
  slot: number;
  length: number;
  strain: number;
  wetUntil: number;
  farSince: number | undefined;
  /** What it did since the last stretch of the way was made: how the line pulled, on the whole. */
  pull: { x: number; z: number; steps: number };
  tally: { struck: number; parted: number; work: number };
}

interface TowHand {
  id: string;
  boat: string;
  on: boolean;
  strain: number;
  held: boolean;
  /** How far the wheel is pushed back, for a hand at the helm. */
  backs: number;
  /** What it said and when, not judged yet. */
  said: { t: number; held: boolean; backs: number }[];
  /** No line is thrown again before this. */
  waitsUntil: number;
}

const STEP = 0.05;
/** A line stretched this many times its length comes off after so many seconds. */
const TOO_FAR = 1.9;
const FAR_SECONDS = 1.5;
/** Seconds before a parted line is thrown again. */
const AGAIN = 2;
/** Seconds that it must have pulled before one of its marks lands: about as long as the mark is seen. */
const PULLED = 3;
/** In `haul` its way is made this many seconds at a time, and told so far ahead: what pulls it counts soon. */
const HAUL_STRETCH = 1;
const HAUL_NOTICE = 1;
/** Nobody on: it keeps this far from the boats, going round them. */
const LOOKS_FROM = 21;

/**
 * Three boats on one great thing, as the room decides it. Pages say where their
 * boat was and what their hand did, and when; the room waits a little for all
 * of that to come in, and then judges the moment it speaks of. So nobody is
 * struck where their own page did not have them, up to that much delay.
 */
export class TowFight {
  readonly course = new Course<BeastMood>();
  marks: TowMark[] = [];
  /** What is left of its strength, in seconds of work, and what there was. */
  strength: number;
  readonly whole: number;
  end: TowEnd | undefined;
  /** When the first line took hold. */
  begun: number | undefined;

  private readonly boats = new Map<string, TowBoat>();
  private readonly hands = new Map<string, TowHand>();
  private readonly random: Random;
  private judged: number;
  private round = -1;
  private mood: BeastMood = 'looks';
  private moodUntil: number;
  private comes: BeastMood = 'looks';
  private nextMark = 0;
  private nextId = 1;
  private events: TowEvent[] = [];

  readonly rules: TowRules;
  readonly way: TowWay;
  private readonly home: { x: number; z: number };

  /** `size`: how many boats it is for. One alone finds it weaker. */
  constructor(
    rules: TowRules,
    way: TowWay,
    home: { x: number; z: number },
    size: number,
    seed: number,
    now: number,
    from: Pose,
  ) {
    this.rules = rules;
    this.way = way;
    this.home = home;
    this.random = createRandom(seed);
    this.whole = rules.strength.first + rules.strength.more * Math.max(0, size - 1);
    this.strength = this.whole;
    this.judged = now - rules.late;
    this.moodUntil = now;
    const { speed } = rules.moods.looks;
    this.course.add({
      ...from,
      kind: 'looks',
      from: now - 1,
      seconds: 1,
      was: speed,
      speed,
      bend: rules.moods.looks.bend / 2,
      vx: 0,
      vz: 0,
    });
  }

  // ------------------------------------------------------------ what the pages say

  join(id: string, boat: Boat, at: Pose, now: number): void {
    const trail = new Trail();
    trail.push(now - this.rules.late, at);
    this.boats.set(id, {
      id,
      boat,
      trail,
      slot: 0,
      length: this.rules.haul.line.start,
      strain: 0,
      wetUntil: 0,
      farSince: undefined,
      pull: { x: 0, z: 0, steps: 0 },
      tally: { struck: 0, parted: 0, work: 0 },
    });
  }

  leave(id: string): void {
    this.letGo(id);
    this.boats.delete(id);
    for (const hand of [...this.hands.values()]) if (hand.boat === id) this.hands.delete(hand.id);
  }

  /** Somebody aboard a boat, who can throw a line. */
  board(hand: string, boat: string): void {
    const known = this.hands.get(hand);
    if (known?.boat === boat) return;
    if (known) this.dropHand(hand);
    this.hands.set(hand, {
      id: hand,
      boat,
      on: false,
      strain: 0,
      held: false,
      backs: 0,
      said: [],
      waitsUntil: 0,
    });
  }

  /** A player is gone, or their connection: their line is in, and the others hold on. */
  dropHand(id: string): void {
    const hand = this.hands.get(id);
    if (!hand) return;
    this.hands.delete(id);
    if (hand.on && !this.isOn(hand.boat)) this.lineIn(hand.boat, 'off');
  }

  sailed(id: string, at: Pose, t: number, now: number): void {
    this.boats.get(id)?.trail.push(believed(t, now), at);
  }

  hand(id: string, said: { t: number; held: boolean; backs: number }, now: number): void {
    const hand = this.hands.get(id);
    if (!hand || hand.said.length > 40) return;
    const t = believed(said.t, now);
    hand.said.push({ t, held: said.held, backs: Math.max(0, Math.min(1, said.backs)) });
  }

  /** Somebody throws a line. It takes hold if the thing is up and near enough. */
  throw(id: string, now: number): boolean {
    const hand = this.hands.get(id);
    const boat = hand && this.boats.get(hand.boat);
    if (!hand || !boat || hand.on || this.end || now < hand.waitsUntil) return false;
    if (now < boat.wetUntil || !this.reaches(boat, now)) return false;
    const isFirst = !this.isOn(boat.id);
    if (isFirst) {
      const slot = this.freeHook(boat, now);
      if (slot === undefined) return false;
      const far = this.farFrom(boat, slot, now);
      Object.assign(boat, { slot, strain: 0, farSince: undefined });
      const { start, most } = this.rules.haul.line;
      boat.length = Math.min(most, Math.max(start, far));
    }
    Object.assign(hand, { on: true, strain: 0, said: [], held: false });
    this.begun ??= now;
    this.events.push({ type: 'told', what: 'hooked', boat: boat.id, hand: id });
    return true;
  }

  /** The helm lets go for the whole boat. */
  letGo(boatId: string): void {
    if (!this.isOn(boatId)) return;
    for (const hand of this.hands.values()) if (hand.boat === boatId) hand.on = false;
    this.lineIn(boatId, 'off');
  }

  isOn(boatId: string): boolean {
    for (const hand of this.hands.values()) if (hand.boat === boatId && hand.on) return true;
    return false;
  }

  /** How fast the hook of a boat's line goes now, or nothing without a line on. */
  hook(boatId: string, now: number) {
    const boat = this.boats.get(boatId);
    if (!boat || !this.isOn(boatId)) return undefined;
    return hookAt(this.rules, boat.slot, (t) => this.course.at(t), now);
  }

  tally(boatId: string): TowBoat['tally'] | undefined {
    return this.boats.get(boatId)?.tally;
  }

  view(): { at: number; strength: number; lines: TowLine[]; hands: TowHandView[] } {
    return {
      at: this.judged,
      strength: Math.max(0, this.strength / this.whole),
      lines: [...this.boats.values()].map(({ id, slot, length, strain, wetUntil }) => ({
        id,
        on: this.isOn(id),
        slot,
        length,
        strain,
        wet: this.judged < wetUntil,
      })),
      hands: [...this.hands.values()].map(({ id, boat, on, held, strain }) => ({
        id,
        boat,
        on,
        held,
        strain,
      })),
    };
  }

  // ------------------------------------------------------------ time

  tick(now: number): TowEvent[] {
    if (!this.end) {
      this.plan(now);
      if (this.way === 'swing') this.strike(now);
      while (this.judged + STEP <= now - this.rules.late && !this.end) {
        this.judged += STEP;
        this.judge(this.judged);
      }
      const { begun } = this;
      if (!this.end && begun !== undefined && now - begun > this.rules.stays) this.finish('lost');
    }
    const { events } = this;
    this.events = [];
    return events;
  }

  private finish(how: TowEnd): void {
    this.end = how;
    const seconds = Math.round(this.judged - (this.begun ?? this.judged));
    this.events.push({ type: 'ended', how, seconds });
  }

  private judge(t: number): void {
    const mood = this.course.on(t);
    if (!mood) return;
    const isSettled = t - (this.moodSince(t) ?? mood.from) >= this.rules.grace;
    for (const boat of this.boats.values()) {
      const hands = [...this.hands.values()].filter((hand) => hand.boat === boat.id);
      for (const hand of hands) {
        while (hand.said[0] && hand.said[0].t <= t) {
          const { held, backs } = hand.said.shift() ?? hand;
          Object.assign(hand, { held, backs });
        }
      }
      const on = hands.filter((hand) => hand.on);
      if (on.length === 0) continue;
      const at = boat.trail.at(t);
      const hook = hookAt(this.rules, boat.slot, (moment) => this.course.at(moment), t);
      if (!at || !hook) continue;
      const far = Math.hypot(hook.x - at.x, hook.z - at.z);
      const isWet = t < boat.wetUntil;
      const work =
        this.way === 'swing'
          ? this.swings(boat, on, mood.kind, isSettled, isWet)
          : this.hauls(boat, on, mood.kind, far, hook, at);
      boat.tally.work += work * STEP;
      this.strength -= work * STEP;
      this.stretches(boat, far, t);
    }
    if (this.way === 'swing') this.land(t);
    if (this.strength <= 0) this.finish('won');
  }

  /** The hands on their lines while it tows them. Gives the work they do. */
  private swings(
    boat: TowBoat,
    on: TowHand[],
    mood: BeastMood,
    isSettled: boolean,
    isWet: boolean,
  ): number {
    const { hand: rules, work, more, swing } = this.rules;
    let done = 0;
    let holding = 0;
    for (const hand of on) {
      const held = hand.held && !isWet;
      if (!held) hand.strain -= rules.rests * STEP;
      else if (!mayHold(mood) && isSettled) hand.strain += rules.strains * STEP;
      else if (mayHold(mood)) hand.strain -= rules.eases * STEP;
      hand.strain = Math.max(0, hand.strain);
      if (hand.strain >= 1) {
        this.part(hand);
        continue;
      }
      if (held) {
        done += work[mood] * (holding === 0 ? 1 : more);
        holding++;
      }
      if (mood === 'rests' && !isWet) done += hand.backs * swing.backs;
    }
    boat.strain = Math.max(0, ...on.map(({ strain }) => strain));
    return done;
  }

  /** One boat sailing against it, all hands on one line. */
  private hauls(
    boat: TowBoat,
    on: TowHand[],
    mood: BeastMood,
    far: number,
    hook: { x: number; z: number },
    at: Pose,
  ): number {
    const { haul, work, more } = this.rules;
    const held = on.filter((hand) => hand.held).length;
    const taut = tension(this.rules, far, boat.length);
    boat.length = lineAfter(this.rules, boat.length, taut, held > 0, STEP);
    const share = Math.min(1.2, taut) / Math.max(0.01, far);
    boat.pull.x += (at.x - hook.x) * share;
    boat.pull.z += (at.z - hook.z) * share;
    boat.pull.steps++;
    if (taut > 1) boat.strain += Math.min(1.2, 0.3 + (taut - 1)) * haul.parts * STEP;
    else boat.strain = Math.max(0, boat.strain - haul.mends * STEP);
    if (boat.strain >= 1) {
      for (const hand of on) this.part(hand);
      return 0;
    }
    if (taut < haul.taut) return 0;
    const hands = 1 + (held > 0 ? 0.5 + (held - 1) * more * 0.5 : 0);
    return Math.max(work[mood], 0.25) * hands;
  }

  /** A line that has come to be far too long comes off: a page that does not go along loses it. */
  private stretches(boat: TowBoat, far: number, t: number): void {
    const { line } = this.rules.swing;
    const most = this.way === 'swing' ? line * TOO_FAR : this.rules.haul.line.most * 1.35;
    if (far <= most) {
      boat.farSince = undefined;
      return;
    }
    boat.farSince ??= t;
    if (t - boat.farSince < FAR_SECONDS) return;
    for (const hand of this.hands.values()) if (hand.boat === boat.id) hand.on = false;
    this.lineIn(boat.id, 'parted');
  }

  private part(hand: TowHand): void {
    hand.on = false;
    hand.strain = 0;
    hand.waitsUntil = this.judged + this.rules.late + AGAIN;
    const boat = this.boats.get(hand.boat);
    if (boat) {
      boat.tally.parted++;
      boat.strain = 0;
    }
    // It gets its breath back.
    this.strength = Math.min(this.whole, this.strength + this.rules.hand.lost);
    this.events.push({ type: 'told', what: 'parted', boat: hand.boat, hand: hand.id });
  }

  private lineIn(boatId: string, what: 'off' | 'parted'): void {
    this.events.push({ type: 'told', what, boat: boatId });
  }

  // ------------------------------------------------------------ marks

  /** Marks come where a boat would lie if nobody leant on its wheel. */
  private strike(now: number): void {
    const { radius, warning, every } = this.rules.swing.marks;
    if (this.begun === undefined || now < this.nextMark) return;
    const lands = now + warning;
    // Only where it has drawn the boats on for a while before: a wheel does nothing on a slack line.
    const pulls = [lands - PULLED, lands].every((t) => {
      const mood = this.course.on(t)?.kind;
      return mood === 'swims' || mood === 'runs';
    });
    if (!pulls) return;
    this.nextMark = now + every * (0.8 + this.random() * 0.4);
    const marks: TowMark[] = [];
    for (const boat of this.boats.values()) {
      if (!this.isOn(boat.id)) continue;
      const lies = this.driftsTo(boat, now, lands);
      if (lies) marks.push({ id: this.nextId++, ...lies, radius, lands });
    }
    if (marks.length === 0) return;
    this.marks.push(...marks);
    this.events.push({ type: 'marks', marks });
  }

  /** Where a towed boat gets to if nobody touches its wheel from now on. */
  private driftsTo(
    { boat, trail, slot }: TowBoat,
    now: number,
    until: number,
  ): { x: number; z: number } | undefined {
    const at = trail.last;
    const before = trail.at(now - 0.6);
    const after = trail.at(now - 0.2);
    if (!at || !before || !after) return undefined;
    let going: Sailing = {
      ...at,
      vx: (after.x - before.x) / 0.4,
      vz: (after.z - before.z) / 0.4,
      spin: 0,
    };
    for (let t = now; t < until; t += STEP) {
      const hook = hookAt(this.rules, slot, (moment) => this.course.at(moment), t);
      if (hook) going = towed(this.rules, boat, going, DRIFT, hook, STEP);
    }
    return { x: going.x, z: going.z };
  }

  private land(t: number): void {
    const landed = this.marks.filter(({ lands }) => lands <= t);
    if (landed.length === 0) return;
    this.marks = this.marks.filter(({ lands }) => lands > t);
    const { struck, wet } = this.rules.swing;
    for (const boat of this.boats.values()) {
      const at = this.isOn(boat.id) && boat.trail.at(t);
      if (!at) continue;
      if (!landed.some(({ x, z, radius }) => Math.hypot(x - at.x, z - at.z) < radius)) continue;
      boat.tally.struck++;
      boat.wetUntil = t + wet;
      this.events.push({ type: 'told', what: 'struck', boat: boat.id });
      for (const hand of this.hands.values()) {
        if (hand.boat !== boat.id || !hand.on) continue;
        hand.strain += struck;
        if (hand.strain >= 1) this.part(hand);
      }
    }
  }

  // ------------------------------------------------------------ its way

  private moodSince(t: number): number | undefined {
    const { all } = this.course;
    let since: number | undefined;
    let kind: BeastMood | undefined;
    for (const one of all) {
      if (one.from > t) break;
      if (one.kind !== kind) since = one.from;
      kind = one.kind;
    }
    return since;
  }

  private plan(now: number): void {
    const notice = this.way === 'swing' ? this.rules.notice : HAUL_NOTICE;
    const made: TowStretch[] = [];
    for (;;) {
      const { last } = this.course;
      if (!last) return;
      const from = last.from + last.seconds;
      if (from > now + notice) break;
      if (from >= this.moodUntil) this.turnMood(from);
      const seconds =
        this.way === 'swing'
          ? this.moodUntil - from
          : Math.min(HAUL_STRETCH, this.moodUntil - from);
      const next = this.stretch(last, from, Math.max(0.25, seconds));
      this.course.add(next);
      made.push(next);
    }
    if (made.length > 0) this.events.push({ type: 'way', stretches: made });
  }

  private turnMood(from: number): void {
    const { round, moods } = this.rules;
    const someone = [...this.boats.keys()].some((id) => this.isOn(id));
    // With nobody on, it comes round to them for another look.
    if (someone) this.round = (this.round + 1) % round.length;
    this.mood = someone ? (round[this.round] ?? 'swims') : 'looks';
    this.comes = someone ? (round[(this.round + 1) % round.length] ?? 'swims') : 'looks';
    this.moodUntil = from + moods[this.mood].seconds;
  }

  private stretch(last: Stretch<BeastMood>, from: number, seconds: number): TowStretch {
    const at = onStretch(last, from);
    const { speed, bend: most } = this.rules.moods[this.mood];
    const drift = this.way === 'haul' ? this.drawnBy() : { x: 0, z: 0 };
    const base = {
      ...at,
      kind: this.mood,
      from,
      seconds,
      was: last.speed,
      speed,
      vx: drift.x,
      vz: drift.z,
      until: this.moodUntil,
      comes: this.comes,
    };
    let best: TowStretch = { ...base, bend: 0 };
    let least = Number.POSITIVE_INFINITY;
    for (const share of [-1, -0.6, -0.25, 0.25, 0.6, 1]) {
      const way = { ...base, bend: most * share };
      const worth = this.costs(onStretch(way, from + Math.max(3, seconds))) + this.random() * 8;
      if (worth >= least) continue;
      least = worth;
      best = way;
    }
    return best;
  }

  /** How little it likes to get to a place: too far from home, or from a boat that has yet to get a line on. */
  private costs({ x, z }: Pose): number {
    const { home, rules } = this;
    const away = Math.hypot(x - home.x, z - home.z);
    let cost = Math.max(0, away - rules.roams * 0.6) * 0.6;
    const boats = [...this.boats.values()];
    const waiting = boats.filter(({ id }) => !this.isOn(id));
    const places = (waiting.length > 0 ? waiting : []).flatMap(({ trail }) => trail.last ?? []);
    if (places.length === 0) return cost;
    if (waiting.length === boats.length) {
      const mid = {
        x: places.reduce((sum, at) => sum + at.x, 0) / places.length,
        z: places.reduce((sum, at) => sum + at.z, 0) / places.length,
      };
      return Math.abs(Math.hypot(x - mid.x, z - mid.z) - LOOKS_FROM);
    }
    cost += Math.min(...places.map((at) => Math.hypot(x - at.x, z - at.z))) * 0.5;
    return cost;
  }

  /** How fast all taut lines together move it, and a fresh count of that. */
  private drawnBy(): { x: number; z: number } {
    let [x, z] = [0, 0];
    for (const { id, pull } of this.boats.values()) {
      if (this.isOn(id) && pull.steps > 0) {
        x += pull.x / pull.steps;
        z += pull.z / pull.steps;
      }
      Object.assign(pull, { x: 0, z: 0, steps: 0 });
    }
    const { moves } = this.rules.haul;
    return { x: x * moves, z: z * moves };
  }

  // ------------------------------------------------------------ hooks

  private reaches(boat: TowBoat, now: number): boolean {
    const at = boat.trail.last;
    const there = this.course.at(now);
    if (!at || !there || this.course.on(now)?.kind === 'dives') return false;
    return Math.hypot(there.x - at.x, there.z - at.z) <= this.rules.reach;
  }

  private farFrom({ trail }: TowBoat, slot: number, now: number): number {
    const at = trail.last;
    const hook = this.rules.hooks[slot];
    const there = this.course.at(now);
    if (!at || !hook || !there) return 0;
    const spot = toSea(there, hook.x, hook.z);
    return Math.hypot(spot.x - at.x, spot.z - at.z);
  }

  /** Every boat has a hook of its own, the nearest that is free, so that lines fan out and never cross. */
  private freeHook(boat: TowBoat, now: number): number | undefined {
    const taken = new Set(
      [...this.boats.values()].filter(({ id }) => this.isOn(id)).map(({ slot }) => slot),
    );
    return this.rules.hooks
      .map((_, slot) => slot)
      .filter((slot) => !taken.has(slot))
      .sort((a, b) => this.farFrom(boat, a, now) - this.farFrom(boat, b, now))[0];
  }
}
