import type { HuntThing } from '@fishly/content';
import type { HuntPlayer } from '../run.ts';
import { Thing, type ThingSight } from './thing.ts';

type Rules = Extract<HuntThing, { kind: 'climbs' }>;

/**
 * The Stairgoer: tired in one pool, it hauls itself up into the next, and is
 * landed in the topmost. Where it sits for too long it slides down again, by one
 * at the most. Whoever cheers it on keeps it there for longer.
 */
export class Climbs extends Thing<Rules> {
  private here = 0;
  private highest = 0;
  /** When it has sat for long enough, and what cheers have added to that here. */
  private slidesAt = 0;
  private cheered = 0;
  private arrivesAt = 0;
  private readonly cheers = new Map<string, number>();

  begin(now: number): void {
    this.run.place(this.run.way.stop(0), 0, now);
    this.sit(now);
  }

  private sit(now: number): void {
    const { run } = this;
    run.enter('sits', now);
    this.slidesAt = now + this.rules.sits;
    this.cheered = 0;
    run.pull?.begin(now);
  }

  private get last(): number {
    return this.run.hunt.way.corners.length - 1;
  }

  /** One up or one down. What was pulled in this pool is done with. */
  private go(by: 1 | -1, now: number): void {
    const { run } = this;
    const [from, to] = [run.way.stop(this.here), run.way.stop(this.here + by)];
    this.here += by;
    this.highest = Math.max(this.highest, this.here);
    this.arrivesAt = now + Math.abs(to - from) / run.hunt.way.speed;
    run.place(from, run.hunt.way.speed * by, now);
    run.strength = by > 0 ? 1 : this.rules.keeps;
    run.enter(by > 0 ? 'climbs' : 'slides', now);
  }

  tick(now: number): void {
    const { run } = this;
    if (run.mood !== 'sits') {
      if (now < this.arrivesAt) return;
      run.place(run.way.stop(this.here), 0, now);
      this.sit(now);
      return;
    }
    if (now < this.slidesAt) return;
    if (this.here === 0 || this.here < this.highest) {
      // Not again: here it stays, however long it takes.
      this.slidesAt = now + this.rules.sits;
      return;
    }
    run.pull?.end(now);
    this.go(-1, now);
  }

  override tired(now: number): void {
    const { run } = this;
    if (run.mood !== 'sits') return;
    if (this.here === this.last) {
      run.finish(true, now);
      return;
    }
    run.pull?.stop();
    this.go(1, now);
  }

  override get mayLeave(): boolean {
    return this.run.mood === 'sits';
  }

  override work({ id, x, z }: HuntPlayer, now: number): boolean | undefined {
    const { run, rules } = this;
    const { near, again, seconds, most } = rules.cheers;
    if (run.mood !== 'sits' || run.pull?.has(id) || run.away(x, z, now) > near) return undefined;
    if (now < (this.cheers.get(id) ?? 0)) return undefined;
    this.cheers.set(id, now + again);
    // It hears all of them, and has only so much patience.
    const more = Math.min(seconds, most - this.cheered);
    this.cheered += more;
    this.slidesAt += more;
    return true;
  }

  /** The pools it has behind it. */
  override get sight(): ThingSight {
    return { count: this.here, taken: [], next: 0 };
  }
}
