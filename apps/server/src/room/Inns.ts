import type { Inn } from '@fishly/content';
import {
  mistAt,
  mistsOf,
  placeAt,
  ROOM,
  readTownRequest,
  type TownMessage,
  type TownProblem,
} from '@fishly/shared';
import { keepBed } from '../db/whereabouts.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a bed, in metres. */
const REACH_SLACK = 0.5;

/** What is asked of the room besides what everything in it may ask. */
export interface InnsRoom {
  /** Whether a player can stand at a spot as things are: on ground that holds, and in no lair. A bed may lie in a room. */
  holds(seat: Seat, spot: { x: number; z: number }): boolean;
  /** Whether cold, storm or depth would have somebody wake elsewhere who is not dressed for a spot. */
  isTooCold(seat: Seat, spot: { x: number; z: number }): boolean;
  /** Whether the mist lets them by now. */
  isLit(seat: Seat): boolean;
  /** Stands them on their feet, and tells their page. */
  put(seat: Seat, at: { x: number; z: number; facing: number }): void;
}

/**
 * The inns of the large towns, and the camps on the way up the Frostspire: whoever has slept in a bed begins there the next
 * time they come. A short break is another matter, and comes first
 * (`Returning.ts`). Nobody is brought by it to where they could not land
 * themselves: neither into a mist that is still shut to them, nor into the cold
 * without a coat. Their bed waits for them until they can.
 */
export class Inns {
  private readonly room: Around;
  private readonly host: InnsRoom;
  /** The inn or the camp each player here has their bed in. */
  private readonly beds = new Map<string, string>();

  constructor(room: Around, host: InnsRoom) {
    this.room = room;
    this.host = host;
  }

  /** By its own name, which for the inn of a town is the town's. */
  private innOf(name: string | undefined): Inn | undefined {
    const { inns, camps } = this.room.content;
    return [...inns, ...camps].find(({ id }) => id === name);
  }

  /** A player comes in. With `wakes` it is after so long a while that they begin in their bed. */
  arrived(seat: Seat, saved: string | null | undefined, wakes: boolean): void {
    const inn = this.innOf(saved ?? undefined);
    if (inn) this.beds.set(seat.id, inn.id);
    this.greet(seat);
    if (!inn || !wakes || !this.mayWake(seat, inn)) return;
    this.host.put(seat, inn.wakes);
    this.tell(seat, { type: 'woke', town: inn.id });
  }

  gone(seat: Seat): void {
    this.beds.delete(seat.id);
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'bed', town: this.beds.get(seat.id) ?? null });
  }

  private mayWake(seat: Seat, { wakes, town }: Inn): boolean {
    const { sea } = this.room.content;
    // A room lies off the chart: what counts is the town that it belongs to.
    const place = placeAt(sea, wakes.x, wakes.z)?.id ?? town;
    if (!seat.visited.includes(place)) return false;
    if (mistAt(mistsOf(sea), wakes) && !this.host.isLit(seat)) return false;
    return !this.host.isTooCold(seat, wakes) && this.host.holds(seat, wakes);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readTownRequest(raw);
    if (!request) return;
    const problem = this.sleep(seat, request.town);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private sleep(seat: Seat, town: string): TownProblem | undefined {
    const inn = this.innOf(town);
    if (!inn) return 'unknown';
    const isThere =
      this.room.stands(seat, inn.bed, inn.bed.reach + REACH_SLACK) ||
      this.room.standsBy(seat, inn.person);
    if (!isThere) return 'away';
    if (this.room.isTrading(seat)) return 'trading';
    const isNew = this.beds.get(seat.id) !== town;
    if (isNew) {
      this.beds.set(seat.id, town);
      this.room.write(seat, (store, who) => keepBed(store.db, who, town));
    }
    this.tell(seat, { type: 'slept', town, isNew });
    return undefined;
  }

  private tell(seat: Seat, message: TownMessage): void {
    this.room.send(seat, ROOM.town, message);
  }
}
