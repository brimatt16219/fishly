import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'gulps' }>;

/** It has hardly put its mouth down when it swallows for the first time. */
const FIRST = 7;

/**
 * The Long Drink: it lies along the river with its mouth in it. What it drinks
 * goes down its neck as a lump, from the mouth to the trees, and that is all of
 * it that a line can be round: so its way is its own neck, and it stands at the
 * start of that until it swallows. Whoever pours for it while it drinks makes
 * the lump larger, and it goes down slower.
 */
export class Gulps extends Thing<Rules> {
  private wait = FIRST;
  private readonly poured = new Set<string>();

  begin(now: number): void {
    this.rest(now);
  }

  private rest(now: number): void {
    const { run } = this;
    run.going = { along: 0, speed: 0, since: now };
    this.poured.clear();
    run.enter('drinks', now);
  }

  tick(now: number): void {
    const { run, rules } = this;
    if (run.mood === 'drinks') {
      if (now - run.moodAt < this.wait) return;
      this.wait = rules.drinks;
      const speed = Math.max(rules.slowest, rules.falls * rules.pours ** this.poured.size);
      run.going = { along: 0, speed, since: now };
      run.enter('gulps', now);
      run.pull?.begin(now);
      return;
    }
    if (run.along(now) < run.way.length) return;
    run.pull?.end(now);
    this.rest(now);
  }

  override work({ id, x, z }: HuntPlayer): boolean | undefined {
    const { run, rules } = this;
    const mouth = run.way.at(0);
    if (Math.hypot(mouth.x - x, mouth.z - z) > rules.near + 1) return undefined;
    if (run.mood !== 'drinks' || this.poured.has(id)) return undefined;
    this.poured.add(id);
    return true;
  }

  /** It never goes with its mouth full. */
  override get mayLeave(): boolean {
    return this.run.mood === 'drinks';
  }

  /** How often was poured for this mouthful. */
  override get sight(): ThingSight {
    return { count: Math.min(255, this.poured.size), taken: [], next: 0 };
  }
}
