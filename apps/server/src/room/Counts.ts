import { bandOf, type Tallies, visitOf } from '../db/tallies.ts';
import type { WatchSight } from '../watching/Watch.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import { whereIs } from './Notes.ts';

/** How often the minutes played are counted. */
export const COUNT_MS = 60_000;

/**
 * Counts what happens in this room for the owner's numbers (task 4.16). Only
 * a kind of thing and how often ever leaves this class (`db/tallies.ts`):
 * what it knows of a player, such as when they sat down, goes when they do.
 */
export class Counts {
  private readonly room: Around;
  private readonly to: () => Tallies | undefined;
  private readonly here = new Map<Seat, { since: number; level: number }>();

  constructor(room: Around, to: () => Tallies | undefined) {
    this.room = room;
    this.to = to;
  }

  arrived(seat: Seat): void {
    this.here.set(seat, { since: Date.now(), level: seat.host.level });
  }

  left(seat: Seat): void {
    const known = this.here.get(seat);
    if (!known) return;
    this.levels(seat, known);
    this.to()?.add('visit', visitOf((Date.now() - known.since) / 60_000));
    this.here.delete(seat);
  }

  /** Once a minute, for everybody here. */
  minute(): void {
    for (const [seat, known] of this.here) {
      this.to()?.add('minute', bandOf(seat.host.level));
      this.to()?.add('at', whereIs(this.room, seat));
      this.levels(seat, known);
    }
  }

  /** A step of the guided first catch: the one a player is on now, or that they are through with it. */
  guide(step: string): void {
    this.to()?.add('guide', step);
  }

  missed(): void {
    this.to()?.add('missed');
  }

  /** The same sight of a player's fishing for the watch and for the counts, which keep only how a fight ended. */
  beside(watch: WatchSight): WatchSight {
    return {
      cast: (power, pause) => watch.cast(power, pause),
      strike: (after) => {
        this.to()?.add('struck');
        watch.strike(after);
      },
      bite: (rare, taken) => watch.bite(rare, taken),
      fight: (trace, kept) => {
        this.to()?.add(kept.landed ? 'landed' : 'lost', kept.fishId);
        watch.fight(trace, kept);
      },
    };
  }

  /** Every level reached since it was last looked, however it came. */
  private levels(seat: Seat, known: { level: number }): void {
    for (; known.level < seat.host.level; known.level++) {
      this.to()?.add('level', String(known.level + 1));
    }
  }
}
