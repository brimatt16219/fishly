import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'lamps' }>;

const SLACK = 0.6;

/** The lamp that somebody stands at, by its place in the list. */
export function lampAt(
  { lamps, reach }: Pick<Rules, 'lamps' | 'reach'>,
  x: number,
  z: number,
  slack = 0,
): number | undefined {
  let best: number | undefined;
  let least = reach + slack;
  lamps.forEach(([lampX, lampZ], i) => {
    const away = Math.hypot(lampX - x, lampZ - z);
    if (away <= least) [best, least] = [i, away];
  });
  return best;
}

/**
 * Old Douse: in the dark it is nowhere to be held. A lamp brings it, and it can
 * be held from its coming to that lamp until it has blown it out. If another one
 * burns by then, it cannot decide between the two and stays for longer.
 */
export class Lamps extends Thing<Rules> {
  /** Until when each lamp burns, when it was lit, and until when it cannot be lit again. */
  private readonly until: number[] = this.rules.lamps.map(() => 0);
  private readonly litAt: number[] = this.rules.lamps.map(() => 0);
  private readonly rests: number[] = this.rules.lamps.map(() => 0);
  /** The lamp it lies at, or is on its way to. */
  private goal: number | undefined;
  private leavesAt = 0;

  begin(now: number): void {
    const { run } = this;
    run.place(run.way.stop(this.rules.lamps.length - 1), 0, now);
    run.enter('dark', now);
  }

  private get lit(): number[] {
    const { time } = this.run;
    return this.until.flatMap((until, i) => (until > time ? [i] : []));
  }

  tick(now: number): void {
    const { run, rules, goal } = this;
    switch (run.mood) {
      case 'dark':
        this.seek(now);
        break;
      case 'basks':
      case 'dithers': {
        if (goal === undefined) break;
        // It has eyes for this one alone, which burns until it is blown out.
        this.until[goal] = Math.max(this.until[goal] ?? 0, now + 1);
        if (now < this.leavesAt) break;
        if (run.mood === 'basks' && this.lit.some((one) => one !== goal)) {
          this.leavesAt = now + rules.dithers;
          run.enter('dithers', now);
          break;
        }
        this.until[goal] = 0;
        this.rests[goal] = now + rules.rests;
        this.goal = undefined;
        run.pull?.end(now);
        run.enter('dark', now);
        break;
      }
    }
  }

  /** To the lamp that has been lit for longest, and it stops where it is if there is none. */
  private seek(now: number): void {
    const { run } = this;
    const { lit } = this;
    if (this.goal === undefined || !lit.includes(this.goal)) {
      this.goal = lit.sort((a, b) => (this.litAt[a] ?? 0) - (this.litAt[b] ?? 0))[0];
    }
    if (this.goal === undefined) {
      run.setSpeed(0, now);
      return;
    }
    const there = run.way.stop(this.goal);
    const left = there - run.along(now);
    if (Math.abs(left) > run.hunt.way.speed * 0.1) {
      run.setSpeed(Math.sign(left) * run.hunt.way.speed, now);
      return;
    }
    run.place(there, 0, now);
    this.leavesAt = now + this.rules.basks;
    run.enter('basks', now);
    run.pull?.begin(now);
  }

  /** It never goes with a line on it. */
  override get mayLeave(): boolean {
    return this.run.mood === 'dark';
  }

  override work({ x, z }: HuntPlayer, now: number): boolean | undefined {
    const lamp = lampAt(this.rules, x, z, SLACK);
    if (lamp === undefined || this.lit.includes(lamp)) return undefined;
    if (now < (this.rests[lamp] ?? 0)) return false;
    this.until[lamp] = now + this.rules.burns;
    this.litAt[lamp] = now;
    return true;
  }

  /** The lamps that burn. */
  override get sight(): ThingSight {
    const { lit } = this;
    return { count: lit.length, taken: lit, next: 0 };
  }
}
