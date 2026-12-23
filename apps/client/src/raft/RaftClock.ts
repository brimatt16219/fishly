import type { Stay } from '@fishly/shared';

/** Seconds the screen is dark before the rafts are at their next berth, for whoever sees them go. */
export const CASTS_OFF_SECONDS = 0.4;

/**
 * Which stay Raftmarket is on, for this page. The room says so, with the
 * seconds left of it, every few seconds; between, they run down here. When the
 * stay changes the page has a moment to darken the screen before the rafts,
 * and whoever is on them, are somewhere else.
 */
export class RaftClock {
  private told: { number: number; left: number; at: number } | undefined;
  /** The stay that is drawn, and the one to come with the page second it is drawn from. */
  private shown: number | undefined;
  private next: { number: number; from: number } | undefined;

  /** The room's latest word, on any frame. `now` is in page seconds. */
  hear(number: number, left: number, now: number): void {
    if (this.told?.number === number && this.told.left === left) return;
    this.told = { number, left, at: now };
  }

  forget(): void {
    this.told = undefined;
    this.shown = undefined;
    this.next = undefined;
  }

  /** Seconds until it casts off, or nothing before the first word. */
  left(now: number): number | undefined {
    return this.told && Math.max(0, this.told.left - (now - this.told.at));
  }

  /**
   * The stay to draw it at. `watched`: the player would see it go, so it waits
   * for the dark. `castsOff` says that it has just begun to.
   */
  at(now: number, watched: boolean): { stay: Pick<Stay, 'number'>; castsOff: boolean } | undefined {
    if (!this.told) return undefined;
    const { number } = this.told;
    if (this.shown === undefined || (number !== this.shown && !watched && !this.next)) {
      this.shown = number;
      this.next = undefined;
    }
    let castsOff = false;
    if (number !== this.shown && this.next?.number !== number) {
      castsOff = this.next === undefined;
      this.next = { number, from: this.next?.from ?? now + CASTS_OFF_SECONDS };
    }
    if (this.next && now >= this.next.from) {
      this.shown = this.next.number;
      this.next = undefined;
    }
    return { stay: { number: this.shown }, castsOff };
  }
}
