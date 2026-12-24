import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'ropes' }>;

const SLACK = 0.6;
/** Seconds a rope must have lost of its hold before hauling it again is any use. */
const LOOSE = 4;

/** The rope that somebody stands at, by its place in the list. */
export const ropeAt = (
  { ropes, reach }: Pick<Rules, 'ropes' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): number | undefined => {
  let best: number | undefined;
  let least = reach + slack;
  ropes.forEach(([rx, rz], i) => {
    const away = Math.hypot(rx - x, rz - z);
    if (away <= least) [best, least] = [i, away];
  });
  return best;
};

/** How many ropes players have to hold among them. */
export const ropesNeeded = ({ ropes, eachMore }: Rules, players: number): number =>
  Math.min(ropes.length, 1 + Math.floor((players - 1) / eachMore));

/**
 * The Bailiff: it can be held all the time, but now and then it leans on the
 * town. If too few ropes are held at that moment, everything tips and it slips
 * every line on it. Nothing worse comes of it: it gets some strength back.
 */
export class Ropes extends Thing<Rules> {
  private leansAt = 0;
  /** Until when each rope holds. */
  private readonly until: number[] = this.rules.ropes.map(() => 0);

  begin(now: number): void {
    this.leansAt = now + this.rules.every;
    this.run.enter('pulls', now);
    this.run.pull?.begin(now);
  }

  private get held(): number[] {
    const { time } = this.run;
    return this.until.flatMap((until, i) => (until > time ? [i] : []));
  }

  tick(now: number): void {
    const { run, rules } = this;
    switch (run.mood) {
      case 'pulls':
        if (now >= this.leansAt - rules.warns) run.enter('leans', now);
        break;
      case 'leans': {
        if (now < this.leansAt) break;
        this.leansAt = now + rules.every;
        if (this.held.length >= ropesNeeded(rules, this.company)) {
          run.enter('pulls', now);
          break;
        }
        run.pull?.end(now);
        run.strength = Math.min(1, run.strength + rules.gains);
        run.enter('slips', now);
        break;
      }
      case 'slips':
        if (now - run.moodAt < rules.slips) break;
        run.enter('pulls', now);
        run.pull?.begin(now);
        break;
    }
  }

  /** Who is about, with a line or without: all of them can haul. */
  private get company(): number {
    return Math.max(1, this.run.everybody().filter(({ near }) => near).length);
  }

  override work({ x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    const rope = ropeAt(rules, x, z, SLACK);
    if (rope === undefined || run.mood === 'slips') return undefined;
    if ((this.until[rope] ?? 0) - now > rules.holds - LOOSE) return undefined;
    this.until[rope] = now + rules.holds;
    return true;
  }

  /** How many are needed, and which are held. */
  override get sight(): ThingSight {
    return { count: ropesNeeded(this.rules, this.company), taken: this.held, next: 0 };
  }
}
