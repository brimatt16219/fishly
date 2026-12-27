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

/**
 * The insides of the sea, as the room keeps them: who may go through which
 * door. A room of one is a floor on the sea's own map, so where a player
 * stands says where they are, and nothing about it is kept or saved.
 */
export class Insides {
  private readonly room: Around;
  private readonly doors: readonly Threshold[];
  /** Puts a player down on the other side. */
  private readonly put: (seat: Seat, to: Threshold['to'], door: Threshold) => void;
  /** The hour, and whether the giant dreams of what somebody whispered. */
  private readonly now: (seat: Seat) => Pick<Done, 'time' | 'dreams' | 'rods'>;
  /** Whether a door cannot be gone through just now, by anybody. */
  private readonly bars: (door: string) => boolean;

  constructor(
    room: Around,
    put: (seat: Seat, to: Threshold['to'], door: Threshold) => void,
    now: (seat: Seat) => Pick<Done, 'time' | 'dreams' | 'rods'>,
    bars: (door: string) => boolean = () => false,
  ) {
    this.room = room;
    this.now = now;
    this.put = put;
    this.bars = bars;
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
      this.put(seat, threshold.to, threshold);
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
    if (this.bars(threshold.door.id)) return 'shut';
    const { taken: records, places } = seat.quests;
    return isOpen(threshold, { records, places, ...this.now(seat) }) ? undefined : 'shut';
  }

  /** The room that a spot is in, by its id. */
  at(x: number, z: number): string | undefined {
    return insideAt(INSIDE_ROOMS, x, z)?.room.id;
  }

  /** The room somebody is in, by its id. */
  roomOf({ placed, aboard, inside }: Seat): string | undefined {
    return aboard || inside ? undefined : this.at(placed.x, placed.z);
  }

  /** Whether somebody is in a room that the spirit bell empties of its water. */
  drains(seat: Seat): boolean {
    const id = this.roomOf(seat);
    const pools = INSIDE_ROOMS.find(({ room }) => room.id === id)?.room.shape.pools ?? {};
    return Object.values(pools).some(({ drains }) => drains);
  }

  /** Puts somebody who is in a room out of doors, before the way in to it. */
  putOut(seat: Seat, id: string): void {
    if (this.roomOf(seat) !== id) return;
    const way = this.doors.find(({ room, to }) => room === id && to.room === undefined);
    if (way) this.put(seat, way.to, way);
  }

  /** Out of doors from the room they are in, going only by doors that are open to them now. */
  openWayOut(seat: Seat): { x: number; z: number } | undefined {
    const room = this.roomOf(seat);
    if (room === undefined) return undefined;
    const { taken: records, places } = seat.quests;
    const standing = { records, places, ...this.now(seat) };
    const open = this.doors.filter((one) => !this.bars(one.door.id) && isOpen(one, standing));
    return outOf(open, room);
  }

  /** Where they are out of doors: before the way in to where they are. Nothing for somebody who is out. */
  outside(seat: Seat): { x: number; z: number } | undefined {
    // From a boat as well: there are halls that one sails into (`Candle.ts`).
    const room = seat.inside ? undefined : this.at(seat.placed.x, seat.placed.z);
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
