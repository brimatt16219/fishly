/** More than this many seconds out, it is put right at once. */
const JUMP = 3;
/** The share of what it is out by that each word from the room takes off. */
const EASE = 0.25;

/**
 * How far the Dawdler is into its round, on this page. The room says so every
 * few seconds; between, it goes on by the page's own clock. A late word would
 * hold it back and an early one push it on, so it is only ever eased to them,
 * and whoever stands on it feels nothing.
 */
export class DawdlerClock {
  /** Seconds into the round, less the page's own. Nothing before the first word. */
  private ahead: number | undefined;
  private told = Number.NaN;

  constructor(private readonly round: number) {}

  /** The room's latest word, on any frame: only a new one counts. */
  hear(seconds: number, now: number): void {
    if (seconds === this.told) return;
    this.told = seconds;
    const ahead = seconds - now;
    if (this.ahead === undefined) {
      this.ahead = ahead;
      return;
    }
    const off = this.wrap(ahead - this.ahead);
    this.ahead += Math.abs(off) > JUMP ? off : off * EASE;
  }

  /** Forgets it all, as when the connection is gone. It goes on by the page's clock until told again. */
  forget(): void {
    this.told = Number.NaN;
  }

  at(now: number): number | undefined {
    if (this.ahead === undefined) return undefined;
    return (((now + this.ahead) % this.round) + this.round) % this.round;
  }

  /** The shorter way round. */
  private wrap(off: number): number {
    const { round } = this;
    return ((((off + round / 2) % round) + round) % round) - round / 2;
  }
}
