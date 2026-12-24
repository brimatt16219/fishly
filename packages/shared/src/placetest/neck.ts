import type { NeckRules, NeckWay } from '@fishly/content';
import { createRandom, type Random } from '../random.ts';
import {
  type PlaceNews,
  type PlaceRequest,
  type PlaceRun,
  type PlaceView,
  type Someone,
  STAND_IN,
  type StandsAt,
  smooth,
} from './messages.ts';

/**
 * A neck to fish from, for Old Daylight. A great beast walks round a water by
 * the clock, the same for all. Whoever stands still in front of it makes it
 * stop, bow and look; whoever stays may step on its head, is lifted, and
 * fishes from up there until it sets them down.
 *
 * Everything lies about the middle of its water, at 0, 0. It goes round so
 * that its heading grows.
 */

export type NeckMood =
  'walks' | 'shies' | 'bows' | 'looks' | 'waits' | 'lifts' | 'carries' | 'lowers';

/** What it is about, since when, and how far round it was then. */
export interface NeckPhase {
  mood: NeckMood;
  /** What it did before, which its head comes from. */
  was: NeckMood;
  at: number;
  /** Radians round its water, as headings go, and metres a second from there. */
  round: number;
  speed: number;
}

export interface NeckPose {
  /** The middle of its body, on the ground. */
  body: { x: number; z: number; facing: number };
  /** Where its head is, what is up for those on it. */
  head: { x: number; y: number; z: number; facing: number };
}

interface Reach {
  ahead: number;
  inwards: number;
  up: number;
}

const HEAD: Record<NeckMood, (way: NeckWay) => keyof NeckRules['head']> = {
  walks: () => 'strolls',
  shies: () => 'strolls',
  bows: () => 'bows',
  looks: () => 'bows',
  waits: () => 'bows',
  lifts: (way) => way,
  carries: (way) => way,
  lowers: () => 'bows',
};
const between = (a: Reach, b: Reach, share: number): Reach => ({
  ahead: a.ahead + (b.ahead - a.ahead) * share,
  inwards: a.inwards + (b.inwards - a.inwards) * share,
  up: a.up + (b.up - a.up) * share,
});

/** Seconds that a mood lasts, where the clock ends it. */
export function lasts(rules: NeckRules, mood: NeckMood): number {
  switch (mood) {
    case 'shies':
      return rules.runs.seconds;
    case 'walks':
      return Number.POSITIVE_INFINITY;
    default:
      return rules[mood];
  }
}

const roundAt = (rules: NeckRules, phase: NeckPhase, now: number): number =>
  phase.round + (Math.max(0, now - phase.at) * phase.speed) / rules.walks;

/** Where it is at a moment, and its head with it. The same for the room and for every page. */
export function neckAt(rules: NeckRules, way: NeckWay, phase: NeckPhase, now: number): NeckPose {
  const since = Math.max(0, now - phase.at);
  const round = roundAt(rules, phase, now);
  // Round the water as headings go: at `round` it stands at (sin, cos), and walks where that grows.
  const [sin, cos] = [Math.sin(round), Math.cos(round)];
  const body = { x: sin * rules.walks, z: cos * rules.walks, facing: round + Math.PI / 2 };
  const { mood, was } = phase;
  const to = rules.head[HEAD[mood](way)];
  // As it walks on it lifts its head again, in the time it takes to lower it.
  const takes = mood === 'walks' ? rules.bows : lasts(rules, mood);
  const reach = between(rules.head[HEAD[was](way)], to, smooth(since / takes));
  if (mood === 'shies') reach.inwards += 6 * smooth(since) * smooth((takes - since) / 1.2);
  // Ahead is (cos, -sin), and inwards (-sin, -cos).
  const facing = body.facing + Math.atan2(reach.inwards, Math.max(reach.ahead, 0.1)) * 0.75;
  return {
    body,
    head: {
      x: body.x + cos * reach.ahead - sin * reach.inwards,
      z: body.z - sin * reach.ahead - cos * reach.inwards,
      y: reach.up,
      facing,
    },
  };
}

/** From the middle of a head that moves, out into the world, and back. A head looks along its own z. */
export function offHead(
  { x, z, facing }: { x: number; z: number; facing: number },
  at: { x: number; z: number },
): { x: number; z: number } {
  const [sin, cos] = [Math.sin(facing), Math.cos(facing)];
  return { x: x + at.x * cos + at.z * sin, z: z - at.x * sin + at.z * cos };
}
export function ontoHead(
  { x, z, facing }: { x: number; z: number; facing: number },
  at: { x: number; z: number },
): { x: number; z: number } {
  const [sin, cos] = [Math.sin(facing), Math.cos(facing)];
  const [dx, dz] = [at.x - x, at.z - z];
  return { x: dx * cos - dz * sin, z: dx * sin + dz * cos };
}

/** One step on foot: on the head as far as its edge, or on the land, which goes round the water. */
export function neckStep(
  rules: NeckRules,
  pose: NeckPose,
  on: string,
  to: { x: number; z: number },
): { x: number; z: number } {
  if (on === 'head') {
    const { x, z } = rules.top;
    return { x: Math.max(-x, Math.min(x, to.x)), z: Math.max(-z, Math.min(z, to.z)) };
  }
  let { x, z } = to;
  // Never through its body, which goes on: they are moved aside.
  const by = ontoHead(pose.body, to);
  const { long, wide } = rules.body;
  const [halfX, halfZ] = [wide / 2 + 0.5, long / 2 + 0.6];
  if (Math.abs(by.x) < halfX && Math.abs(by.z) < halfZ) {
    const aside = halfX - Math.abs(by.x);
    const along = halfZ - Math.abs(by.z);
    const out =
      aside < along
        ? { x: by.x < 0 ? -halfX : halfX, z: by.z }
        : { x: by.x, z: Math.sign(by.z || 1) * halfZ };
    ({ x, z } = offHead(pose.body, out));
  }
  const far = Math.max(0.001, Math.hypot(x, z));
  const { from, until } = rules.land;
  const kept = Math.max(from + 0.4, Math.min(until - 0.5, far));
  return { x: (x / far) * kept, z: (z / far) * kept };
}

/** Whether a line from a head comes down in its water. */
export const landsIn = (rules: NeckRules, at: { x: number; z: number }): boolean =>
  Math.hypot(at.x, at.z) < rules.lake - 0.6;

export interface NeckLine {
  id: string;
  /** From the head, which takes it along. */
  x: number;
  z: number;
  at: number;
  bites: number;
}

export interface NeckView {
  test: 'neck';
  way: NeckWay;
  phase: NeckPhase;
  lines: readonly NeckLine[];
  caught: number;
  /** Whether it goes on without anybody else. */
  alone: boolean;
}

interface Walker extends StandsAt {
  id: string;
  heardAt: number;
  stillSince: number;
  speed: number;
}

/** Seconds after the first has stepped on that it waits for others. */
const OTHERS = 1.6;

export class NeckRun implements PlaceRun {
  version = 0;
  private phase: NeckPhase;
  private readonly walkers = new Map<string, Walker>();
  private lines: NeckLine[] = [];
  private caught = 0;
  private steppedAt: number | undefined;
  private news: { news: PlaceNews; to?: string }[] = [];
  private botCastsAt = 0;
  private last: number;
  private readonly random: Random;

  private readonly rules: NeckRules;
  private readonly way: NeckWay;
  private readonly isAlone: boolean;

  constructor(rules: NeckRules, way: NeckWay, isAlone: boolean, seed: number, now: number) {
    this.rules = rules;
    this.way = way;
    this.isAlone = isAlone;
    this.random = createRandom(seed);
    this.last = now;
    // They begin on its road, and it comes towards them from a little way off.
    this.phase = {
      mood: 'walks',
      was: 'shies',
      at: now,
      round: -20 / rules.walks,
      speed: rules.speed,
    };
  }

  readonly hasRoom = true;

  join(id: string, now: number): void {
    const { walks } = this.rules;
    const round = this.phase.mood === 'walks' && this.walkers.size === 0 ? 0 : this.ahead(now);
    const aside = this.walkers.size * 1.5;
    this.put(id, {
      ...{ on: 'land', x: Math.sin(round) * (walks + aside), z: Math.cos(round) * (walks + aside) },
      facing: round - Math.PI / 2,
    });
    if (!this.isAlone && this.walkers.size === 1) this.put(STAND_IN, this.beside(id));
    else if (this.walkers.size > 2) this.walkers.delete(STAND_IN);
    this.version += 1;
  }

  private ahead(now: number): number {
    return roundAt(this.rules, this.phase, now) + 14 / this.rules.walks;
  }

  private put(id: string, at: StandsAt): void {
    this.walkers.set(id, { id, ...at, heardAt: this.last, stillSince: this.last, speed: 0 });
    this.news.push({ news: { type: 'put', at }, to: id });
  }

  /** Where the one who stands in goes: a little to the side of a player. */
  private beside(id: string): StandsAt {
    const { x, z, facing } = this.walkers.get(id) ?? { x: 0, z: this.rules.walks, facing: 0 };
    const far = Math.hypot(x, z);
    const out = (far + (far > this.rules.walks ? -1.6 : 1.6)) / Math.max(far, 0.1);
    return { on: 'land', x: x * out, z: z * out, facing };
  }

  leave(id: string): void {
    this.walkers.delete(id);
    this.lines = this.lines.filter((line) => line.id !== id);
    this.version += 1;
  }

  private pose(now: number): NeckPose {
    return neckAt(this.rules, this.way, this.phase, now);
  }

  hear(id: string, request: PlaceRequest, now: number): void {
    const who = this.walkers.get(id);
    if (!who) return;
    if (request.type === 'at') this.walked(who, request, now);
    else if (request.type === 'up') this.steps(who, now);
    else if (request.type === 'cast') this.casts(who, request, now);
    else if (request.type === 'hook') this.hooks(id, now);
  }

  private walked(who: Walker, to: StandsAt, now: number): void {
    if (to.on !== who.on) return;
    const { x, z } = neckStep(this.rules, this.pose(now), who.on, to);
    const seconds = Math.max(0.05, now - who.heardAt);
    const gone = Math.hypot(x - who.x, z - who.z);
    const isFar = gone > 9 * seconds + 1.5 || Math.hypot(x - to.x, z - to.z) > 2.5;
    if (isFar) {
      const { on, x: atX, z: atZ, facing } = who;
      this.news.push({ news: { type: 'put', at: { on, x: atX, z: atZ, facing } }, to: who.id });
      return;
    }
    who.speed = gone / seconds;
    if (who.speed > 0.6) who.stillSince = now;
    Object.assign(who, { x, z, facing: to.facing, heardAt: now });
  }

  private steps(who: Walker, now: number): void {
    const { head } = this.pose(now);
    const { mood } = this.phase;
    const onIt = [...this.walkers.values()].filter(({ on }) => on === 'head').length;
    if (mood !== 'waits' || who.on !== 'land' || onIt >= this.rules.places) return;
    if (!isByHead(who, head)) return;
    const at = {
      on: 'head',
      x: [0, 1.1, -1.1, 0][onIt] ?? 0,
      z: onIt === 3 ? -1.4 : 0.4,
      facing: 0,
    };
    Object.assign(who, at, { heardAt: now });
    this.news.push({ news: { type: 'put', at }, to: who.id });
    this.steppedAt ??= now;
    this.version += 1;
  }

  private casts(who: Walker, to: { x: number; z: number }, now: number): void {
    const { cast, bites } = this.rules;
    const { mood } = this.phase;
    const { head } = this.pose(now);
    const spot = offHead(head, to);
    const far = Math.hypot(to.x - who.x, to.z - who.z);
    const isGood = far > cast.from - 1 && far < cast.until + 1 && landsIn(this.rules, spot);
    if (who.on !== 'head' || mood !== 'carries' || !isGood) return;
    if (this.lines.some(({ id }) => id === who.id)) return;
    const waits = bites.from + (bites.until - bites.from) * this.random();
    this.lines.push({ id: who.id, x: to.x, z: to.z, at: now, bites: now + 0.6 + waits });
    this.version += 1;
  }

  /** Pressed: a fish if it bites, and else the line comes in. */
  private hooks(id: string, now: number): void {
    const line = this.lines.find((one) => one.id === id);
    if (!line) return;
    const isBite = now >= line.bites - 0.15 && now <= line.bites + this.rules.answer + 0.3;
    this.lines = this.lines.filter((one) => one !== line);
    if (isBite) this.caught += 1;
    this.news.push({ news: { type: isBite ? 'caught' : 'nothing', id } });
    this.version += 1;
  }

  private goOn(mood: NeckMood, now: number): void {
    const { speed, carrying } = this.rules;
    const goes =
      mood === 'walks' || mood === 'shies'
        ? speed
        : mood === 'carries' && this.way === 'walks'
          ? carrying
          : 0;
    this.phase = {
      mood,
      was: this.phase.mood,
      at: now,
      round: roundAt(this.rules, this.phase, now),
      speed: goes,
    };
    this.version += 1;
  }

  tick(now: number): readonly { news: PlaceNews; to?: string }[] {
    this.standIn(now, Math.min(0.2, now - this.last));
    this.last = now;
    const { rules, phase } = this;
    const since = now - phase.at;
    const isUp = since >= lasts(rules, phase.mood);
    switch (phase.mood) {
      case 'walks':
        this.looksOut(now, since);
        break;
      case 'shies':
        if (isUp) this.goOn('walks', now);
        break;
      case 'bows':
        if (isUp) this.goOn('looks', now);
        break;
      case 'looks':
        if (isUp) {
          this.steppedAt = undefined;
          this.goOn('waits', now);
        }
        break;
      case 'waits': {
        const isFull = this.steppedAt !== undefined && now > this.steppedAt + OTHERS;
        if (isFull) this.goOn('lifts', now);
        else if (isUp && this.steppedAt === undefined) this.goOn('walks', now);
        break;
      }
      case 'lifts':
        if (isUp) this.goOn('carries', now);
        break;
      case 'carries': {
        // It sets them down between two bites, not in one.
        const isBusy = this.lines.some(({ bites }) => now > bites - 0.5);
        const isEmpty = !this.anybodyUp;
        if ((isUp && !isBusy) || isEmpty) {
          this.lines = [];
          this.goOn('lowers', now);
        }
        break;
      }
      case 'lowers':
        if (isUp) this.setDown(now);
        break;
    }
    for (const line of [...this.lines]) {
      if (now <= line.bites + rules.answer + 0.3) continue;
      this.lines = this.lines.filter((one) => one !== line);
      this.news.push({ news: { type: 'lost', id: line.id } });
      this.version += 1;
    }
    const { news } = this;
    this.news = [];
    return news;
  }

  private get anybodyUp(): boolean {
    return [...this.walkers.values()].some(({ on, id }) => on === 'head' && id !== STAND_IN);
  }

  /** As it walks: does anybody stand still before it, or run at it? */
  private looksOut(now: number, since: number): void {
    if (since < this.rules.bows) return;
    const { body, head } = this.pose(now);
    const { sees, still, runs } = this.rules;
    const players = [...this.walkers.values()].filter(({ id }) => id !== STAND_IN);
    const runner = players.some(
      ({ x, z, speed }) => speed > runs.speed && Math.hypot(x - head.x, z - head.z) < runs.within,
    );
    if (runner) {
      this.goOn('shies', now);
      return;
    }
    const waits = players.some((who) => {
      const { x, z } = ontoHead(body, who);
      const isAhead = z > sees.from && z < sees.until && Math.abs(x) < sees.aside;
      return isAhead && now - who.stillSince >= still && now - who.heardAt < 2;
    });
    // It goes on until its head can come down just before them.
    const near = players.some((who) => {
      const { x, z } = ontoHead(body, who);
      return Math.abs(x) < sees.aside && z > sees.from && z < this.rules.head.bows.ahead + 2.2;
    });
    if (waits && near) this.goOn('bows', now);
  }

  private setDown(now: number): void {
    const { head } = this.pose(now);
    let i = 0;
    for (const who of this.walkers.values()) {
      if (who.on !== 'head') continue;
      const off = offHead(head, { x: (i++ - 0.5) * 1.5, z: this.rules.top.z + 1.2 });
      const spot = neckStep(this.rules, this.pose(now), 'land', off);
      this.put(who.id, { on: 'land', ...spot, facing: head.facing + Math.PI });
    }
    this.goOn('walks', now);
  }

  /** Does what the player does, a moment later, and fishes beside them. */
  private standIn(now: number, seconds: number): void {
    const bot = this.walkers.get(STAND_IN);
    const lead = [...this.walkers.values()].find(({ id }) => id !== STAND_IN);
    if (!bot || !lead) return;
    if (bot.on === 'land') {
      if (lead.on === 'head') {
        if (this.steppedAt !== undefined && now > this.steppedAt + 0.7) {
          // They may stand a little farther off than a player would have to.
          const { head } = this.pose(now);
          const far = Math.hypot(bot.x - head.x, bot.z - head.z);
          if (far < NEAR_HEAD + 2) Object.assign(bot, offHead(head, { x: 1.5, z: 2.5 }));
          this.steps(bot, now);
        }
        return;
      }
      const to = this.beside(lead.id);
      const [dx, dz] = [to.x - bot.x, to.z - bot.z];
      const far = Math.hypot(dx, dz);
      if (far < 0.4) return;
      const share = Math.min(1, (3.6 * seconds) / far);
      const next = neckStep(this.rules, this.pose(now), 'land', {
        x: bot.x + dx * share,
        z: bot.z + dz * share,
      });
      Object.assign(bot, next, { facing: Math.atan2(dx, dz) });
      return;
    }
    if (this.phase.mood !== 'carries') return;
    const line = this.lines.find(({ id }) => id === STAND_IN);
    if (line) {
      if (now > line.bites + 0.7) {
        this.hooks(STAND_IN, now);
        this.botCastsAt = now + 1.5 + this.random() * 2;
      }
      return;
    }
    if (now < Math.max(this.botCastsAt, this.phase.at + 2.5)) return;
    this.botCastsAt = now + 1;
    const way = 0.5 + this.random() * 0.5;
    const far = 4 + this.random() * 4;
    bot.facing = way;
    this.casts(bot, { x: bot.x + Math.sin(way) * far, z: bot.z + Math.cos(way) * far }, now);
  }

  view(): PlaceView {
    const { way, phase, lines, caught, isAlone } = this;
    return { test: 'neck', way, phase, lines, caught, alone: isAlone };
  }

  people(): readonly Someone[] {
    return [...this.walkers.values()].map(({ id, on, x, z, facing }) => ({ id, on, x, z, facing }));
  }
}

const NEAR_HEAD = 4.2;
/** Whether somebody stands near enough to a head on the ground to step on it. */
export const isByHead = (at: { x: number; z: number }, head: { x: number; z: number }): boolean =>
  Math.hypot(at.x - head.x, at.z - head.z) < NEAR_HEAD;
