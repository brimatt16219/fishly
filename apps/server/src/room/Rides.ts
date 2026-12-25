import {
  type QuestEvent,
  type QuestProblem,
  RIDE_BOAT,
  RIDE_REACH,
  type RideNow,
  ridesNow,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Afloat } from './Fleet.ts';
import type { Seat } from './IslandRoom.ts';

/** What is asked of the room besides what everything in it may ask. */
export interface RidesRoom {
  /** Something happened that a quest may have waited for. */
  quest(seat: Seat, event: QuestEvent): void;
  /** For how many seconds the spirit bell has rung, while it rings. */
  bell(): number | undefined;
  /** Who sits in a player's boat, for everybody to see: a townsperson's id, or nobody. */
  show(ownerId: string, rider: string): void;
}

/**
 * People taken along by boat (`rideTypes.ts`). Who is aboard is kept with the step of the
 * quest, so it outlasts a break; the boat they sit in is remembered here. Whatever becomes
 * of that boat, called to another landing, changed, put away or sunk, its passenger is back
 * where they waited: so nobody is ever carried by a boat that was only sent for.
 */
export class Rides {
  private readonly room: Around;
  private readonly host: RidesRoom;
  /** The very boat each player's passenger got into. */
  private readonly boats = new Map<string, Afloat>();

  constructor(room: Around, host: RidesRoom) {
    this.room = room;
    this.host = host;
  }

  private of(seat: Seat): RideNow[] {
    return ridesNow(this.room.content.quests, seat.quests.taken);
  }

  /** Somebody gets in, for the quest in hand. */
  ask(seat: Seat, quest: string): QuestProblem | undefined {
    const rides = this.of(seat);
    const ride = rides.find((one) => one.quest.id === quest);
    if (!ride || ride.aboard) return 'unknown';
    if (seat.aboard || seat.inside) return 'away';
    const { from, person } = ride.task;
    const { x, z } = seat.placed;
    if (Math.hypot(x - from.x, z - from.z) > RIDE_REACH) return 'away';
    const { fleet } = this.room;
    const own = fleet.of(seat.id);
    if (!own || Math.hypot(own.at.x - from.x, own.at.z - from.z) > RIDE_BOAT) return 'boat';
    if (rides.some((one) => one.aboard)) return 'taken';
    this.boats.set(seat.id, own);
    this.host.quest(seat, { type: 'rode', person, on: true });
    this.host.show(seat.id, person);
    return undefined;
  }

  /** Back from a break: they still sit there if the boat lies where it was. */
  arrived(seat: Seat): void {
    const own = this.room.fleet.of(seat.id);
    if (own && this.of(seat).some(({ aboard }) => aboard)) this.boats.set(seat.id, own);
    this.tick(seat);
  }

  left(seat: Seat): void {
    this.boats.delete(seat.id);
  }

  /** Once a second: whether they still sit in the boat, and whether it has come to where they get out. */
  tick(seat: Seat): void {
    const [ride, ...more] = this.of(seat).filter(({ aboard }) => aboard);
    const boat = this.boats.get(seat.id);
    const own = this.room.fleet.of(seat.id);
    for (const { task } of more) this.putBack(seat, task.person);
    if (!ride) {
      // The quest was given up.
      if (this.boats.delete(seat.id)) this.host.show(seat.id, '');
      return;
    }
    const { person } = ride.task;
    if (!own || own !== boat) {
      this.boats.delete(seat.id);
      this.host.show(seat.id, '');
      this.putBack(seat, person);
      return;
    }
    this.host.show(seat.id, person);
    if (this.room.isTrading(seat) || this.room.fleet.underWay(seat.id, performance.now())) return;
    const { x, z } = own.at;
    const bell = this.host.bell();
    const event = { type: 'setDown', person, x, z, ...(bell !== undefined && { bell }) } as const;
    if (!seat.quests.expects(event)) return;
    this.boats.delete(seat.id);
    this.host.show(seat.id, '');
    this.host.quest(seat, event);
  }

  private putBack(seat: Seat, person: string): void {
    this.host.quest(seat, { type: 'rode', person, on: false });
  }
}
