import { DawdlerClock } from '../dawdler/Clock';

/** It never runs farther ahead of the last word than this, in seconds: the room says one every four. */
const MOST_AHEAD = 6;

/**
 * How many seconds the Lantern Drift is along its way, on this page. The room says so every few
 * seconds, and -1 by day; between, it goes on by the page's own clock, eased as the Dawdler is.
 * It never goes past the end of its night, where it waits for whoever has a fish on.
 */
export class DriftClock {
  private readonly clock: DawdlerClock;
  private told = -1;
  private toldAt = 0;
  private paused = false;

  /** `night`: how many seconds one night of it has. */
  constructor(private readonly night: number) {
    // It does not go round, so there is no shorter way that the other clock could take.
    this.clock = new DawdlerClock(1e9);
  }

  hear(along: number, now: number, paused: boolean): void {
    this.paused = paused;
    if (along === this.told) return;
    this.told = along;
    this.toldAt = now;
    if (along >= 0) this.clock.hear(along, now);
  }

  /** Nothing by day, and before the first word. */
  at(now: number): number | undefined {
    if (this.told < 0) return undefined;
    if (this.paused) return this.told;
    const end = (Math.floor(this.told / this.night) + 0.9999) * this.night;
    const most = this.told + Math.min(MOST_AHEAD, Math.max(0, now - this.toldAt) + 1);
    return Math.max(0, Math.min(this.clock.at(now) ?? this.told, most, end));
  }
}
