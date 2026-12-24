import type { HuntThing } from '@fishly/content';
import { type Random, stream } from '../../random.ts';
import type { HuntPlayer, HuntRun } from '../run.ts';
import type { OnWay } from '../way.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'windows' }>;

/** Seconds a window that a knock has lit burns at least. */
const KNOCKED = 9;

/** Where a window is, by its place in the list, with the house at a spot of its way. */
export function windowAt(rules: Pick<Rules, 'windows'>, at: OnWay, i: number) {
  const [across, ahead] = rules.windows[i] ?? [0, 0];
  const [sin, cos] = [Math.sin(at.heading), Math.cos(at.heading)];
  return { x: at.x + sin * ahead + cos * across, z: at.z + cos * ahead - sin * across };
}

/**
 * The House That Left: it walks up and down its lane, and its windows light and
 * go dark. A bobber at a lit one is taken by whoever is behind it, and there is
 * a doorkeeper for everybody. A knock has another light up on that side.
 */
export class Windows extends Thing<Rules> {
  private readonly random: Random;
  /** When each goes dark, by its place in the list. */
  private readonly until: number[];
  private readonly knocked = new Map<string, number>();

  constructor(run: HuntRun, rules: Rules) {
    super(run, rules);
    this.random = stream(run.seed, 'windows');
    this.until = rules.windows.map(() => 0);
  }

  begin(now: number): void {
    this.run.enter('walks', now);
    this.keepLit(now);
  }

  tick(now: number): void {
    this.keepLit(now);
  }

  private side(i: number): number {
    return Math.sign(this.rules.windows[i]?.[0] ?? 0);
  }

  private isLit(i: number, now: number): boolean {
    return (this.until[i] ?? 0) > now;
  }

  private dark(side: number, now: number): number[] {
    return this.until.flatMap((_, i) => (this.side(i) === side && !this.isLit(i, now) ? [i] : []));
  }

  /** Neither side is ever without a light, so that nobody stands at the wrong bank. */
  private keepLit(now: number): void {
    const { lit, burns } = this.rules;
    for (const side of [1, -1]) {
      const all = this.until.filter((_, i) => this.side(i) === side).length;
      const dark = this.dark(side, now);
      if (all - dark.length >= lit) continue;
      // Not the one that has just gone out, if there is another.
      const gone = Math.max(...dark.map((i) => this.until[i] ?? 0));
      const others = dark.filter((i) => gone === 0 || this.until[i] !== gone);
      const from = others.length > 0 ? others : dark;
      const next = from[Math.floor(this.random() * from.length)];
      if (next === undefined) continue;
      this.until[next] = now + burns.least + this.random() * (burns.most - burns.least);
    }
  }

  /** The nearest lit window within reach of a bobber. */
  override hold(x: number, z: number, now: number): number | undefined {
    const { run, rules } = this;
    if (run.isOver) return undefined;
    const at = run.at(now);
    let best: number | undefined;
    let least = run.hunt.reach;
    for (let i = 0; i < rules.windows.length; i++) {
      if (!this.isLit(i, now)) continue;
      const spot = windowAt(rules, at, i);
      const away = Math.hypot(spot.x - x, spot.z - z);
      if (away <= least) [best, least] = [i, away];
    }
    return best;
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    if (run.away(x, z, now) > rules.near + 1) return undefined;
    if (now < (this.knocked.get(id) ?? 0)) return undefined;
    const at = run.at(now);
    const across = (x - at.x) * Math.cos(at.heading) - (z - at.z) * Math.sin(at.heading);
    const [next] = this.dark(across >= 0 ? 1 : -1, now);
    // All of them are up already.
    if (next === undefined) return false;
    this.knocked.set(id, now + rules.again);
    this.until[next] = now + KNOCKED;
    return true;
  }

  /** The windows that are lit now. */
  override get sight(): ThingSight {
    const now = this.run.time;
    return {
      count: 0,
      taken: this.until.flatMap((_, i) => (this.isLit(i, now) ? [i] : [])),
      next: 0,
    };
  }
}
