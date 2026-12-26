import { everywhere, marked } from '../social/everywhere.ts';

/** The most keys counted apart. Past it, those that are new share one count: a flood of made-up keys costs little. */
const MOST_KEYS = 20_000;

/**
 * So many of something in a stretch of time for each key, such as an email
 * address. Kept in this process's memory and nowhere else, and forgotten whole
 * when the stretch is over, so that counting costs the same however many ask.
 */
export class Allowance {
  private readonly most: number;
  private readonly within: number;
  private readonly now: () => number;
  private counts = new Map<string, number>();
  private from = Number.NEGATIVE_INFINITY;
  private tell: ((key: string) => void) | undefined;

  constructor(most: number, withinMs: number, now: () => number = Date.now) {
    this.most = most;
    this.within = withinMs;
    this.now = now;
  }

  /** Counted by all servers of the game together, under a name that nothing else has. The keys stay here. */
  shared(name: string): this {
    this.tell = everywhere(name, (key) => void this.count(key));
    return this;
  }

  /** Counts one more for a key, if it has any left. Says whether it had. */
  take(key = ''): boolean {
    const own = this.tell ? marked(key) : key;
    if (!this.count(own)) return false;
    this.tell?.(own);
    return true;
  }

  private count(key: string): boolean {
    const at = this.now();
    if (at - this.from >= this.within) {
      this.counts = new Map();
      this.from = at;
    }
    const known = this.counts.has(key) || this.counts.size < MOST_KEYS ? key : '';
    const count = this.counts.get(known) ?? 0;
    if (count >= this.most) return false;
    this.counts.set(known, count + 1);
    return true;
  }
}

/**
 * A steady budget: so many at once, and as many again as time goes by. For
 * what a page asks of the room, where somebody quick must never be held up
 * and a script that never stops must be.
 */
export class Budget {
  private left: number;
  private at: number;
  private readonly most: number;
  private readonly aSecond: number;

  constructor(most: number, aSecond: number, now: number) {
    this.most = most;
    this.aSecond = aSecond;
    this.left = most;
    this.at = now;
  }

  /** Takes one at a moment in milliseconds, if there is one. */
  take(now: number): boolean {
    this.left = Math.min(this.most, this.left + ((now - this.at) / 1000) * this.aSecond);
    this.at = now;
    if (this.left < 1) return false;
    this.left -= 1;
    return true;
  }
}
