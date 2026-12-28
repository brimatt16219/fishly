import { type AreaId, type BookId, INSIDE_ROOMS, type Note } from '@fishly/content';
import {
  bookByRoom,
  bookByWater,
  bookOf,
  calendarDay,
  chargedBy,
  chargeOf,
  daysLate,
  discharged,
  gapFrom,
  isCharged,
  LENT_RECORD,
  type Lent,
  lendingWait,
  lendingWater,
  type MidwayMessage,
  type MidwayProblem,
  newQuest,
  type PoolTune,
  type QuestRecord,
  ROOM,
  readLent,
  STRIKES_RECORD,
  shelfAt,
  stepOnStone,
  writeLent,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** How much sooner than its bang a number may come in, in seconds: the message of the flash is a little late on some lines and not on others. */
const SOON = 0.4;

export interface LendingHost {
  /** Seconds on a clock that only goes forward, and milliseconds since 1970. */
  now(): number;
  wall(): number;
  hour(): number;
  /** From 0 up to 1. */
  roll(): number;
  /** The room that somebody on foot is in. */
  roomOf(seat: Seat): string | undefined;
  did(seat: Seat, act: 'answer' | 'count'): void;
}

interface Strike {
  id: number;
  gap: number;
  at: number;
}

/**
 * The Lending Rocks in one room (`packages/shared/src/lending.ts`): who has which book out, and
 * what its water does for them. A book and the pool of strikes are saved with the player. A tune,
 * and what it is answered with, are gone with the visit. Of all that players do in a book nothing
 * reaches anybody else in it: only the lightning is one and the same for all of them.
 */
export class Lending {
  private readonly room: Around;
  private readonly host: LendingHost;
  private readonly lent = new Map<string, Lent>();
  /** The points in each player's own pool of strikes, which only grow. */
  private readonly points = new Map<string, number>();
  private readonly tunes = new Map<string, PoolTune & { at: number }>();
  /** Until when the pool answers a player. */
  private readonly answered = new Map<string, number>();
  /** The last two strikes, the newest first, and the last that each player gave a number for. */
  private strikes: Strike[] = [];
  private readonly said = new Map<string, number>();

  constructor(room: Around, host: LendingHost) {
    this.room = room;
    this.host = host;
  }

  private get rules() {
    return this.room.content.lending;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.lent.set(seat.id, readLent(quests.find(({ quest }) => quest === LENT_RECORD)));
    const strikes = quests.find(({ quest }) => quest === STRIKES_RECORD);
    this.points.set(seat.id, strikes?.count ?? 0);
    // The room greets before it reads what was saved, so the page hears it from here.
    this.greet(seat);
  }

  left({ id }: Seat): void {
    for (const one of [this.lent, this.points, this.tunes, this.answered, this.said]) {
      one.delete(id);
    }
  }

  greet(seat: Seat): void {
    this.tell(seat, { type: 'lending', ...this.lentTo(seat) });
    this.tell(seat, { type: 'strikes', charge: this.charge(seat.id) });
  }

  private lentTo(seat: Seat): Lent {
    return this.lent.get(seat.id) ?? { read: [] };
  }

  /** The book that is out in somebody's name, which opens its door at the lectern. */
  out(seat: Seat): BookId | undefined {
    return this.lentTo(seat).out;
  }

  // ------------------------------------------------------------ the desk

  borrow(seat: Seat, book: BookId): MidwayProblem | undefined {
    const spot = this.within(seat, this.rules.room);
    if (!spot || shelfAt(this.rules, spot, SLACK) !== book) return 'away';
    const lent = this.lentTo(seat);
    if (lent.out) return 'out';
    this.keep(seat, { ...lent, out: book, since: calendarDay(this.host.wall()) });
    return undefined;
  }

  bringBack(seat: Seat): MidwayProblem | undefined {
    const { box, room } = this.rules;
    const spot = this.within(seat, room);
    if (!spot || Math.hypot(box.x - spot.x, box.z - spot.z) > box.reach + SLACK) return 'away';
    const { out, since, read } = this.lentTo(seat);
    if (!out) return 'none-out';
    this.keep(seat, { read: read.includes(out) ? read : [...read, out] });
    const late = daysLate(since, calendarDay(this.host.wall()));
    this.tell(seat, { type: 'brought-back', book: out, late });
    return undefined;
  }

  private keep(seat: Seat, lent: Lent): void {
    this.lent.set(seat.id, lent);
    const record = { ...newQuest(LENT_RECORD), count: lent.read.length, found: writeLent(lent) };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'lending', ...lent });
  }

  // ------------------------------------------------------------ what a water is

  /** What a book does to its water at a spot of the sea's map. */
  water<W extends { area: AreaId; habitat: string }>(water: W, spot: { x: number; z: number }) {
    const middle = this.middleOf(water);
    if (!middle) return water;
    const at = { x: spot.x - middle.x, z: spot.z - middle.z };
    return lendingWater(this.rules, water, at, this.host.hour());
  }

  wait(
    seat: Seat | undefined,
    water: { area: AreaId; habitat: string },
    spot: { x: number; z: number },
  ): number | undefined {
    const middle = this.middleOf(water);
    if (!middle) return undefined;
    const at = { x: spot.x - middle.x, z: spot.z - middle.z };
    const isAnswered = (this.answered.get(seat?.id ?? '') ?? 0) > this.host.now();
    return lendingWait(this.rules, water, at, { hour: this.host.hour(), isAnswered });
  }

  private middleOf(water: { area: AreaId; habitat: string }) {
    const book = bookByWater(this.rules, water);
    return book && INSIDE_ROOMS.find(({ room }) => room.id === book.room)?.sea;
  }

  // ------------------------------------------------------------ Forty Tunes for One Hand

  stepOn(seat: Seat, note: Note): MidwayProblem | undefined {
    const { tunes } = this.rules;
    const stone = tunes.stones.find((one) => one.note === note);
    const spot = this.within(seat, bookOf(this.rules, 'tunes')?.room);
    if (!stone || !spot || !isBy(spot, stone, tunes.reach)) return 'away';
    const rolls = Array.from({ length: tunes.more }, () => this.host.roll());
    const { heard, now } = stepOnStone(this.tunes.get(seat.id), note, rolls);
    if (now) this.tunes.set(seat.id, { ...now, at: this.host.now() });
    else this.tunes.delete(seat.id);
    const isPlayed = heard === 'asks' || heard === 'wrong';
    this.tell(seat, { type: 'pool-tune', notes: isPlayed ? [...(now?.asks ?? [])] : [], heard });
    if (heard !== 'answers') return undefined;
    this.answered.set(seat.id, this.host.now() + tunes.lasts);
    this.tell(seat, { type: 'pool-answers', lasts: tunes.lasts });
    this.host.did(seat, 'answer');
    return undefined;
  }

  // ------------------------------------------------------------ A Short History of Bang

  private charge(id: string): number {
    return chargeOf(this.rules.bang, this.points.get(id) ?? 0);
  }

  /** The number of seconds that somebody counted between a flash and its bang. Each strike takes one from each player. */
  count(seat: Seat, id: number, said: number): MidwayProblem | undefined {
    const { bang } = this.rules;
    const spot = this.within(seat, bookOf(this.rules, 'bang')?.room);
    const stone = bang.stones[said - 1];
    if (!spot || !stone || !isBy(spot, stone, bang.reach)) return 'away';
    const strike = this.strikes.find((one) => one.id === id);
    if (!strike) return 'said';
    if (this.host.now() - strike.at < strike.gap - SOON) return 'early';
    if ((this.said.get(seat.id) ?? 0) >= id) return 'said';
    this.said.set(seat.id, id);
    const right = strike.gap === said;
    this.tell(seat, { type: 'counted', right, gap: strike.gap });
    if (!right) return undefined;
    this.fill(seat, chargedBy(bang, this.points.get(seat.id) ?? 0, bang.right), 'count');
    this.host.did(seat, 'count');
    return undefined;
  }

  /** The coat that their next fish out of a water surely wears, if their pool of strikes is full. */
  owedCoat(id: string, water: { area: string; habitat: string }): string | undefined {
    const { bang } = this.rules;
    if (bookByWater(this.rules, water)?.id !== 'bang') return undefined;
    return isCharged(bang, this.points.get(id) ?? 0) ? bang.coat : undefined;
  }

  /** A fish was landed. `worn`: it took what their pool had. */
  landed(seat: Seat, water: { area: string; habitat: string }, worn: boolean): void {
    const { bang } = this.rules;
    const points = this.points.get(seat.id);
    if (points === undefined || bookByWater(this.rules, water)?.id !== 'bang') return;
    if (worn) this.fill(seat, discharged(bang, points), 'worn');
    else this.fill(seat, chargedBy(bang, points, bang.fish), 'fish');
  }

  private fill(seat: Seat, points: number, by: 'fish' | 'count' | 'worn'): void {
    // Full already: it waits, and nothing is written.
    if (this.points.get(seat.id) === points) return;
    this.points.set(seat.id, points);
    const record = { ...newQuest(STRIKES_RECORD), count: points };
    this.room.write(seat, (store, who) => store.setQuest(who, record, { counted: true }));
    this.tell(seat, { type: 'strikes', charge: this.charge(seat.id), by });
  }

  // ------------------------------------------------------------ the clock

  /** Once a second. */
  tick(): void {
    const now = this.host.now();
    this.strike(now);
    const { tunes } = this.rules;
    const book = bookOf(this.rules, 'tunes')?.room;
    for (const seat of this.room.seats()) {
      const tune = this.tunes.get(seat.id);
      const until = this.answered.get(seat.id);
      if (!tune && until === undefined) continue;
      const isThere = this.host.roomOf(seat) === book;
      if (tune && (!isThere || now - tune.at > tunes.forgets)) {
        this.tunes.delete(seat.id);
        this.tell(seat, { type: 'pool-tune', notes: [], heard: 'forgotten' });
      }
      if (until !== undefined && (!isThere || now >= until)) {
        this.answered.delete(seat.id);
        this.tell(seat, { type: 'pool-answers', lasts: 0 });
      }
    }
  }

  private strike(now: number): void {
    const { bang } = this.rules;
    const [last] = this.strikes;
    if (last && now - last.at < bang.every) return;
    const room = bookOf(this.rules, 'bang')?.room;
    const within = [...this.room.seats()].filter((seat) => this.host.roomOf(seat) === room);
    if (within.length === 0) return;
    const next = { id: (last?.id ?? 0) + 1, gap: gapFrom(bang, this.host.roll()), at: now };
    this.strikes = [next, ...this.strikes.slice(0, 1)];
    for (const seat of within) {
      this.tell(seat, { type: 'strike', strike: next.id, gap: next.gap });
    }
  }

  // ------------------------------------------------------------ for development

  force(seat: Seat, what: { out?: string; charge?: number; days?: number }): void {
    const book =
      bookByRoom(this.rules, what.out) ?? this.rules.books.find((b) => b.id === what.out);
    if (what.out !== undefined) {
      const since = calendarDay(this.host.wall() - (what.days ?? 0) * 86_400_000);
      this.keep(seat, { read: this.lentTo(seat).read, ...(book && { out: book.id, since }) });
    }
    if (what.charge === undefined) return;
    const { bang } = this.rules;
    const points = this.points.get(seat.id) ?? 0;
    const round = points - chargeOf(bang, points);
    const goal = round + Math.min(bang.full, Math.max(0, Math.floor(what.charge)));
    // Never fewer than they had, or it would not be written: then it is the next round.
    this.fill(seat, goal < points ? goal + bang.full + 1 : goal, 'fish');
  }

  /** Where somebody on foot stands in this room, round its middle. */
  private within(seat: Seat, room: string | undefined): { x: number; z: number } | undefined {
    if (room === undefined || this.host.roomOf(seat) !== room) return undefined;
    const sea = INSIDE_ROOMS.find((one) => one.room.id === room)?.sea;
    return sea && { x: seat.placed.x - sea.x, z: seat.placed.z - sea.z };
  }

  private tell(seat: Seat, message: MidwayMessage): void {
    this.room.send(seat, ROOM.midway, message);
  }
}

const isBy = (
  { x, z }: { x: number; z: number },
  at: { x: number; z: number },
  reach: number,
): boolean => Math.hypot(at.x - x, at.z - z) <= reach + SLACK;
