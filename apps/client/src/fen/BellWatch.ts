import { type BellRules, GOOD_NIGHTS, LAST_STROKES, TOLLS } from '@fishly/content';
import { type BellState, bellAt } from '@fishly/shared';

/** The page holds the streets this much longer than the bell says, in seconds. The room holds them a little longer still. */
const HELD_ON = 0.6;
/** Joining this long after the stroke or sooner, a player still hears it. */
const JUST_NOW = 1.5;
/** Seconds after the stroke that supper is called in the loft. */
const SUPPER = 10;

export type BellEvent =
  | { type: 'stroke' | 'supper' | 'toll' | 'last' | 'over' }
  | { type: 'dark'; house: string; mark: string; left: number };

/** What the page knows of the spirit bell: when it was last rung, and from that all the rest. */
export class BellWatch {
  private rungAt = Number.NEGATIVE_INFINITY;
  private seen = Number.POSITIVE_INFINITY;
  private readonly moments: readonly { at: number; event: BellEvent }[];

  constructor(private readonly rules: BellRules) {
    const { rings } = rules;
    this.moments = [
      { at: 0, event: { type: 'stroke' } },
      { at: SUPPER, event: { type: 'supper' } },
      ...GOOD_NIGHTS.map(({ house, second, mark }, i): { at: number; event: BellEvent } => ({
        at: second,
        event: { type: 'dark', house, mark, left: GOOD_NIGHTS.length - 1 - i },
      })),
      ...TOLLS.map((left) => ({ at: rings - left, event: { type: 'toll' } as const })),
      ...LAST_STROKES.map((left) => ({ at: rings - left, event: { type: 'last' } as const })),
      { at: rings, event: { type: 'over' } },
    ];
  }

  /** The room says it was rung `ago` seconds before this. */
  rung(ago: number, seconds: number): void {
    this.rungAt = seconds - ago;
    this.seen = ago < JUST_NOW ? -1 : ago;
  }

  /** The room has gone, and its bell with it. */
  forget(): void {
    this.rungAt = Number.NEGATIVE_INFINITY;
    this.seen = Number.POSITIVE_INFINITY;
  }

  /** Seconds since the stroke, or nothing if it has not rung lately. */
  since(seconds: number): number | undefined {
    return this.rungAt === Number.NEGATIVE_INFINITY ? undefined : seconds - this.rungAt;
  }

  at(seconds: number): BellState {
    const since = this.since(seconds);
    return since === undefined ? { state: 'still' } : bellAt(this.rules, since);
  }

  /** Whether the streets hold. */
  holds(seconds: number): boolean {
    const since = this.since(seconds);
    return since !== undefined && since < this.rules.rings + HELD_ON;
  }

  /** What has come to pass since this was last asked. */
  passed(seconds: number): BellEvent[] {
    const since = this.since(seconds);
    if (since === undefined) return [];
    const from = this.seen;
    this.seen = since;
    return this.moments.filter(({ at }) => at > from && at <= since).map(({ event }) => event);
  }
}
