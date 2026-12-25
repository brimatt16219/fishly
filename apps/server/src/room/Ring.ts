import type { Boat, RingRules, SailCourse } from '@fishly/content';
import {
  BELLS_RECORD,
  type CourseMark,
  type CourseMessage,
  type CourseRun,
  courseMark,
  newQuest,
  type Pose,
  type QuestRecord,
  RING_RECORD,
  ROOM,
  ROPE_RECORD,
  readBests,
  ringAfter,
  writeBests,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** A boat that lay still before a report set off at most so many seconds before it. */
const LAST_REPORT = 0.25;
/** Under what a player's best times of each round are kept. */
const RECORDS = { ring: RING_RECORD, bells: BELLS_RECORD, rope: ROPE_RECORD } as const;

interface Sailor {
  run?: CourseRun;
  boat?: string;
  bests: Map<string, number>;
}

/**
 * The round of the crown of Stormcrown, of the bells of the Sunken Choir or of Soundings, as the
 * room times it (`packages/shared/src/ring.ts`):
 * from where it has the boat, so that a page has no say in a time. A run pays nothing. The
 * quests that ask for one are told of it, and each of them pays once.
 */
export class Ring {
  private readonly sailors = new Map<string, Sailor>();
  private readonly room: Around;
  private readonly course: SailCourse;
  private readonly sailed: (seat: Seat, mark: CourseMark | undefined, quest?: string) => void;

  constructor(
    room: Around,
    course: SailCourse,
    sailed: (seat: Seat, mark: CourseMark | undefined, quest?: string) => void,
  ) {
    this.room = room;
    this.course = course;
    this.sailed = sailed;
  }

  private get rules(): RingRules {
    return this.room.content[this.course];
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const kept = quests.find(({ quest }) => quest === RECORDS[this.course]);
    this.sailors.set(seat.id, { bests: readBests(kept?.found ?? []) });
    this.greet(seat);
  }

  left(seat: Seat): void {
    this.sailors.delete(seat.id);
  }

  greet(seat: Seat): void {
    const bests = this.sailors.get(seat.id)?.bests;
    if (bests) this.tell(seat, { type: 'bests', bests: Object.fromEntries(bests) });
  }

  /** Somebody has taken a quest: a time they have already is as good as a new one. */
  taken(seat: Seat, quest: string): void {
    const bests = this.sailors.get(seat.id)?.bests;
    if (!bests?.size) return;
    const marks = [...bests].map(([boat, time]) => courseMark(this.rules.times[boat], time / 1000));
    this.sailed(seat, marks.find((one) => one === 'swift') ?? marks.find((one) => one), quest);
  }

  /** A player's own boat has gone from one place to another between two moments, in seconds. */
  moved(seat: Seat, boat: Boat, from: Pose, to: Pose, before: number, now: number): void {
    const sailor = this.sailors.get(seat.id);
    if (!sailor) return;
    if (sailor.boat !== boat.id) delete sailor.run;
    sailor.boat = boat.id;
    const was = sailor.run;
    const { run, gate, finished } = ringAfter(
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
      const record = { ...newQuest(RECORDS[this.course]), found: writeBests(sailor.bests) };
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

  private tell(seat: Seat, message: CourseMessage): void {
    this.room.send(seat, ROOM[this.course], message);
  }
}
