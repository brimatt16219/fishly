import type { ArchesRules, Boat, Weather } from '@fishly/content';
import {
  archOver,
  COURSE_RECORD,
  type CourseMark,
  type CourseMessage,
  type CourseRun,
  courseAfter,
  courseMark,
  hummingArch,
  newQuest,
  type Pose,
  type QuestRecord,
  ROOM,
  readBests,
  writeBests,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** A boat that lay still before a report set off at most so many seconds before it. */
const LAST_REPORT = 0.25;

/** One player at the arches: the run under way, if any, and their best times by boat, in milliseconds. */
interface Sailor {
  run?: CourseRun;
  boat?: string;
  bests: Map<string, number>;
}

/**
 * The Whistling Arches, as the room keeps them: the water under the arch that
 * hums, and the course. The room times every run from where it has the boat,
 * so a page has no say in a time.
 */
export class Arches {
  private readonly sailors = new Map<string, Sailor>();
  private readonly room: Around;
  /** Told of every whole run, for the quests that ask for one. */
  private readonly sailed: (seat: Seat, mark: CourseMark | undefined) => void;

  constructor(room: Around, sailed: (seat: Seat, mark: CourseMark | undefined) => void) {
    this.room = room;
    this.sailed = sailed;
  }

  private get rules(): ArchesRules {
    return this.room.content.arches;
  }

  /** A player has come in, with the quests saved for them, the best times among them. */
  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === COURSE_RECORD);
    this.sailors.set(seat.id, { bests: readBests(kept?.found ?? []) });
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.sailors.delete(seat.id);
  }

  /** Tells a page the player's best times, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    const bests = this.sailors.get(seat.id)?.bests;
    if (bests) this.tell(seat, { type: 'bests', bests: Object.fromEntries(bests) });
  }

  /** The best that a player has done against the times of the boats they did it in. */
  best(seat: Seat): CourseMark | undefined {
    const bests = this.sailors.get(seat.id)?.bests ?? new Map<string, number>();
    const marks = [...bests].map(([boat, time]) => courseMark(this.rules.times[boat], time / 1000));
    return marks.find((mark) => mark === 'swift') ?? marks.find((mark) => mark === 'fair');
  }

  /** Whether a player has ever sailed the whole course. */
  hasSailed(seat: Seat): boolean {
    return (this.sailors.get(seat.id)?.bests.size ?? 0) > 0;
  }

  /** A player's own boat has gone from one place to another between two moments, in seconds. */
  moved(seat: Seat, boat: Boat, from: Pose, to: Pose, before: number, now: number): void {
    const sailor = this.sailors.get(seat.id);
    if (!sailor) return;
    if (sailor.boat !== boat.id) delete sailor.run;
    sailor.boat = boat.id;
    const was = sailor.run;
    const { run, gate, finished } = courseAfter(
      this.rules,
      was,
      { x: from.x, z: from.z, at: Math.max(before, now - LAST_REPORT) },
      { x: to.x, z: to.z, at: now },
    );
    if (run) sailor.run = run;
    else delete sailor.run;
    if (finished !== undefined) this.finish(seat, sailor, boat, finished);
    else if (gate !== undefined && run) {
      const milliseconds = Math.max(0, Math.round((now - run.from) * 1000));
      this.tell(seat, { type: 'gate', gate, milliseconds });
    } else if (was && !run) this.tell(seat, { type: 'off' });
  }

  /** The player has left their boat, or it has been taken somewhere: no run goes on. */
  stop(seat: Seat): void {
    const sailor = this.sailors.get(seat.id);
    if (!sailor?.run) return;
    delete sailor.run;
    this.tell(seat, { type: 'off' });
  }

  private finish(seat: Seat, sailor: Sailor, boat: Boat, seconds: number): void {
    const milliseconds = Math.max(1, Math.round(seconds * 1000));
    const before = sailor.bests.get(boat.id);
    const mark = courseMark(this.rules.times[boat.id], seconds);
    if (before === undefined || milliseconds < before) {
      sailor.bests.set(boat.id, milliseconds);
      const record = { ...newQuest(COURSE_RECORD), found: writeBests(sailor.bests) };
      this.room.write(seat, (store, who) => store.setQuest(who, record));
    }
    this.tell(seat, {
      type: 'finished',
      boat: boat.id,
      milliseconds,
      ...(mark && { mark }),
      ...(before !== undefined && { before }),
    });
    this.sailed(seat, mark);
  }

  // ------------------------------------------------------------ the water

  /** Whether a spot lies under the arch that hums now. */
  hums(x: number, z: number, weather: Weather, hour: number): boolean {
    return archOver(this.rules, x, z) === hummingArch(this.rules, weather, hour);
  }

  private tell(seat: Seat, message: CourseMessage): void {
    this.room.send(seat, ROOM.course, message);
  }
}
