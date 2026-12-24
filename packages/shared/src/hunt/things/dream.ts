import type { HuntThing } from '@fishly/content';
import { Thing } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'dream' }>;

/** Seconds until it can first be held: long enough to see who it is. */
const FIRST = 3;

/**
 * A great fish as a sleeper remembers it (`packages/shared/src/night.ts`): it
 * can be held and cannot, by turns, in the time its own rule has taught.
 */
export class Dream extends Thing<Rules> {
  private wait = FIRST;

  begin(now: number): void {
    this.run.enter(this.rules.shut, now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    const since = now - run.moodAt;
    if (run.mood === rules.shut) {
      if (since < this.wait) return;
      this.wait = rules.hides;
      run.enter(rules.open, now);
      run.pull?.begin(now);
    } else if (run.mood === rules.open && since >= rules.holds && rules.hides > 0) {
      run.pull?.end(now);
      run.enter(rules.shut, now);
    }
  }
}
