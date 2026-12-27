import { type AreaId, EBB, type EbbRules } from '@fishly/content';
import {
  ebbCarries,
  ebbWater,
  ebbWays,
  isEbbDry,
  type MidwayMessage,
  ROOM,
  tubAt,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** Whose tubs: by the saved player, so that nobody finds them full by coming back in. */
const keyOf = (seat: Seat): string => seat.playerId ?? seat.id;

/**
 * Ebb Street in one room. How high the sea stands there follows from the hour
 * (`packages/shared/src/ebb.ts`); kept here is only which tubs have given a player
 * their fish on this tide.
 */
export class Ebb {
  private readonly room: Around;
  private readonly hour: () => number;
  private readonly rules: EbbRules;
  private readonly taken = new Map<string, number[]>();
  /** The tub that each player last cast into, by the id of their seat. */
  private readonly cast = new Map<string, number>();
  private isDry = false;

  constructor(room: Around, hour: () => number, rules: EbbRules = EBB) {
    this.room = room;
    this.hour = hour;
    this.rules = rules;
  }

  /** The sea comes over the tubs, and leaves something new in each. */
  tick(): void {
    const isDry = isEbbDry(this.rules, this.hour());
    const comes = this.isDry && !isDry;
    this.isDry = isDry;
    if (!comes || this.taken.size === 0) return;
    const had = new Set(this.taken.keys());
    this.taken.clear();
    for (const seat of this.room.seats()) if (had.has(keyOf(seat))) this.greet(seat);
  }

  greet(seat: Seat): void {
    const message: MidwayMessage = { type: 'tubs', taken: this.takenBy(seat) };
    this.room.send(seat, ROOM.midway, message);
  }

  left(seat: Seat): void {
    this.cast.delete(seat.id);
  }

  private takenBy(seat: Seat | undefined): number[] {
    return (seat && this.taken.get(keyOf(seat))) ?? [];
  }

  /** The stairs that one may go down. */
  ways(): string[] {
    return ebbWays(this.rules, this.hour());
  }

  /** What is there at a spot for whoever casts, or for everybody alike. */
  water<W extends { area: AreaId; habitat: string }>(
    seat: Seat | undefined,
    water: W,
    spot: { x: number; z: number },
  ): W | undefined {
    const now = ebbWater(this.rules, water, spot, this.hour(), this.takenBy(seat));
    if (seat && now?.area === this.rules.area && now.habitat === this.rules.tub) {
      this.cast.set(seat.id, tubAt(this.rules, spot.x, spot.z) ?? -1);
    }
    return now;
  }

  /** A fish came out of a water: if it was a tub, that tub has given this player its fish. */
  landed(seat: Seat, water: { area: AreaId; habitat: string }): void {
    if (water.area !== this.rules.area || water.habitat !== this.rules.tub) return;
    const tub = this.cast.get(seat.id) ?? -1;
    const taken = this.takenBy(seat);
    // With the sea over it again it has something new already.
    if (tub < 0 || taken.includes(tub) || !isEbbDry(this.rules, this.hour())) return;
    this.taken.set(keyOf(seat), [...taken, tub]);
    this.greet(seat);
  }

  /** Where somebody has to be set down whom the sea has reached. */
  carries(spot: { x: number; z: number }): { x: number; z: number } | undefined {
    return ebbCarries(this.rules, spot, this.hour());
  }
}
