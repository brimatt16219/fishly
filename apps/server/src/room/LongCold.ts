import { INSIDE_ROOMS } from '@fishly/content';
import { type Chill, chilled, insideAt } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { RodWorks } from './RodWorks.ts';

/**
 * How long each player who has the rod out of the ice has been in the cold with
 * it (`chill` in `GearGives`). Whole steps of it are kept with the rod, as what
 * other rods remember is; what is between two steps is gone with the visit.
 */
export class LongCold {
  /** Seconds of cold, by the players' ids in the room. */
  private readonly cold = new Map<string, number>();
  private readonly room: Around;
  private readonly rods: RodWorks;
  /** Whether a player stands in ground that asks for gear against the cold. */
  private readonly isCold: (seat: Seat) => boolean;

  constructor(room: Around, rods: RodWorks, isCold: (seat: Seat) => boolean) {
    this.room = room;
    this.rods = rods;
    this.isCold = isCold;
  }

  leave(seat: Seat): void {
    this.cold.delete(seat.id);
  }

  /** The larder is a room, but nobody would call it the warm. */
  private where(seat: Seat): Chill {
    if (this.isCold(seat)) return 'cold';
    if (seat.inside) return 'indoors';
    const { x, z } = seat.placed;
    const room = seat.aboard ? undefined : insideAt(INSIDE_ROOMS, x, z)?.room;
    if (!room || room.openAir) return 'mild';
    return room.id === this.room.content.caves.larder.room ? 'cold' : 'indoors';
  }

  /** So many seconds have passed. */
  tick(passed: number): void {
    for (const rod of this.room.content.rods) {
      const chill = rod.gives?.chill;
      if (!chill) continue;
      for (const seat of this.room.seats()) {
        if (!seat.bag.owns(rod.id)) continue;
        const kept = this.rods.of(seat.id, rod.id);
        const before = this.cold.get(seat.id) ?? kept.turns * chill.seconds;
        const now = chilled(chill, before, passed, this.where(seat));
        this.cold.set(seat.id, now);
        const turns = Math.floor(now / chill.seconds);
        // Out of doors it holds a step until the whole of it has gone.
        const steps = now < before ? Math.min(kept.turns, Math.ceil(now / chill.seconds)) : turns;
        if (steps === kept.turns) continue;
        this.rods.keep(seat.id, rod.id, { ...kept, turns: steps });
        if (seat.host.rodInHand.id === rod.id) seat.host.showKept();
      }
    }
  }
}
