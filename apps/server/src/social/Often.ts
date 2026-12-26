import { everywhere } from './everywhere.ts';

/**
 * How often somebody did something lately, for limits that must hold though a
 * player moves from one sea to another. Kept in this process's memory: after a
 * restart it begins at nothing, so a limit that matters is counted in the
 * database as well.
 */
export class Often {
  private readonly times = new Map<string, number[]>();
  private readonly most: number;
  private readonly within: number;
  private readonly now: () => number;
  private tell: (who: string) => void = () => {};

  constructor(most: number, withinMs: number, now: () => number = Date.now) {
    this.most = most;
    this.within = withinMs;
    this.now = now;
  }

  /** Counted by all servers of the game together, under a name that nothing else has. */
  shared(name: string): this {
    this.tell = everywhere(name, (who) => this.count(who));
    return this;
  }

  /** Whether they may do it once more. */
  allows(who: string): boolean {
    return this.lately(who).length < this.most;
  }

  /** Counts it, if they may. Says whether they might. */
  did(who: string): boolean {
    if (!this.allows(who)) return false;
    this.count(who);
    this.tell(who);
    return true;
  }

  private count(who: string): void {
    const times = this.lately(who);
    // Now and then, those who have been quiet are forgotten.
    if (this.times.size > 5000) for (const one of [...this.times.keys()]) this.lately(one);
    this.times.set(who, [...times, this.now()]);
  }

  private lately(who: string): number[] {
    const times = (this.times.get(who) ?? []).filter((at) => this.now() - at < this.within);
    if (times.length === 0) this.times.delete(who);
    else this.times.set(who, times);
    return times;
  }
}
