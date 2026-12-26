import { ROD_JOBS, TACKLE } from '@fishly/content';
import {
  allDone,
  type CaughtFish,
  headsFor,
  isLendable,
  JOBS_RECORD,
  type JobsDone,
  jobsAfter,
  type LandedOn,
  newQuest,
  noTackle,
  openAt,
  type QuestRecord,
  ROOM,
  readJobs,
  readTackle,
  readTackleRequest,
  TACKLE_RECORD,
  type TackleMessage,
  type TackleProblem,
  type TackleRequest,
  type Tackle as TackleSet,
  writeJobs,
  writeTackle,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** What the room does with gear besides, for a drawer that is taken. */
interface Needs {
  saveGear(seat: Seat): void;
  sendBag(seat: Seat): void;
  sendBook(seat: Seat): void;
}

interface Held {
  set: TackleSet;
  jobs: Map<string, JobsDone>;
}

/**
 * A player's own order (tasks 5.31 and 5.32): the drawers, the marks on their chart, the three
 * jobs of each rod with the gilding, and which rod another borrows from. All of it is theirs
 * alone, and is saved as two records beside the quests.
 */
export class Tackle {
  private readonly held = new Map<string, Held>();
  private readonly room: Around;
  private readonly needs: Needs;

  constructor(room: Around, needs: Needs) {
    this.room = room;
    this.needs = needs;
  }

  /** Before the player's fishing begins, which asks for it. */
  bring(id: string, quests: readonly QuestRecord[] = []): void {
    const found = (record: string): readonly string[] =>
      quests.find(({ quest }) => quest === record)?.found ?? [];
    this.held.set(id, {
      set: readTackle(found(TACKLE_RECORD)),
      jobs: readJobs(found(JOBS_RECORD)),
    });
  }

  arrived(seat: Seat): void {
    const { set, jobs } = this.of(seat.id);
    this.tell(seat, { type: 'all', tackle: { ...set, jobs: Object.fromEntries(jobs) } });
  }

  gone({ id }: Seat): void {
    this.held.delete(id);
  }

  /** The rod whose gift another borrows, by id. */
  lent(id: string): string | undefined {
    return this.of(id).set.lent;
  }

  /** The flower on the rod that takes one, by id. */
  head(id: string): string | undefined {
    return this.of(id).set.head;
  }

  /** The same as everybody sees it: only while that rod is in hand. */
  private headShown(seat: Seat): string {
    return seat.host.rodInHand.gives?.heads ? (this.head(seat.id) ?? '') : '';
  }

  isGilded(id: string, rodId: string): boolean {
    return this.of(id).jobs.get(rodId)?.gilded === true;
  }

  private of(id: string): Held {
    return this.held.get(id) ?? { set: noTackle(), jobs: new Map() };
  }

  // ------------------------------------------------------------------ the jobs

  /** A fish came in on a rod, and with it perhaps a second. */
  landed(
    seat: Seat,
    rodId: string | undefined,
    fish: readonly CaughtFish[],
    where: Pick<LandedOn, 'area' | 'time' | 'weather' | 'baited' | 'shoal' | 'lava'>,
  ): void {
    const landed = fish.flatMap((one): LandedOn[] => {
      const species = this.room.content.fish.find(({ id }) => id === one.fishId);
      if (!species) return [];
      const { grams, size, clean } = one;
      const coat = one.coat !== undefined;
      return [{ ...where, rarity: species.rarity, grams, size, clean, coat }];
    });
    if (rodId) this.count(seat, rodId, landed);
  }

  /** One got away from a rod. */
  lost(seat: Seat): void {
    this.count(seat, seat.host.rodInHand.id, [undefined]);
  }

  private count(seat: Seat, rod: string, all: readonly (LandedOn | undefined)[]): void {
    const jobs = ROD_JOBS[rod];
    const { jobs: held } = this.of(seat.id);
    if (!jobs) return;
    const before = held.get(rod);
    const done = all.reduce<JobsDone | undefined>((now, fish) => {
      const after = jobsAfter(jobs, now, fish);
      return after.counts.some((count) => count > 0) || now ? after : undefined;
    }, before);
    if (!done || done === before) return;
    held.set(rod, done);
    this.saveJobs(seat);
    const finished = jobs.flatMap((job, i) =>
      (done.counts[i] ?? 0) >= job.goal && (before?.counts[i] ?? 0) < job.goal ? [i] : [],
    );
    const gilds = finished.length > 0 && allDone(jobs, done);
    this.tell(seat, { type: 'jobs', rod, done, finished, ...(gilds && { gilds }) });
  }

  /** All three jobs of the rod in hand at once. Only in development. */
  finish(seat: Seat): void {
    const { id } = seat.host.rodInHand;
    const [a, b, c] = ROD_JOBS[id] ?? [];
    if (!a || !b || !c) return;
    const done: JobsDone = { counts: [a.goal, b.goal, c.goal] };
    this.of(seat.id).jobs.set(id, done);
    this.saveJobs(seat);
    this.tell(seat, { type: 'jobs', rod: id, done, finished: [0, 1, 2], gilds: true });
  }

  // ------------------------------------------------------------------ what a page asks

  receive(seat: Seat, raw: unknown): void {
    const request = readTackleRequest(raw);
    if (!request) return;
    const problem = this.handle(seat, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
    else this.arrived(seat);
  }

  private handle(seat: Seat, request: TackleRequest): TackleProblem | undefined {
    const { set, jobs } = this.of(seat.id);
    const { level } = seat.host;
    const { drawers, marks } = set;
    const put = <T>(list: (T | null)[], at: number, one: T | null): void => {
      while (list.length <= at) list.push(null);
      list[at] = one;
      this.saveSet(seat);
    };
    switch (request.type) {
      case 'keep':
      case 'take':
      case 'empty': {
        const { drawer } = request;
        if (request.type === 'take' && this.room.isTrading(seat)) return 'trading';
        if (drawer >= openAt(TACKLE.drawers, level)) return 'level';
        if (request.type === 'take') return this.take(seat, drawer);
        if (request.type === 'empty') {
          put(drawers, drawer, null);
          return undefined;
        }
        const { bait, bobber, worn } = seat.bag.gear;
        const rod = seat.host.rodInHand.id;
        put(drawers, drawer, { rod, bobber, charms: [...worn], ...(bait && { bait }) });
        return undefined;
      }
      case 'mark': {
        const { mark, picture, x, z } = request;
        if (mark >= openAt(TACKLE.marks, level)) return 'level';
        put(marks, mark, { picture, x, z });
        return undefined;
      }
      case 'unmark':
        if (marks[request.mark]) put(marks, request.mark, null);
        return undefined;
      case 'gild': {
        const { rod, on } = request;
        const [done, all] = [jobs.get(rod), ROD_JOBS[rod]];
        if (!done || !all || !allDone(all, done)) return 'jobs';
        jobs.set(rod, { counts: done.counts, ...(on && { gilded: true }) });
        this.saveJobs(seat);
        this.show(seat);
        return undefined;
      }
      case 'lend':
        return this.lend(seat, request.rod);
      case 'head':
        return this.plant(seat, request.flower);
      case 'bar': {
        const { rod } = request;
        if (rod !== null && !seat.bag.owns(rod)) return 'rod';
        if (rod) set.bar = rod;
        else delete set.bar;
        this.saveSet(seat);
        return undefined;
      }
    }
  }

  /** Everybody sees whether the rod in hand is gilded. */
  show(seat: Seat): void {
    const player = this.room.player(seat.id);
    if (!player) return;
    player.gilt = this.isGilded(seat.id, seat.host.rodInHand.id);
    player.head = this.headShown(seat);
  }

  /** Puts all that a drawer holds to use. What its player has no more of is left out, and they hear of it. */
  private take(seat: Seat, drawer: number): TackleProblem | undefined {
    const { bag, host } = seat;
    const set = this.of(seat.id).set.drawers[drawer];
    if (!set || !bag.owns(set.rod)) return 'gone';
    if (!host.idle) return 'busy';
    if (host.rodInHand.id !== set.rod) host.receive({ type: 'equip', rodId: set.rod });
    let missing = 0;
    if (!bag.useBait(set.bait ?? null).ok) {
      missing += 1;
      bag.useBait(null);
    }
    if (!bag.useBobber(set.bobber).ok) missing += 1;
    for (const charm of bag.gear.worn) bag.wearCharm(charm, false, host.level);
    for (const charm of set.charms) {
      if (!bag.wearCharm(charm, true, host.level).ok) missing += 1;
    }
    const player = this.room.player(seat.id);
    if (player) player.bobber = bag.gear.bobber;
    this.needs.saveGear(seat);
    this.needs.sendBag(seat);
    this.needs.sendBook(seat);
    this.tell(seat, { type: 'taken', drawer, missing });
    return undefined;
  }

  /** Which rod the one that borrows is shown. */
  private lend(seat: Seat, rodId: string | null): TackleProblem | undefined {
    if (!seat.host.idle) return 'busy';
    const rod = this.room.content.rods.find(({ id }) => id === rodId);
    if (rodId !== null && (!rod || !seat.bag.owns(rod.id) || !isLendable(rod))) return 'rod';
    const { set } = this.of(seat.id);
    if (rod) set.lent = rod.id;
    else delete set.lent;
    this.saveSet(seat);
    seat.host.showKept();
    this.needs.sendBook(seat);
    return undefined;
  }

  /** Which flower sits on the rod that takes one. */
  private plant(seat: Seat, flower: string | null): TackleProblem | undefined {
    if (!seat.host.idle) return 'busy';
    const rod = this.room.content.rods.find(({ gives }) => gives?.heads);
    if (!rod || !seat.bag.owns(rod.id)) return 'rod';
    const open = headsFor(rod, (fishId) => seat.book.has(fishId));
    if (flower !== null && !open.some((head) => head.flower === flower)) return 'flower';
    const { set } = this.of(seat.id);
    if (flower) set.head = flower;
    else delete set.head;
    this.saveSet(seat);
    this.show(seat);
    this.needs.sendBook(seat);
    return undefined;
  }

  // ------------------------------------------------------------------ saving

  private saveSet(seat: Seat): void {
    const record = { ...newQuest(TACKLE_RECORD), found: writeTackle(this.of(seat.id).set) };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  private saveJobs(seat: Seat): void {
    const record = { ...newQuest(JOBS_RECORD), found: writeJobs(this.of(seat.id).jobs) };
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  private tell(seat: Seat, message: TackleMessage): void {
    this.room.send(seat, ROOM.tackle, message);
  }
}
