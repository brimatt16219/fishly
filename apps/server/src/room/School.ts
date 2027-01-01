import { INSIDE_ROOMS, type LessonId, type Relic } from '@fishly/content';
import {
  answerLesson,
  beginLesson,
  calendarDay,
  hasReached,
  isAwake,
  type Lecture,
  type LessonKind,
  newQuest,
  type QuestRecord,
  type School as Report,
  ROOM,
  readSchool,
  SCHOOL_RECORD,
  type SchoolAnswer,
  type SchoolMessage,
  type SchoolProblem,
  type SchoolRequest,
  type StarTip,
  starTips,
  whyNoLesson,
  writeSchool,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.6;
/** By how much a page's count of the seconds on the fire may be off from the room's own. */
const LATE = 0.8;

export interface SchoolHost {
  /** Seconds on a clock that only goes forward, and milliseconds since 1970. */
  now(): number;
  wall(): number;
  hour(): number;
  seed(): number;
  /** The room that somebody on foot is in. */
  roomOf(seat: Seat): string | undefined;
  /** What a player of their level earns in an hour. */
  wage(seat: Seat): { coins: number; xp: number };
  /** Keeps a record that pays each time it grows. */
  pay(seat: Seat, record: QuestRecord, prize: { coins: number; xp: number }): void;
  /** The same, for a relic in place of coins. */
  give(seat: Seat, record: QuestRecord, relicId: string): void;
  /** They passed a lesson, for a step of a quest that asks for it. */
  passed(seat: Seat, lesson: LessonId): void;
  random(): number;
}

interface Under {
  lecture: Lecture;
  /** Since when the kettle is on the fire. */
  lit?: number;
}

/**
 * The lessons of Duskquill Castle in one room (`packages/shared/src/school.ts`). Each player has
 * their own, however many stand at one board. What is passed is saved; a lesson under way is not.
 */
export class School {
  private readonly room: Around;
  private readonly host: SchoolHost;
  private readonly reports = new Map<string, Report>();
  private readonly under = new Map<string, Under>();

  constructor(room: Around, host: SchoolHost) {
    this.room = room;
    this.host = host;
  }

  private get rules() {
    return this.room.content.duskquill.school;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    this.reports.set(seat.id, readSchool(quests.find(({ quest }) => quest === SCHOOL_RECORD)));
  }

  left({ id }: Seat): void {
    this.reports.delete(id);
    this.under.delete(id);
  }

  greet(seat: Seat): void {
    const { passed, night } = this.reportOf(seat);
    const paid = night === this.today;
    this.tell(seat, { type: 'report', passed: [...passed], paid });
  }

  private reportOf({ id }: Seat): Report {
    return this.reports.get(id) ?? { passed: [], nights: 0 };
  }

  hasPassed(seat: Seat, lesson: LessonId): boolean {
    return this.reportOf(seat).passed.includes(lesson);
  }

  private get today(): string {
    return calendarDay(this.host.wall());
  }

  // ------------------------------------------------------------ the enchanting table

  atTable(seat: Seat): boolean {
    return this.within(seat, this.rules.table);
  }

  /** Whether the table takes this relic of theirs: each has its lesson. */
  mayEnchant(seat: Seat, relic: Relic): boolean {
    const { lesson, high } = this.rules.table;
    return this.hasPassed(seat, relic.onlyAtTable ? high : lesson);
  }

  // ------------------------------------------------------------ a lesson

  receive(seat: Seat, request: Exclude<SchoolRequest, { type: 'ride' | 'step off' }>): void {
    if (request.type === 'leave') this.under.delete(seat.id);
    else if (request.type === 'begin') this.begin(seat, request.lesson);
    else if (request.type === 'light') this.light(seat);
    else if (request.type === 'off') this.takeOff(seat, request.held);
    else this.answer(seat, { path: request.path });
  }

  private begin(seat: Seat, kind: LessonKind): void {
    const problem = kind === 'telescope' ? this.whyNoNight(seat) : this.whyNot(seat, kind);
    if (problem) {
      this.tell(seat, { type: 'refused', problem });
      return;
    }
    const lecture = beginLesson(this.rules, kind, this.host.seed());
    this.under.set(seat.id, { lecture });
    this.ask(seat, lecture);
  }

  private whyNot(seat: Seat, id: LessonId): SchoolProblem | undefined {
    const lesson = this.rules.lessons.find((one) => one.id === id);
    if (!lesson || !this.within(seat, lesson.at)) return 'away';
    if (seat.host.busy) return 'busy';
    return whyNoLesson(lesson, {
      level: seat.host.level,
      hasReached: (quest, from) => hasReached(seat.quests.taken, quest, from),
    });
  }

  private whyNoNight(seat: Seat): SchoolProblem | undefined {
    const { telescope } = this.rules;
    if (!this.within(seat, telescope)) return 'away';
    if (seat.host.busy) return 'busy';
    if (!this.hasPassed(seat, telescope.lesson)) return 'lesson';
    return isAwake(this.host.hour(), telescope) ? undefined : 'asleep';
  }

  private ask(seat: Seat, { lesson, round, of, misses, task }: Lecture): void {
    this.tell(seat, { type: 'task', lesson, round, of, misses, task });
  }

  private light(seat: Seat): void {
    const under = this.under.get(seat.id);
    if (under?.lecture.lesson === 'kettle') under.lit = this.host.now();
  }

  private takeOff(seat: Seat, held: number): void {
    const under = this.under.get(seat.id);
    if (under?.lit === undefined) return;
    const real = this.host.now() - under.lit;
    under.lit = undefined;
    // The page counts what the hand did. The room only sees that it cannot have been otherwise.
    this.answer(seat, { held: Math.abs(real - held) <= LATE ? held : real });
  }

  private answer(seat: Seat, answer: SchoolAnswer): void {
    const under = this.under.get(seat.id);
    if (!under) return;
    const { lecture } = under;
    const { right, next } = answerLesson(this.rules, lecture, answer, this.host.seed());
    if (typeof next !== 'string') {
      this.under.set(seat.id, { lecture: next });
      this.tell(seat, { type: 'marked', right });
      this.ask(seat, next);
      return;
    }
    this.under.delete(seat.id);
    if (next === 'over') this.tell(seat, { type: 'ended', lesson: lecture.lesson, passed: false });
    else if (lecture.lesson === 'telescope') this.nightDone(seat);
    else this.pass(seat, lecture.lesson);
  }

  private pass(seat: Seat, lesson: LessonId): void {
    const report = this.reportOf(seat);
    const isFirst = !report.passed.includes(lesson);
    if (isFirst) {
      const { gift } = this.rules;
      const hasGift = lesson === gift.lesson;
      // The record pays only as it grows, so a lesson with a gift counts as a night.
      const nights = report.nights + (hasGift ? 1 : 0);
      const now = { ...report, passed: [...report.passed, lesson], nights };
      this.reports.set(seat.id, now);
      const record = this.record(now);
      if (hasGift) this.host.give(seat, record, gift.relic);
      else this.room.write(seat, (store, who) => store.setQuest(who, record));
    }
    this.tell(seat, { type: 'ended', lesson, passed: true, ...(isFirst && { first: true }) });
    this.greet(seat);
    this.host.passed(seat, lesson);
  }

  /** The picture of the night is whole. The first of a day pays; the others are for the pleasure. */
  private nightDone(seat: Seat): void {
    const report = this.reportOf(seat);
    const { today } = this;
    const pays = report.night !== today;
    if (pays) {
      const now = { ...report, nights: report.nights + 1, night: today };
      this.reports.set(seat.id, now);
      const { coins, xp } = this.host.wage(seat);
      const share = (all: number) =>
        Math.max(1, Math.round((all * this.rules.telescope.minutes) / 60));
      this.host.pay(seat, this.record(now), { coins: share(coins), xp: share(xp) });
    }
    this.tell(seat, {
      type: 'ended',
      lesson: 'telescope',
      passed: true,
      ...(pays && { first: true, ...this.tip(seat) }),
    });
    this.greet(seat);
  }

  /** When some rare fish or other comes, in a sea they have the level for. */
  private tip(seat: Seat): { comes: StarTip } | undefined {
    const { fish, secrets, areas } = this.room.content;
    const tips = starTips(fish, secrets, areas, seat.host.level);
    const comes = tips[Math.floor(this.host.random() * tips.length)];
    return comes && { comes };
  }

  private record(report: Report): QuestRecord {
    return { ...newQuest(SCHOOL_RECORD), count: report.nights, found: writeSchool(report) };
  }

  /** For looking at it: these are passed, and no others. Nothing is saved. */
  force(seat: Seat, passed: readonly LessonId[]): void {
    this.reports.set(seat.id, { ...this.reportOf(seat), passed });
    this.greet(seat);
  }

  private within(
    seat: Seat,
    { room, x, z, reach }: { room: string; x: number; z: number; reach: number },
  ): boolean {
    if (this.host.roomOf(seat) !== room) return false;
    const sea = INSIDE_ROOMS.find((one) => one.room.id === room)?.sea;
    if (!sea) return false;
    return Math.hypot(sea.x + x - seat.placed.x, sea.z + z - seat.placed.z) <= reach + SLACK;
  }

  private tell(seat: Seat, message: SchoolMessage): void {
    this.room.send(seat, ROOM.duskquill, message);
  }
}
