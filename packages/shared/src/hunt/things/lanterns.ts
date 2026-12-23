import type { HuntThing } from '@fishly/content';
import type { HuntRun } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'lanterns' }>;

/** Seconds a light may be short of the bobber when it lands: they swim into it. */
const SWIMS_IN = 1.2;

/**
 * The Long Lantern: a chain of lights that goes by the shore. Whoever throws
 * in among them has one on the hook at once, which is off the chain for all to
 * see, and back on it if it gets away. Nobody can take another's: there are
 * always more lights than players.
 */
export class Lanterns extends Thing<Rules> {
  private readonly count: number;
  private readonly taken = new Set<number>();

  constructor(run: HuntRun, rules: Rules, players: number) {
    super(run, rules);
    this.count = Math.min(rules.most, rules.least + rules.each * (players - 1));
  }

  begin(now: number): void {
    this.run.enter('swims', now);
  }

  tick(): void {}

  /** The nearest light still on the chain that is within reach of a bobber, or will be at once. */
  override hold(x: number, z: number, now: number): number | undefined {
    const { run, rules } = this;
    if (run.isOver) return undefined;
    let best: number | undefined;
    let least = run.hunt.reach;
    for (const after of [0, SWIMS_IN]) {
      for (let i = 0; i < this.count; i++) {
        if (this.taken.has(i)) continue;
        const at = run.way.at(run.along(now + after) - i * rules.gap);
        const away = Math.hypot(at.x - x, at.z - z);
        if (away < least) [best, least] = [i, away];
      }
      if (best !== undefined) return best;
    }
    return undefined;
  }

  override take(one: number): void {
    this.taken.add(one);
  }

  override giveBack(one: number): void {
    this.taken.delete(one);
  }

  override get sight(): ThingSight {
    return { count: this.count, taken: [...this.taken], next: 0 };
  }
}
