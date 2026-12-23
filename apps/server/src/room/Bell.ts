import type { BellRules } from '@fishly/content';
import { type BellMessage, type BellState, bellAt } from '@fishly/shared';

/**
 * The room holds the streets of the past this much longer than the bell says,
 * in seconds, so that nobody falls for a late message. The page holds them a
 * little less long, and both call the same map (`openWays`).
 */
export const HELD_ON = 1.2;

/** The spirit bell, one for the whole room. All of it follows from when it was last rung. */
export class Bell {
  private readonly rules: BellRules;
  private rungAt = Number.NEGATIVE_INFINITY;
  private by = '';

  constructor(rules: BellRules) {
    this.rules = rules;
  }

  at(now: number): BellState {
    return this.rungAt === Number.NEGATIVE_INFINITY
      ? { state: 'still' }
      : bellAt(this.rules, now - this.rungAt);
  }

  /** Whether the past is up: fish of the past bite, and bites come sooner. */
  rings(now: number): boolean {
    return this.at(now).state === 'rings';
  }

  /** Seconds since the stroke while it rings, and nothing at any other time. */
  since(now: number): number | undefined {
    return this.rings(now) ? now - this.rungAt : undefined;
  }

  /** Whether the streets still hold. */
  holds(now: number): boolean {
    return now - this.rungAt < this.rules.rings + HELD_ON;
  }

  /** Rings it, unless it rings already or rests. */
  ring(now: number, by: string): boolean {
    if (this.at(now).state !== 'still') return false;
    this.rungAt = now;
    this.by = by;
    return true;
  }

  /** What a page has to know of it, or nothing if it is still. */
  message(now: number): BellMessage | undefined {
    if (this.at(now).state === 'still') return undefined;
    return { type: 'rung', ago: Math.round((now - this.rungAt) * 100) / 100, by: this.by };
  }

  /** Development: lets it be rung again at once. */
  ready(): void {
    this.rungAt = Number.NEGATIVE_INFINITY;
  }
}
