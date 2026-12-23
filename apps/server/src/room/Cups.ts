import type { AreaId, CupCourse, CupRules } from '@fishly/content';
import {
  CUPS_RECORD,
  type CupMessage,
  type CupProblem,
  courseOf,
  courseSeconds,
  cupAt,
  newQuest,
  type QuestRecord,
  ROOM,
  readCupRequest,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

interface Afloat {
  course: CupCourse;
  /** When it was set on the water, in seconds on the room's clock. */
  at: number;
  /** The waters its player has landed a fish on beside it, by their place in the course. */
  waters: Set<number>;
}

/**
 * The cups on the stream of Coral Steps: one at a time for each player. Where
 * one is follows from when it was set down, so the pages are told that once.
 * Anybody may fish beside any cup; what is counted is a player's own.
 */
export class Cups {
  private readonly room: Around;
  private readonly now: () => number;
  private readonly afloat = new Map<string, Afloat>();
  private readonly bests = new Map<string, number>();
  /** Whose cup each line was thrown beside, and on which water. */
  private readonly thrown = new Map<string, { by: string; leg: number }>();
  /** A player has done better than ever before. */
  private readonly bettered: (seat: Seat) => void;

  constructor(room: Around, now: () => number, bettered: (seat: Seat) => void) {
    this.room = room;
    this.now = now;
    this.bettered = bettered;
  }

  private get rules(): CupRules {
    return this.room.content.cups;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = Number(quests.find(({ quest }) => quest === CUPS_RECORD)?.found[0] ?? 0);
    this.bests.set(seat.id, Number.isInteger(kept) && kept > 0 ? kept : 0);
    this.greet(seat);
  }

  /** Tells a page what is on the water, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'best', best: this.best(seat) });
    for (const [by, { course, at }] of this.afloat) {
      this.tell(seat, { type: 'cup', by, course: course.id, ago: this.now() - at });
    }
  }

  left(seat: Seat): void {
    this.afloat.delete(seat.id);
    this.bests.delete(seat.id);
    this.thrown.delete(seat.id);
  }

  /** On how many waters of one cup's way a player has landed a fish, at their best. */
  best(seat: Seat): number {
    return this.bests.get(seat.id) ?? 0;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readCupRequest(raw);
    if (!request) return;
    const course = courseOf(this.rules, request.course);
    if (!course) return;
    const problem = this.whyNot(seat, course);
    if (problem) {
      this.tell(seat, { type: 'refused', problem });
      return;
    }
    this.afloat.set(seat.id, { course, at: this.now(), waters: new Set() });
    for (const one of this.room.seats()) {
      this.tell(one, { type: 'cup', by: seat.id, course: course.id, ago: 0 });
    }
  }

  private whyNot(seat: Seat, course: CupCourse): CupProblem | undefined {
    const { start } = this.rules;
    if (this.room.isTrading(seat)) return 'trading';
    if (!this.room.stands(seat, start, start.reach + 0.5)) return 'away';
    if (this.afloat.has(seat.id)) return 'afloat';
    const isShut = course.quest !== undefined && !seat.quests.done.includes(course.quest);
    return isShut ? 'shut' : undefined;
  }

  /** What a line thrown to a spot is told of its water, if a cup floats near enough. */
  wake(
    id: string,
    x: number,
    z: number,
  ): { area: AreaId; habitat: string; wait: number } | undefined {
    const { within, area, habitat, wait } = this.rules;
    let nearest: { by: string; leg: number; away: number } | undefined;
    for (const [by, { course, at }] of this.afloat) {
      const cup = cupAt(this.rules, course, this.now() - at);
      if (!cup?.floats) continue;
      const away = Math.hypot(cup.x - x, cup.z - z);
      // Their own comes before a nearer one of somebody else's.
      const counts = by === id ? away - within : away;
      if (away > within || (nearest && nearest.away <= counts)) continue;
      nearest = { by, leg: cup.leg, away: counts };
    }
    if (!nearest) {
      this.thrown.delete(id);
      return undefined;
    }
    this.thrown.set(id, { by: nearest.by, leg: nearest.leg });
    return { area, habitat, wait };
  }

  /** A fish has come out of the wake of a cup. */
  landed(seat: Seat): void {
    const thrown = this.thrown.get(seat.id);
    this.thrown.delete(seat.id);
    const own = this.afloat.get(seat.id);
    if (!own || thrown?.by !== seat.id || own.waters.has(thrown.leg)) return;
    own.waters.add(thrown.leg);
    const waters = own.waters.size;
    this.tell(seat, { type: 'beside', waters, of: own.course.legs.length });
    if (waters <= this.best(seat)) return;
    this.bests.set(seat.id, waters);
    const record = { ...newQuest(CUPS_RECORD), found: [String(waters)] };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'best', best: waters });
    this.bettered(seat);
  }

  /** Once a second: a cup that has gone out to sea is done with. */
  tick(): void {
    for (const [id, { course, at, waters }] of this.afloat) {
      if (this.now() - at < courseSeconds(this.rules, course)) continue;
      const seat = this.room.seat(id);
      // Whoever has just hooked one beside it at the very end may still land it.
      if (seat?.host.busy && this.thrown.get(id)?.by === id) continue;
      this.afloat.delete(id);
      if (!seat) continue;
      this.tell(seat, { type: 'over', waters: waters.size, of: course.legs.length });
    }
  }

  private tell(seat: Seat, message: CupMessage): void {
    this.room.send(seat, ROOM.cups, message);
  }
}
