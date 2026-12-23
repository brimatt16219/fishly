import type { Flight } from '@fishly/content';
import { curveThrough, flightAt, type Spot3, spotOf } from './flight';

/** How the first landing on a place is shown: a flight over it, one still picture of it, or its name alone. */
export type FirstView = 'glide' | 'still' | 'name';

/** The feet are on the ground for so long before the camera leaves. */
const SETTLES = 0.4;
/** What is under way when a place is found may take this many seconds. After that it is let be. */
const WAITS = 25;
/** The room may tell of a landing before the page has the player ashore, by so many seconds at most. */
const ARRIVES = 4;
/** A press skips it from this long after it began, so that one meant for walking on does not. */
const DEAF = 0.35;
/** Skipped, the camera is back in this many seconds. */
const HURRIES = 0.25;
/** Seconds one still picture stays. */
const STILL = 2.4;

/** Where the camera's stops lie now: a place in the sea stands still, the Dawdler walks. */
export interface FlightGround {
  toWorld(spot: Spot3): Spot3;
  toPlace(spot: Spot3): Spot3;
}

export interface LandingFrame {
  seconds: number;
  /**
   * Whether the player stands on the place with nothing going on: no line out,
   * no fight, no trade, no panel, nothing that could cost them anything.
   */
  isFree: boolean;
  /** Whether they are still at the place at all. */
  isThere: boolean;
  view: FirstView;
}

interface Found {
  flight: Flight;
  ground: FlightGround;
  at: number | undefined;
  /** Whether the page has had the player there yet. */
  isReached: boolean;
}

/**
 * The first landing on a place: the camera leaves the player, glides over what
 * the place is remembered by, and comes back. The room says when a place is
 * new to a player, and says it once.
 *
 * It waits until they are free, and ends at once if they stop being so: it
 * must never stand between a player and something that can cost them.
 */
export class FirstLanding {
  private found: Found | undefined;
  private freeSince: number | undefined;
  private flying:
    | { found: Found; begun: number; view: FirstView; path?: (share: number) => Spot3 }
    | undefined;
  private skippedAt: number | undefined;
  private leftFrom: number | undefined;

  constructor(
    private readonly events: {
      /** It begins: the name is shown. */
      begins(flight: Flight): void;
      /** It is over, or was skipped or broken off. */
      ends(flight: Flight): void;
    },
  ) {}

  /** The player has set foot on a place for the first time. */
  landed(flight: Flight, ground: FlightGround): void {
    if (this.flying) return;
    this.found = { flight, ground, at: undefined, isReached: false };
    this.freeSince = undefined;
  }

  /** Whether the camera is away from the player, who is not walked or fished with meanwhile. */
  get going(): boolean {
    return this.flying !== undefined;
  }

  /** Whether it waits for the player to be free. */
  get waits(): boolean {
    return this.found !== undefined;
  }

  update({ seconds, isFree, isThere, view }: LandingFrame): void {
    const { found, flying } = this;
    if (flying) {
      if (!isFree) this.end();
      else if (this.skippedAt !== undefined && seconds - this.skippedAt >= HURRIES) this.end();
      else if (seconds - flying.begun >= this.lasts(flying)) this.end();
      return;
    }
    if (!found) return;
    found.at ??= seconds;
    found.isReached ||= isThere;
    const isGone = !isThere && (found.isReached || seconds - found.at > ARRIVES);
    if (isGone || seconds - found.at > WAITS) {
      this.found = undefined;
      return;
    }
    if (!isFree || !isThere) {
      this.freeSince = undefined;
      return;
    }
    this.freeSince ??= seconds;
    if (seconds - this.freeSince < SETTLES) return;
    this.found = undefined;
    this.events.begins(found.flight);
    if (view === 'name') this.events.ends(found.flight);
    else this.flying = { found, begun: seconds, view };
  }

  /** Any key or press. Says whether there was something to skip. */
  skip(seconds: number): boolean {
    const { flying } = this;
    if (!flying) return false;
    if (seconds - flying.begun < DEAF || this.skippedAt !== undefined) return true;
    if (flying.view === 'still') {
      this.end();
      return true;
    }
    this.leftFrom = flightAt(flying.found.flight, seconds - flying.begun).back;
    this.skippedAt = seconds;
    return true;
  }

  /** Moves what the camera looks at, given where it looks for the player. */
  lead(focus: Spot3, seconds: number): void {
    const { flying } = this;
    if (!flying) return;
    const { flight, ground } = flying.found;
    const last = flight.stops[flight.stops.length - 1];
    if (!last) return;
    if (flying.view === 'still') {
      Object.assign(focus, ground.toWorld(spotOf(last)));
      return;
    }
    // From where the player stood as it began, on the place's own ground.
    flying.path ??= curveThrough([ground.toPlace({ ...focus }), ...flight.stops.map(spotOf)]);
    const { skippedAt } = this;
    const now = flightAt(flight, (skippedAt ?? seconds) - flying.begun);
    const away = ground.toWorld(flying.path(now.out));
    let home = now.back;
    if (skippedAt !== undefined) {
      const from = this.leftFrom ?? 0;
      home = from + (1 - from) * Math.min(1, (seconds - skippedAt) / HURRIES);
    }
    focus.x = away.x + (focus.x - away.x) * home;
    focus.y = away.y + (focus.y - away.y) * home;
    focus.z = away.z + (focus.z - away.z) * home;
  }

  /** The connection is gone, or the player with it. */
  clear(): void {
    this.found = undefined;
    if (this.flying) this.end();
  }

  private lasts({ found, view }: { found: Found; view: FirstView }): number {
    return view === 'still' ? STILL : found.flight.seconds;
  }

  private end(): void {
    const { flying } = this;
    this.flying = undefined;
    this.skippedAt = undefined;
    this.leftFrom = undefined;
    if (flying) this.events.ends(flying.found.flight);
  }
}
