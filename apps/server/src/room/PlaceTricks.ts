import { PLACE_TRICKS } from '@fishly/content';
import {
  CHARGE_RECORD,
  chargedBy,
  chargeOf,
  discharged,
  isCharged,
  isChargeWater,
  liftSlab,
  type MidwayMessage,
  newQuest,
  type QuestRecord,
  ROOM,
  sandWater,
  wheelAt,
  wildWater,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;

export interface PlaceTricksClocks {
  /** Seconds on a clock that only goes forward. */
  now(): number;
  hour(): number;
}

/**
 * What places can do since task 5.103, in one room: the pool on the Kiln Isle that fills
 * until a fish surely wears its coat, the stream that goes wild after dark, the sand that
 * runs in one bulb at a time, and the slab that two lift quickly and one slowly.
 */
export class PlaceTricks {
  private readonly room: Around;
  private readonly clocks: PlaceTricksClocks;
  /** The points in each player's own pool, which only grow. */
  private readonly points = new Map<string, number>();
  /** How far up the slab is, whose hands are on which wheel, and until when it stays up. */
  private up = 0;
  private readonly hands = new Map<string, number>();
  private until: number | undefined;

  constructor(room: Around, clocks: PlaceTricksClocks) {
    this.room = room;
    this.clocks = clocks;
  }

  // ------------------------------------------------------------ coming and going

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const saved = quests.find(({ quest }) => quest === CHARGE_RECORD);
    this.points.set(seat.id, saved?.count ?? 0);
    this.greet(seat);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'charge', charge: this.charge(seat.id) });
    this.tell(seat, this.slab(seat));
  }

  left(seat: Seat): void {
    this.points.delete(seat.id);
    this.hands.delete(seat.id);
  }

  // ------------------------------------------------------------ waters

  /** What a water of the map is at a spot and at this hour. */
  water<W extends { area: string; habitat: string }>(water: W, spot: { x: number; z: number }) {
    const hour = this.clocks.hour();
    return sandWater(PLACE_TRICKS.sand, wildWater(PLACE_TRICKS.wild, water, hour), spot, hour);
  }

  // ------------------------------------------------------------ the charged pool

  private charge(id: string): number {
    return chargeOf(PLACE_TRICKS.charge, this.points.get(id) ?? 0);
  }

  /** The coat that their next fish out of a water surely wears, if their pool is full. */
  owedCoat(id: string, water: { area: string; habitat: string }): string | undefined {
    const { charge } = PLACE_TRICKS;
    const points = this.points.get(id) ?? 0;
    return isChargeWater(charge, water) && isCharged(charge, points) ? charge.coat : undefined;
  }

  /** A fish was landed. `worn`: it took what their pool had. */
  landed(seat: Seat, water: { area: string; habitat: string }, worn: boolean): void {
    const { charge } = PLACE_TRICKS;
    if (!isChargeWater(charge, water)) return;
    const points = this.points.get(seat.id);
    if (points === undefined) return;
    if (worn) this.keep(seat, discharged(charge, points), 'worn');
    else this.keep(seat, chargedBy(charge, points, charge.fish), 'fish');
  }

  /** Lightning has come down on the Kiln Isle: it fills the pool of everybody who stands by it. */
  struck(): void {
    const { charge } = PLACE_TRICKS;
    for (const seat of this.room.seats()) {
      if (seat.aboard || seat.inside || !this.room.stands(seat, charge, charge.reach)) continue;
      const points = this.points.get(seat.id);
      if (points !== undefined) this.keep(seat, chargedBy(charge, points, charge.strike), 'strike');
    }
  }

  private keep(seat: Seat, points: number, by: 'fish' | 'strike' | 'worn'): void {
    // Full already: it waits, and nothing is written.
    if (this.points.get(seat.id) === points) return;
    this.points.set(seat.id, points);
    const record = { ...newQuest(CHARGE_RECORD), count: points };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true }));
    this.tell(seat, { type: 'charge', charge: this.charge(seat.id), by });
  }

  /** For looking at it: so many points are in the player's pool. */
  force(seat: Seat, charge: number): void {
    const { full } = PLACE_TRICKS.charge;
    const points = this.points.get(seat.id) ?? 0;
    const round = points - chargeOf(PLACE_TRICKS.charge, points);
    // Never fewer than they had, or it would not be written: then it is the next round.
    const goal = round + Math.min(full, Math.max(0, Math.floor(charge)));
    this.keep(seat, goal < points ? goal + full + 1 : goal, 'fish');
  }

  // ------------------------------------------------------------ the slab

  /** Whether the way under it is open now. */
  get isUp(): boolean {
    return this.until !== undefined && this.clocks.now() < this.until;
  }

  wheel(seat: Seat, on: boolean): void {
    const { slab } = PLACE_TRICKS;
    if (!on) {
      if (this.hands.delete(seat.id)) this.tellSlab(seat);
      return;
    }
    const { x, z } = seat.placed;
    const wheel = wheelAt(slab, x, z, SLACK);
    if (wheel === undefined || seat.host.busy || this.room.isHeld(seat)) {
      this.tell(seat, { type: 'refused', problem: 'away' });
      return;
    }
    if (!this.isUp) this.hands.set(seat.id, wheel);
    this.tellSlab(seat);
  }

  /** Once a second: whoever has let go or gone, and how far it has come. */
  tick(): void {
    const { slab } = PLACE_TRICKS;
    if (this.until !== undefined) {
      if (this.isUp) return;
      this.until = undefined;
      this.up = 0;
      this.tellSlab();
      return;
    }
    const letGo: Seat[] = [];
    for (const [id, wheel] of this.hands) {
      const seat = this.room.seat(id);
      const at = seat && !seat.aboard && !seat.inside && !seat.host.busy && !this.room.isHeld(seat);
      if (at && wheelAt(slab, seat.placed.x, seat.placed.z, SLACK) === wheel) continue;
      this.hands.delete(id);
      if (seat) letGo.push(seat);
    }
    if (this.hands.size === 0 && this.up === 0) {
      for (const seat of letGo) this.tellSlab(seat);
      return;
    }
    this.up = liftSlab(slab, this.up, new Set(this.hands.values()), 1);
    if (this.up === 1) {
      this.until = this.clocks.now() + slab.stays;
      this.hands.clear();
    }
    this.tellSlab();
  }

  private slab(seat: Seat): MidwayMessage {
    const wheels = new Set(this.hands.values()).size;
    return {
      type: 'slab',
      up: this.up,
      wheels,
      ...(this.until !== undefined && { stays: Math.max(0, this.until - this.clocks.now()) }),
      ...(this.hands.has(seat.id) && { mine: true as const }),
    };
  }

  private tellSlab(only?: Seat): void {
    for (const seat of only ? [only] : this.room.seats()) this.tell(seat, this.slab(seat));
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}
