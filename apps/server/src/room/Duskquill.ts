import type { DuskquillRules } from '@fishly/content';
import { isOnFlight, ROOM, type SwingNow, swingWays, swungBy } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** A flight that is put where it lies has arrived a little before now, however seconds are rounded. */
const ARRIVED = 0.05;

export interface DuskquillHost {
  clock(): number;
  /** The middle of a room, on the sea's map. */
  room(id: string): { x: number; z: number };
}

/**
 * The castle school of Duskquill, as the room has it (`packages/shared/src/duskquill.ts`): the
 * flights that swing. They go by themselves, and never while somebody stands on them. Nothing of
 * it is saved.
 */
export class Duskquill {
  private readonly room: Around;
  private readonly rules: DuskquillRules;
  private readonly host: DuskquillHost;
  private readonly flights: SwingNow[];

  constructor(room: Around, rules: DuskquillRules, host: DuskquillHost) {
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.flights = rules.stairs.flights.map(() => ({ lie: 0, at: Number.NEGATIVE_INFINITY }));
  }

  /** The ways of the map that its stairs hold open. */
  ways(): string[] {
    return swingWays(this.rules.stairs, this.flights, this.host.clock());
  }

  greet(seat: Seat): void {
    this.room.send(seat, ROOM.duskquill, this.now());
  }

  /** Five times a second: a flight that has rested, and that nobody stands on, goes over. */
  tick(): void {
    const { stairs } = this.rules;
    const now = this.host.clock();
    const middle = this.host.room(stairs.room);
    let hasMoved = false;
    stairs.flights.forEach((flight, i) => {
      const { lie, at } = this.flights[i] as SwingNow;
      // The first of all sets out from now on, not at once for whoever comes in.
      if (at === Number.NEGATIVE_INFINITY) {
        this.flights[i] = { lie, at: now - stairs.goes - ARRIVED };
        return;
      }
      if (now - at < stairs.goes + flight.rests) return;
      for (const { placed, aboard, inside } of this.room.seats()) {
        const spot = { x: placed.x - middle.x, z: placed.z - middle.z };
        if (!aboard && !inside && isOnFlight(flight, lie, spot)) return;
      }
      this.flights[i] = { lie: lie === 0 ? 1 : 0, at: now };
      hasMoved = true;
    });
    if (hasMoved) this.tellAll();
  }

  /** For looking at it: both lie this way and have just arrived. */
  force(lie: 0 | 1): void {
    const at = this.host.clock() - this.rules.stairs.goes - ARRIVED;
    this.flights.forEach((_, i) => {
      this.flights[i] = { lie, at };
    });
    this.tellAll();
  }

  /** Whether a flight is on its way now. */
  isSwinging(index: number): boolean {
    const flight = this.flights[index];
    return flight !== undefined && swungBy(this.rules.stairs, flight, this.host.clock()) < 1;
  }

  private now() {
    // JSON knows no infinity: one that has never moved arrived long ago.
    const flights = this.flights.map(({ lie, at }) => ({ lie, at: Math.max(0, at) }));
    return { type: 'stairs' as const, clock: this.host.clock(), flights };
  }

  private tellAll(): void {
    for (const seat of this.room.seats()) this.greet(seat);
  }
}
