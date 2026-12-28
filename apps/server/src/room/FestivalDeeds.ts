import type { Festival } from '@fishly/content';
import {
  calendarDay,
  type DeedDay,
  type DeedKept,
  deedAfter,
  deedBait,
  deedDone,
  deedFound,
  deedRecord,
  deedSpot,
  type FestivalMessage,
  type FestivalNow,
  type FestivalProblem,
  NO_DEED,
  newQuest,
  type QuestRecord,
  readDeed,
  whyNotDo,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

export interface DeedsRoom {
  /** Milliseconds since 1970, by the calendar of the festivals. */
  clock(): number;
  tell(seat: Seat, message: FestivalMessage): void;
  /** How much farther than the page the room lets a player reach, in metres. */
  slack: number;
}

/**
 * What there is to do at one festival and at no other (`packages/shared/src/festivalDeeds.ts`).
 * It is kept as a quest without an end whose count grows with each, so the database pays for
 * none of them twice. How often a door knocked back is known to this room alone, until it does.
 */
export class FestivalDeeds {
  private readonly kept = new Map<string, Map<string, DeedKept>>();
  /** The door each player knocked at last, and how often it knocked back. */
  private readonly knocked = new Map<string, { door: string; times: number }>();

  private readonly room: Around;
  private readonly host: DeedsRoom;

  constructor(room: Around, host: DeedsRoom) {
    this.room = room;
    this.host = host;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[]): void {
    const theirs = new Map<string, DeedKept>();
    for (const { id, deed } of this.room.content.festivals) {
      const saved = deed && quests.find(({ quest }) => quest === deedRecord(id));
      if (saved) theirs.set(id, readDeed(saved.count, saved.found));
    }
    this.kept.set(seat.id, theirs);
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
    this.knocked.delete(seat.id);
  }

  private when({ year, day }: FestivalNow): DeedDay {
    return { year, day, today: calendarDay(this.host.clock()) };
  }

  private keptOf(seat: Seat, { id }: Festival): DeedKept {
    return this.kept.get(seat.id)?.get(id) ?? NO_DEED;
  }

  show(seat: Seat, on: FestivalNow | undefined): void {
    const deed = on?.festival.deed;
    if (!deed) return;
    const done = deedDone(deed, this.keptOf(seat, on.festival), this.when(on));
    this.host.tell(seat, { type: 'deed', done: [...done] });
  }

  /** One spot of it. `times`: the knocks in answer to a door. */
  do(
    seat: Seat,
    on: FestivalNow | undefined,
    id: string,
    times: number | undefined,
  ): FestivalProblem | undefined {
    if (!on) return 'over';
    const { festival } = on;
    const { deed } = festival;
    const spot = deed && deedSpot(deed, id);
    if (!deed || !spot) return 'unknown';
    if (!this.room.stands(seat, spot, spot.reach + this.host.slack)) return 'away';
    const when = this.when(on);
    const kept = this.keptOf(seat, festival);
    const done = deedDone(deed, kept, when);
    const problem = whyNotDo(deed, done, id, when);
    if (problem) return problem;
    if (deed.kind === 'knocks') {
      const { door, times: asked } = this.knocked.get(seat.id) ?? {};
      if (times === undefined) {
        const back = deed.least + Math.floor(Math.random() * (deed.most - deed.least + 1));
        this.knocked.set(seat.id, { door: id, times: back });
        this.host.tell(seat, { type: 'knocked', door: id, times: back });
        return undefined;
      }
      // Right or wrong, it is one answer to one knock.
      this.knocked.delete(seat.id);
      if (door !== id || asked !== times) return 'miscounted';
    }
    const after = deedAfter(deed, kept, id, when);
    this.kept.get(seat.id)?.set(festival.id, after);
    const brings = deedBait(deed, done, id);
    const got = brings && seat.bag.keep({ coins: 0, bait: { ...brings } }).bait;
    const bait = got && got.count > 0 ? got : undefined;
    const record: QuestRecord = {
      ...newQuest(deedRecord(festival.id)),
      count: after.count,
      found: deedFound(after),
    };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        ...(bait && { pay: { coins: 0, xp: 0, bait } }),
      }),
    );
    if (bait) this.room.bagChanged(seat);
    this.host.tell(seat, { type: 'did', id, ...(bait && { bait }) });
    this.show(seat, on);
    return undefined;
  }
}
