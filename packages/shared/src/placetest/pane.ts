import type { PaneRules, PaneWidth } from '@fishly/content';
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
 * The round window of the Half-Pint: a submarine that one sees nothing of the
 * deep from but what lies under her window. One has the helm and one the
 * lamp. A fish that the light falls on stops for it; lie still, let the line
 * down beside it, and it bites.
 */
export interface Drifting {
  x: number;
  z: number;
  vx: number;
  vz: number;
}

/** One fixed step of hers, with a push over the sea of up to 1. */
export function paneStep(rules: PaneRules, at: Drifting, push: { x: number; z: number }): Drifting {
  const dt = 1 / rules.steps;
  const strong = Math.max(1, Math.hypot(push.x, push.z));
  const next = (v: number, p: number): number =>
    v + ((p / strong) * rules.gathers - v * (rules.gathers / rules.speed)) * dt;
  const drags = push.x === 0 && push.z === 0 ? 1 - rules.drags * dt : 1;
  const [vx, vz] = [next(at.vx, push.x) * drags, next(at.vz, push.z) * drags];
  const within = (value: number): number => Math.max(-rules.half, Math.min(rules.half, value));
  return { x: within(at.x + vx * dt), z: within(at.z + vz * dt), vx, vz };
}

/** A fish that has stopped for the light: so many seconds of its round are lost, and more until `until`. */
export interface Charmed {
  lost: number;
  since?: number;
  until?: number;
  /** Caught: not there until then. */
  gone?: number;
}

/** How far on its round a fish is, in seconds. */
function onRound(charmed: Charmed | undefined, now: number): number {
  const { lost = 0, since, until } = charmed ?? {};
  const waits = since === undefined ? 0 : Math.max(0, Math.min(now, until ?? now) - since);
  return now - lost - waits;
}

/** Where a fish is, and which way it looks. */
export function paneFish(
  rules: PaneRules,
  index: number,
  charmed: Charmed | undefined,
  now: number,
): { x: number; z: number; facing: number } | undefined {
  const fish = rules.fish[index];
  if (!fish || (charmed?.gone !== undefined && now < charmed.gone)) return undefined;
  const turn = ((onRound(charmed, now) / fish.seconds) * 2 + index * 0.37) * Math.PI;
  // A round with a bend in it, so that it is not a circle one could learn.
  return {
    x: fish.x + Math.sin(turn) * fish.wide,
    z: fish.z + Math.sin(turn * 2 + index) * fish.deep * 0.5 + Math.cos(turn) * fish.deep * 0.5,
    facing: Math.atan2(
      Math.cos(turn) * fish.wide,
      Math.cos(turn * 2 + index) * fish.deep - Math.sin(turn) * fish.deep * 0.5,
    ),
  };
}

export interface PaneView {
  test: 'pane';
  wide: PaneWidth;
  helm: string | undefined;
  lamp: string | undefined;
  charmed: readonly Charmed[];
  /** The line under her: since when, and when what takes it bites. */
  line?: { at: number; bites?: number; fish?: number };
  found: readonly string[];
  caught: number;
  alone: boolean;
}

const LATE = 0.3;

export class PaneRun implements PlaceRun {
  version = 0;
  private players: string[] = [];
  private at: Drifting = { x: 0, z: 0, vx: 0, vz: 0 };
  private heardAt: number;
  private light = { x: 0, z: 0 };
  private readonly charmed: Charmed[];
  private readonly lit: number[];
  private line: PaneView['line'];
  private found: string[] = [];
  private caught = 0;
  private news: { news: PlaceNews; to?: string }[] = [];
  private last: number;
  private readonly random: Random;
  private tour = 0;
  private restsUntil = 0;

  private readonly rules: PaneRules;
  private readonly wide: PaneWidth;
  /** The duck has the helm, and the first who comes the lamp. */
  private readonly isDuck: boolean;

  constructor(rules: PaneRules, wide: PaneWidth, isDuck: boolean, seed: number, now: number) {
    this.rules = rules;
    this.wide = wide;
    this.isDuck = isDuck;
    this.random = createRandom(seed);
    this.last = now;
    this.heardAt = now;
    this.charmed = rules.fish.map(() => ({ lost: 0 }));
    this.lit = rules.fish.map(() => 0);
  }

  get hasRoom(): boolean {
    return this.players.length < 4;
  }

  join(id: string, now: number): void {
    this.players.push(id);
    this.heardAt = now;
    this.version += 1;
  }

  leave(id: string, now: number): void {
    this.players = this.players.filter((one) => one !== id);
    this.heardAt = now;
    this.light = { x: 0, z: 0 };
    this.version += 1;
  }

  private get helm(): string | undefined {
    return this.isDuck ? STAND_IN : this.players[0];
  }

  /** Nobody has the lamp of whoever is alone: it shines straight down. */
  private get lamp(): string | undefined {
    return this.players[this.isDuck ? 0 : 1];
  }

  hear(id: string, request: PlaceRequest, now: number): void {
    if (!this.players.includes(id)) return;
    if (request.type === 'helm' && id === this.helm) this.steered(id, request, now);
    else if (request.type === 'lamp' && id === this.lamp) {
      const most = (this.wide / 2) * this.rules.lamp.turns;
      const far = Math.max(1, Math.hypot(request.x, request.z) / most);
      this.light = { x: request.x / far, z: request.z / far };
    } else if (request.type === 'cast') this.letDown(now);
    else if (request.type === 'hook') this.hooks(now);
  }

  private steered(id: string, { x, z, vx, vz }: Drifting, now: number): void {
    const { half, speed } = this.rules;
    const seconds = Math.max(0.05, Math.min(1, now - this.heardAt));
    const isFar = Math.hypot(x - this.at.x, z - this.at.z) > speed * 1.4 * seconds + 0.8;
    if (isFar || Math.abs(x) > half + 0.1 || Math.abs(z) > half + 0.1) {
      const at = { on: 'helm', x: this.at.x, z: this.at.z, facing: 0 };
      this.news.push({ news: { type: 'put', at }, to: id });
      return;
    }
    this.heardAt = now;
    this.at = { x, z, vx, vz };
  }

  private get pace(): number {
    return Math.hypot(this.at.vx, this.at.vz);
  }

  private letDown(now: number): void {
    if (this.line || this.pace > this.rules.still) return;
    this.line = { at: now };
    this.version += 1;
  }

  private hooks(now: number): void {
    const { line } = this;
    if (!line) return;
    const { bites, fish } = line;
    const isBite =
      bites !== undefined && now >= bites - 0.1 && now <= bites + this.rules.answer + LATE;
    this.line = undefined;
    this.version += 1;
    if (!isBite || fish === undefined) {
      this.news.push({ news: { type: 'nothing' } });
      return;
    }
    this.caught += 1;
    this.charmed[fish] = {
      lost: now - onRound(this.charmed[fish], now),
      gone: now + this.rules.back,
    };
    this.news.push({ news: { type: 'caught' } });
  }

  tick(now: number): readonly { news: PlaceNews; to?: string }[] {
    const seconds = Math.min(0.2, now - this.last);
    this.last = now;
    if (this.helm === STAND_IN) this.duck(now, seconds);
    this.shines(now, seconds);
    this.fishes(now);
    for (const { id, name, x, z } of this.rules.finds) {
      if (this.found.includes(id)) continue;
      if (Math.hypot(x - this.at.x, z - this.at.z) > Math.min(5, this.wide / 2)) continue;
      this.found.push(id);
      this.news.push({ news: { type: 'found', what: name } });
      this.version += 1;
    }
    const { news } = this;
    this.news = [];
    return news;
  }

  /** What the light falls on for long enough stops for it, once, and then has seen enough. */
  private shines(now: number, seconds: number): void {
    const { lamp, charms, stays } = this.rules;
    const spot = { x: this.at.x + this.light.x, z: this.at.z + this.light.z };
    for (let i = 0; i < this.charmed.length; i++) {
      const one = this.charmed[i];
      const at = paneFish(this.rules, i, one, now);
      if (!one || !at) continue;
      if (one.until !== undefined) {
        // It has gone on for a while before it stops again.
        if (now > one.until + 3) {
          this.charmed[i] = { lost: now - onRound(one, now) };
          this.lit[i] = 0;
          this.version += 1;
        }
        continue;
      }
      const isLit = Math.hypot(at.x - spot.x, at.z - spot.z) < lamp.radius;
      this.lit[i] = isLit ? (this.lit[i] ?? 0) + seconds : 0;
      if ((this.lit[i] ?? 0) < charms) continue;
      this.charmed[i] = { lost: one.lost, since: now, until: now + stays };
      this.version += 1;
    }
  }

  private nearest(now: number): { index: number; away: number } | undefined {
    let best: { index: number; away: number } | undefined;
    for (let i = 0; i < this.charmed.length; i++) {
      const at = paneFish(this.rules, i, this.charmed[i], now);
      if (!at) continue;
      const away = Math.hypot(at.x - this.at.x, at.z - this.at.z);
      if (!best || away < best.away) best = { index: i, away };
    }
    return best;
  }

  private fishes(now: number): void {
    const { line } = this;
    if (!line) return;
    const { takes, bites, answer, nothing, still } = this.rules;
    if (this.pace > still * 2) {
      this.line = undefined;
      this.news.push({ news: { type: 'nothing' } });
      this.version += 1;
      return;
    }
    if (line.bites === undefined) {
      const near = this.nearest(now);
      if (near && near.away < takes && now > line.at + 0.6) {
        const waits = bites.from + (bites.until - bites.from) * this.random();
        this.line = { at: line.at, bites: now + waits, fish: near.index };
        const one = this.charmed[near.index];
        // It stays by the line, whatever the lamp does.
        const until = now + waits + answer + 0.5;
        const since = one?.until !== undefined && now < one.until ? one.since : undefined;
        this.charmed[near.index] =
          since !== undefined && one
            ? { lost: one.lost, since, until: Math.max(until, one.until ?? 0) }
            : { lost: now - onRound(one, now), since: now, until };
        this.version += 1;
      } else if (now > line.at + nothing) {
        this.line = undefined;
        this.news.push({ news: { type: 'nothing' } });
        this.version += 1;
      }
      return;
    }
    if (now <= line.bites + answer + LATE) return;
    this.line = undefined;
    this.news.push({ news: { type: 'lost' } });
    this.version += 1;
  }

  /** Goes from one thing to the next, and lies still by each for a while. */
  private duck(now: number, seconds: number): void {
    const { finds, fish } = this.rules;
    const stops = [fish[0], finds[0], fish[2], fish[4], finds[2], fish[3], finds[1], fish[1]];
    const to = stops[this.tour % stops.length] ?? { x: 0, z: 0 };
    const [dx, dz] = [to.x - this.at.x, to.z - this.at.z];
    const far = Math.hypot(dx, dz);
    const near = this.nearest(now);
    if (this.restsUntil === 0 && far < 1.5) this.restsUntil = now + 9;
    const isResting = this.restsUntil > 0;
    if (isResting && now > this.restsUntil && !this.line) {
      this.restsUntil = 0;
      this.tour += 1;
    }
    // Slower by any fish under the window, so that whoever has the lamp can turn it there.
    const share = isResting || this.line ? 0 : near && near.away < this.wide / 2 ? 0.4 : 0.75;
    const push = far > 0.1 ? { x: (dx / far) * share, z: (dz / far) * share } : { x: 0, z: 0 };
    this.duckOwes += seconds * this.rules.steps;
    for (; this.duckOwes >= 1; this.duckOwes -= 1) this.at = paneStep(this.rules, this.at, push);
    this.heardAt = now;
    const held = near && this.charmed[near.index]?.since !== undefined;
    if (!this.line && held && near.away < this.rules.takes) this.letDown(now);
  }

  private duckOwes = 0;

  view(): PlaceView {
    const { wide, helm, lamp, charmed, line, found, caught, players } = this;
    return {
      ...{ test: 'pane', wide, helm, lamp, charmed: [...charmed], found: [...found], caught },
      ...{ alone: players.length < 2, ...(line && { line }) },
    };
  }

  people(): readonly Someone[] {
    const { x, z, vx, vz } = this.at;
    return [
      { id: 'helm', on: `${vx.toFixed(2)} ${vz.toFixed(2)}`, x, z, facing: 0 },
      { id: 'lamp', on: 'lamp', ...this.light, facing: 0 },
    ];
  }
}
