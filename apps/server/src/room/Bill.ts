import type { BillRules } from '@fishly/content';
import {
  BILL_RECORD,
  type BillMessage,
  type BillProblem,
  type BillRecord,
  type BillRun,
  beginServing,
  newQuest,
  pour,
  type QuestRecord,
  ROOM,
  readBillRecord,
  readBillRequest,
  stream,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from what they reach for, in metres. */
const REACH_SLACK = 0.5;
/** They wait this much longer here than on the page, for a word that is on its way. */
const LATE = 0.8;
const MINUTE = 60_000;

/** What the room does when something comes of a round. */
export interface BillEvents {
  seed: () => number;
  /** A whole round: its record, and a wage if one is due, in one write. */
  whole(seat: Seat, wage: { coins: number; xp: number } | undefined, record: QuestRecord): void;
  roomOf: (seat: Seat) => string | undefined;
}

/**
 * The rounds of the Unpaid Bill, as the room keeps them. Each is one player's own; the
 * quiet after it is everybody's, and brings the fish up under the window.
 */
export class Bill {
  private readonly room: Around;
  private readonly now: () => number;
  private readonly events: BillEvents;
  private readonly runs = new Map<string, BillRun>();
  private readonly records = new Map<string, BillRecord>();
  private quietUntil = 0;

  constructor(room: Around, now: () => number, events: BillEvents) {
    this.room = room;
    this.now = now;
    this.events = events;
  }

  private get rules(): BillRules {
    return this.room.content.bill;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.records.set(seat.id, readBillRecord(quests.find(({ quest }) => quest === BILL_RECORD)));
    this.greet(seat);
  }

  /** Tells a page how its player stands, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'rounds', rounds: this.rounds(seat) });
    const left = this.quietUntil - this.now();
    if (left > 0) this.tell(seat, { type: 'quiet', left });
    const run = this.runs.get(seat.id);
    if (run) this.call(seat, run);
  }

  left(seat: Seat): void {
    this.runs.delete(seat.id);
    this.records.delete(seat.id);
  }

  /** How many whole rounds a player has served. */
  rounds(seat: Seat): number {
    return this.records.get(seat.id)?.rounds ?? 0;
  }

  /** How long a wait is under the window while the dead are quiet. */
  wait(area: string): number | undefined {
    const { quiet } = this.rules;
    return area === quiet.area && this.now() < this.quietUntil ? quiet.wait : undefined;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readBillRequest(raw);
    if (!request) return;
    if (request.type === 'leave') {
      this.end(seat, 'put');
      return;
    }
    const problem = request.type === 'tray' ? this.begin(seat) : this.serve(seat, request.guest);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  /** Whether a player is about in the tavern with their hands free. */
  private isAbout(seat: Seat): boolean {
    const line = this.room.player(seat.id)?.line ?? 'stowed';
    const isFree = line === 'stowed' && !seat.host.busy && !this.room.isHeld(seat);
    return isFree && this.events.roomOf(seat) === this.rules.room;
  }

  private begin(seat: Seat): BillProblem | undefined {
    const { bar } = this.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isAbout(seat)) return 'busy';
    if (!this.room.stands(seat, bar, bar.reach + REACH_SLACK)) return 'away';
    this.serving(seat, 0, 0);
    return undefined;
  }

  private serving(seat: Seat, serving: number, slips: number): void {
    const random = stream(this.events.seed(), 'bill calls');
    const run = beginServing(this.rules, serving, slips, this.now(), random);
    this.runs.set(seat.id, run);
    this.call(seat, run);
  }

  private serve(seat: Seat, id: string): BillProblem | undefined {
    const guest = this.rules.guests.find((one) => one.id === id);
    if (!guest) return 'unknown';
    const run = this.runs.get(seat.id);
    if (!run) return 'none';
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.isAbout(seat)) return 'busy';
    if (!this.room.stands(seat, guest, this.rules.reach + REACH_SLACK)) return 'away';
    const came = pour(this.rules, { ...run, until: run.until + LATE }, id, this.now());
    switch (came.as) {
      case 'served':
        this.runs.set(seat.id, { ...came.run, until: run.until });
        this.tell(seat, { type: 'served', guest: id, served: came.run.served });
        break;
      case 'slip':
        this.runs.set(seat.id, came.run);
        this.call(seat, came.run, true);
        break;
      case 'over':
        this.end(seat, came.why);
        break;
      case 'next':
        this.tell(seat, { type: 'served', guest: id, served: run.order.length });
        this.serving(seat, run.serving + 1, run.slips);
        break;
      case 'whole':
        this.tell(seat, { type: 'served', guest: id, served: run.order.length });
        this.finish(seat);
        break;
    }
    return undefined;
  }

  /** Everybody has theirs. There is a wage in it if the last is long enough ago. */
  private finish(seat: Seat): void {
    const { pay, every, quiet } = this.rules;
    const before = this.records.get(seat.id) ?? { rounds: 0, paidAt: 0 };
    const wall = Date.now();
    const rest = before.paidAt + every * MINUTE - wall;
    const wage = rest <= 0 ? pay : undefined;
    const record: BillRecord = {
      rounds: before.rounds + 1,
      paidAt: wage ? wall : before.paidAt,
    };
    this.records.set(seat.id, record);
    this.runs.delete(seat.id);
    this.tell(seat, {
      type: 'whole',
      rounds: record.rounds,
      coins: wage?.coins ?? 0,
      xp: wage?.xp ?? 0,
      ...(!wage && { rest: Math.ceil(rest / MINUTE) }),
    });
    this.events.whole(seat, wage, {
      ...newQuest(BILL_RECORD),
      count: record.rounds,
      found: [String(record.paidAt)],
    });
    this.quietUntil = this.now() + quiet.seconds;
    for (const one of this.room.seats()) this.tell(one, { type: 'quiet', left: quiet.seconds });
  }

  /** A few times a second: those who have waited long enough, and players who went elsewhere. */
  tick(): void {
    for (const [id, run] of this.runs) {
      const seat = this.room.seat(id);
      if (!seat) this.runs.delete(id);
      else if (this.now() > run.until + LATE) this.end(seat, 'late');
      else if (!this.isAbout(seat)) this.end(seat, 'put');
    }
  }

  private end(seat: Seat, why: 'slips' | 'late' | 'put'): void {
    if (this.runs.delete(seat.id)) this.tell(seat, { type: 'over', why });
  }

  private call(seat: Seat, run: BillRun, slip = false): void {
    this.tell(seat, {
      type: 'calls',
      serving: run.serving,
      order: run.order,
      served: run.served,
      left: Math.max(0, run.until - this.now()),
      ...(slip && { slip }),
    });
  }

  private tell(seat: Seat, message: BillMessage): void {
    this.room.send(seat, ROOM.bill, message);
  }
}
