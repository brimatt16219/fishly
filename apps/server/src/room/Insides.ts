import { INSIDE_ROOMS } from '@fishly/content';
import {
  type Done,
  type DoorMessage,
  type DoorProblem,
  insideAt,
  isOpen,
  outOf,
  ROOM,
  ROOM_SLACK,
  readDoorRequest,
  type Threshold,
  thresholdsOf,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a door, in metres. */
const REACH_SLACK = 0.6;

const doneBy = (seat: Seat): Done => ({ records: seat.quests.taken, places: seat.quests.places });

/**
 * The insides of the sea, as the room keeps them: who may go through which
 * door. A room of one is a floor on the sea's own map, so where a player
 * stands says where they are, and nothing about it is kept or saved.
 */
export class Insides {
  private readonly room: Around;
  private readonly doors: readonly Threshold[];
  /** Puts a player down on the other side. */
  private readonly put: (seat: Seat, to: Threshold['to']) => void;

  constructor(room: Around, put: (seat: Seat, to: Threshold['to']) => void) {
    this.room = room;
    this.put = put;
    this.doors = thresholdsOf(room.content.insides, INSIDE_ROOMS);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readDoorRequest(raw);
    if (!request) return;
    const threshold = this.doors.find(
      ({ door, side }) => door.id === request.door && side === request.side,
    );
    if (!threshold) return;
    const problem = this.whyNot(seat, threshold);
    if (!problem) {
      this.put(seat, threshold.to);
      return;
    }
    const message: DoorMessage = { type: 'refused', door: request.door, problem };
    this.room.send(seat, ROOM.door, message);
  }

  private whyNot(seat: Seat, threshold: Threshold): DoorProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    // With a fish on, or knocked out by a boss, nobody goes anywhere.
    if (seat.host.busy || this.room.isHeld(seat)) return 'away';
    if (!this.room.stands(seat, threshold, threshold.reach + REACH_SLACK)) return 'away';
    return isOpen(threshold, doneBy(seat)) ? undefined : 'shut';
  }

  /** The room somebody is in, by its id. */
  roomOf({ placed, aboard, inside }: Seat): string | undefined {
    return aboard || inside ? undefined : insideAt(INSIDE_ROOMS, placed.x, placed.z)?.room.id;
  }

  /** Whether somebody is in a room that the spirit bell empties of its water. */
  drains(seat: Seat): boolean {
    const id = this.roomOf(seat);
    const pools = INSIDE_ROOMS.find(({ room }) => room.id === id)?.room.shape.pools ?? {};
    return Object.values(pools).some(({ drains }) => drains);
  }

  /** Where they are out of doors: before the way in to where they are. Nothing for somebody who is out. */
  outside(seat: Seat): { x: number; z: number } | undefined {
    const room = this.roomOf(seat);
    return room === undefined ? undefined : outOf(this.doors, room);
  }

  /** Firm ground in the room somebody is in, for whoever has lost theirs. */
  floor(seat: Seat): { x: number; z: number } | undefined {
    const room = this.roomOf(seat);
    const walk = this.room.walk;
    return this.doors
      .filter(({ to }) => room !== undefined && to.room === room)
      .map(({ to }) => to)
      .find(({ x, z }) => walk.fits(x, z, ROOM_SLACK));
  }
}
