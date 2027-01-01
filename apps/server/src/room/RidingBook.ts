import type { WorksPlatform, WorksRules } from '@fishly/content';
import { type Pose, platformAt, platformId, ROOM, type SchoolMessage } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Carrier } from './Carrier.ts';
import { MovingBack } from './Harbour.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from its edge, in metres. */
const SLACK = 0.9;
/** Seconds after it has left that it is still stepped onto: a page's word was on its way. */
const LATE = 0.6;

type End = 'low' | 'high';
type Spot = { x: number; z: number };

export interface RidingBookHost {
  clock(): number;
  /** The middle of a room, on the sea's map. */
  room(id: string): Spot;
  board(seat: Seat, id: string, on: Pose): void;
  putAshore(seat: Seat, spot: Spot, why: string): void;
  carried(seat: Seat): void;
}

/**
 * The great book in the Library of Duskquill Castle, that goes from the ground to the upper gallery
 * and back by the clock, as the platforms of the Works do (`packages/shared/src/longwhile.ts`).
 * Nothing of it is saved.
 */
export class RidingBook {
  readonly backs: readonly Carrier[];
  private readonly room: Around;
  private readonly rules: WorksRules;
  private readonly host: RidingBookHost;
  private readonly book: WorksPlatform;
  /** Who is on it, by their seat, and from which end they came. */
  private readonly riders = new Map<string, End>();

  constructor(room: Around, rules: WorksRules, host: RidingBookHost) {
    const [book] = rules.platforms;
    if (!book) throw new Error('There is no book to ride.');
    this.room = room;
    this.rules = rules;
    this.host = host;
    this.book = book;
    this.backs = [
      new MovingBack('far-isles', this.id, rules.body, () => {
        const middle = host.room(rules.room);
        const { x, z, facing } = platformAt(rules, book, host.clock());
        return { x: middle.x + x, z: middle.z + z, facing };
      }),
    ];
  }

  private get id(): string {
    return platformId(this.book.id);
  }

  private fromOf(seat: Seat): End | undefined {
    const from = this.riders.get(seat.id);
    if (from && seat.aboard?.ownerId === this.id) return from;
    this.riders.delete(seat.id);
    return undefined;
  }

  /** Whether they are on it, where no line goes out. */
  carries(seat: Seat): boolean {
    return this.fromOf(seat) !== undefined;
  }

  /** Where a player who is on it stepped on, if they are. */
  outside(seat: Seat): Spot | undefined {
    const from = this.fromOf(seat);
    return from && this.edge(from);
  }

  private edge(end: End): Spot {
    const { x, z } = this.host.room(this.rules.room);
    const at = end === 'low' ? this.book.from : this.book.to;
    return { x: x + at.x, z: z + at.z };
  }

  left(seat: Seat): void {
    this.riders.delete(seat.id);
  }

  ride(seat: Seat): void {
    const problem = this.step(seat);
    if (problem) this.tell(seat, { type: 'waits', problem });
  }

  private step(seat: Seat): 'away' | 'fishing' | 'gone' | 'full' | undefined {
    if (seat.aboard || seat.inside || this.room.isTrading(seat)) return 'away';
    if (seat.host.busy) return 'fishing';
    const { rules, book } = this;
    const clock = this.host.clock();
    const at = platformAt(rules, book, clock).at ?? platformAt(rules, book, clock - LATE).at;
    const isBy = (end: End) => this.room.stands(seat, this.edge(end), rules.reach + SLACK);
    if (!isBy('low') && !isBy('high')) return 'away';
    if (!at || !isBy(at)) return 'gone';
    const riders = [...this.room.seats()].filter(({ aboard }) => aboard?.ownerId === this.id);
    if (riders.length >= rules.body.places || riders.some((one) => this.room.apart(one, seat)))
      return 'full';
    const corner = riders.length % 4;
    const on = { x: corner % 2 ? 0.5 : -0.5, z: corner < 2 ? 0.4 : -0.4, facing: 0 };
    this.host.board(seat, this.id, on);
    this.riders.set(seat.id, at);
    this.tell(seat, { type: 'aboard', id: this.id });
    return undefined;
  }

  /** Off it again, while it has not left. */
  stepOff(seat: Seat): void {
    const from = this.fromOf(seat);
    if (!from) return;
    const { at } = platformAt(this.rules, this.book, this.host.clock());
    if (at === from) this.putOff(seat, at);
    else this.tell(seat, { type: 'waits', problem: 'gone' });
  }

  private putOff(seat: Seat, at: End): void {
    this.riders.delete(seat.id);
    this.host.putAshore(seat, this.edge(at), 'You climbed off the page.');
    this.tell(seat, { type: 'ashore', at });
  }

  /** Five times a second: whoever rides goes along, and is set down at the other end. */
  tick(): void {
    const { at } = platformAt(this.rules, this.book, this.host.clock());
    for (const id of [...this.riders.keys()]) {
      const seat = this.room.seat(id);
      const from = seat && this.fromOf(seat);
      if (!seat || !from) {
        this.riders.delete(id);
        continue;
      }
      this.host.carried(seat);
      if (at && at !== from) this.putOff(seat, at);
    }
  }

  private tell(seat: Seat, message: SchoolMessage): void {
    this.room.send(seat, ROOM.duskquill, message);
  }
}
