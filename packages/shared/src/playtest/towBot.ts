import type { Boat } from '@fishly/content';
import type { Random } from '../random.ts';
import { DRIFT, EMPTY_WATER, oneTurn, type Pose, type Sailing, type Steer, sail } from '../sail.ts';
import { hookAt, mayHold, towed } from './tow.ts';
import type { TowPage } from './towPage.ts';

/** It looks out so often, in seconds, and in steps of so much. */
const LOOKS_EVERY = 0.25;
const LOOKS_STEP = 0.1;

/**
 * A boat that steers itself, with one hand at its line. It knows only what a
 * page knows, takes a moment over everything, and is sometimes late: it stands
 * in for a player in the test and in the unit tests.
 */
export class TowBot {
  readonly page: TowPage;
  readonly boat: Boat;
  sailing: Sailing;
  held = false;
  /** Never touches its wheel, for the tests. */
  isStiff = false;
  backs = 0;
  steer: Steer = DRIFT;
  /** Seconds it lets the thing pull before it notices, chosen anew at each mood. */
  private lateBy = 0.3;
  private moodKnown = '';
  private moodAt = 0;
  private looksAt = 0;
  private leaning = 0;

  private readonly random: Random;
  /** 0 is perfect, 1 a careless hand. */
  private readonly careless: number;

  constructor(page: TowPage, boat: Boat, at: Pose, random: Random, careless = 0.4) {
    this.page = page;
    this.boat = boat;
    this.random = random;
    this.careless = careless;
    this.sailing = { ...at, vx: 0, vz: 0, spin: 0 };
  }

  /** Whether it wants to throw a line now. */
  get wantsLine(): boolean {
    return !this.page.line?.on && !this.page.line?.wet;
  }

  step(now: number, seconds: number, others: readonly { boat: Boat; at: Pose }[]): void {
    const { page, boat } = this;
    this.steer = page.line?.on
      ? page.way === 'swing'
        ? this.leans(now)
        : this.pulls(now)
      : this.follows(now);
    this.held = page.line?.on === true && this.holds(now);
    page.work(this.sailing, this.held, now, seconds);
    const next =
      page.sails(boat, this.sailing, this.steer, now, seconds, EMPTY_WATER) ??
      sail(boat, this.sailing, this.steer, seconds, EMPTY_WATER);
    this.sailing = page.apart(boat, next, others, seconds, EMPTY_WATER);
  }

  private holds(now: number): boolean {
    const mood = this.page.now(now)?.way.kind;
    if (!mood) return false;
    if (mood !== this.moodKnown) {
      this.moodKnown = mood;
      this.moodAt = now;
      this.lateBy = 0.15 + this.random() * this.careless * 2;
    }
    const isLate = now - this.moodAt < this.lateBy;
    if (this.page.way === 'haul') {
      // It takes line in while there is room for more, and lets it run before it suffers.
      return this.page.taut < (isLate ? 1.1 : 0.85) && mood !== 'runs';
    }
    return isLate ? this.held : mayHold(mood) && this.page.strain.value < 0.8;
  }

  /** Towed: it looks where each way of leaning would take it by the time the next marks land. */
  private leans(now: number): Steer {
    const { page } = this;
    const mood = page.now(now)?.way.kind;
    this.backs = mood === 'rests' ? 1 : 0;
    if (now >= this.looksAt) {
      this.looksAt = now + LOOKS_EVERY;
      this.leaning = this.isStiff ? 0 : this.wayOut(now);
    }
    return { ahead: -this.backs, turn: this.leaning };
  }

  private wayOut(now: number): number {
    const { page } = this;
    const t = page.clock.at(now);
    const { warning } = page.rules.swing.marks;
    const seen = page.marks.filter(({ lands }) => {
      const left = lands - t;
      return left > 0 && left < warning - 0.3 - this.careless * 0.6;
    });
    if (seen.length === 0) return 0;
    let best = 0;
    let most = Number.NEGATIVE_INFINITY;
    for (const turn of [0, this.leaning || 1, -(this.leaning || 1)]) {
      let clear = Number.POSITIVE_INFINITY;
      let at = this.sailing;
      let then = t;
      for (const { x, z, radius, lands } of [...seen].sort((a, b) => a.lands - b.lands)) {
        for (; then < lands; then += LOOKS_STEP) {
          const hook = hookAt(page.rules, page.line?.slot ?? 0, (m) => page.course.at(m), then);
          if (hook) at = towed(page.rules, this.boat, at, { ahead: 0, turn }, hook, LOOKS_STEP);
        }
        clear = Math.min(clear, Math.hypot(at.x - x, at.z - z) - radius);
      }
      if (clear > most + 0.5) {
        most = clear;
        best = turn;
      }
      if (clear > 1.5) break;
    }
    return best;
  }

  /** Against it: bow away from it, with as much sail as the line will bear. */
  private pulls(now: number): Steer {
    const { page, sailing } = this;
    const beast = page.beast(now);
    if (!beast) return DRIFT;
    const { taut } = page;
    const away = Math.atan2(sailing.x - beast.x, sailing.z - beast.z);
    const off = oneTurn(away - sailing.facing);
    return {
      ahead: Math.max(-0.5, Math.min(1, (0.95 - taut) * 2.5)),
      turn: Math.max(-1, Math.min(1, -off * 2)),
      astern: false,
    };
  }

  /** No line on: it makes for the thing, and lies still in reach of it. */
  private follows(now: number): Steer {
    const { page, sailing } = this;
    this.backs = 0;
    const beast = page.beast(now);
    if (!beast) return DRIFT;
    const far = Math.hypot(beast.x - sailing.x, beast.z - sailing.z);
    if (far < page.rules.reach * 0.75) return DRIFT;
    const off = oneTurn(Math.atan2(beast.x - sailing.x, beast.z - sailing.z) - sailing.facing);
    return { ahead: 1, turn: Math.max(-1, Math.min(1, -off * 2)) };
  }
}
