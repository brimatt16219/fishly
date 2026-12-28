import { type JobNeed, MOTHS, type Town, type TownId } from '@fishly/content';
import {
  averageGrams,
  boardOf,
  dayOf,
  dealFavours,
  FAVOUR,
  favoursDue,
  fishToShow,
  type HungJob,
  type Job,
  type JobEvent,
  type JobFacts,
  type JobId,
  type JobMessage,
  type JobPlayer,
  type JobProblem,
  type JobRequest,
  jobAfter,
  jobKey,
  jobLacks,
  ROOM,
  readJobRequest,
  saleValue,
  tagOf,
} from '@fishly/shared';
import { dropJob, keepFavours, moveJob, payJob, type SavedJobs, takeJob } from '../db/jobs.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from a board, in metres. */
const REACH_SLACK = 0.5;

interface Own {
  /** In hand, and favours, by `jobKey`. */
  open: Map<string, Job>;
  paid: Set<string>;
  dealt: number | undefined;
  /** What stood when favours were last looked for, so that nobody looks again before that changes. */
  looked?: string;
}

/**
 * Everybody's jobs from the boards of the large towns, and the favours that wait for
 * them. What hangs there is worked out from the day; this keeps who has what in
 * hand, counts what the room sees them do, and pays.
 */
export class Jobs {
  private readonly room: Around;
  private readonly seed: () => number;
  private readonly now: () => number;
  /** A job was done and paid. */
  private readonly paid: (seat: Seat) => void;
  private readonly own = new Map<string, Own>();
  private readonly boards = new Map<TownId, { day: number; jobs: Job[] }>();
  private readonly facts: JobFacts;

  constructor(
    room: Around,
    seed: () => number,
    paid: (seat: Seat) => void,
    now: () => number = Date.now,
  ) {
    this.paid = paid;
    this.room = room;
    this.seed = seed;
    this.now = now;
    const { jobs, towns, townsfolk, fish, rules } = room.content;
    this.facts = {
      jobs,
      towns,
      people: townsfolk.people,
      worth: (id) => {
        const species = fish.find((one) => one.id === id);
        return species ? saleValue(species.pricePerKg, averageGrams(species, rules), rules) : 0;
      },
    };
  }

  private get today(): number {
    return dayOf(this.now());
  }

  arrived(seat: Seat, saved?: SavedJobs): void {
    this.own.set(seat.id, {
      open: new Map((saved?.open ?? []).map((job) => [jobKey(job), job])),
      paid: new Set((saved?.paid ?? []).map(jobKey)),
      dealt: saved?.dealt,
    });
    this.deal(seat);
    this.greet(seat);
  }

  gone(seat: Seat): void {
    this.own.delete(seat.id);
  }

  /** Tells a page what is in hand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const open = [...(this.own.get(seat.id)?.open.values() ?? [])];
    // The oldest first. A tag that has left the game is shown to nobody, and holds no hand.
    const known = open
      .filter((job) => tagOf(this.facts.jobs, job))
      .sort((a, b) => a.day - b.day || a.slot - b.slot);
    this.tell(seat, {
      type: 'mine',
      jobs: known.filter(({ town }) => town !== FAVOUR),
      favours: known.filter(({ town }) => town === FAVOUR),
    });
  }

  /** Once a second: a new day may have come, or somebody else been met. */
  deal(seat: Seat): void {
    const own = this.own.get(seat.id);
    const { jobs } = this.facts;
    if (!own || seat.host.level < jobs.level) return;
    const { today } = this;
    const met = seat.quests.people;
    const waiting = [...own.open.values()].filter(({ town }) => town === FAVOUR);
    const stands = `${today} ${met.size} ${waiting.length} ${own.dealt}`;
    if (own.looked === stands) return;
    own.looked = stands;
    // A clock set back never deals a day again.
    const sets = favoursDue(jobs.favours, { today, last: own.dealt, waiting: waiting.length });
    if (sets === 0) return;
    const dealt = dealFavours(this.facts, { met, waiting }, { today, sets }, this.seed());
    if (dealt.length === 0) return;
    own.dealt = today;
    for (const job of dealt) own.open.set(jobKey(job), job);
    this.room.write(seat, (store, who) => keepFavours(store.db, who, dealt));
    this.greet(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readJobRequest(
      raw,
      this.facts.towns.map(({ id }) => id),
    );
    const own = this.own.get(seat.id);
    if (!request || !own) return;
    const problem = this.handle(seat, own, request);
    if (problem) this.tell(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, own: Own, request: JobRequest): JobProblem | undefined {
    if (request.type === 'drop') return this.drop(seat, own, request);
    const town = this.facts.towns.find(({ id }) => id === request.at);
    if (!town) return 'unknown';
    if (!this.room.stands(seat, town.board, town.board.reach + REACH_SLACK)) return 'away';
    if (request.type === 'look') {
      this.show(seat, town);
      return undefined;
    }
    if (this.room.isTrading(seat)) return 'trading';
    if (seat.host.level < this.facts.jobs.level) return 'level';
    const problem =
      request.type === 'take'
        ? this.take(seat, own, town, request)
        : this.hand(seat, own, town, request);
    // Whatever came of it, the page sees the board as it is.
    this.show(seat, town);
    return problem;
  }

  private hung(town: Town): Job[] {
    const { today } = this;
    const known = this.boards.get(town.id);
    if (known?.day === today) return known.jobs;
    const jobs = boardOf(this.facts, town, today);
    this.boards.set(town.id, { day: today, jobs });
    return jobs;
  }

  private player(seat: Seat): JobPlayer {
    const { bag, host, quests, visited } = seat;
    const { traps, nets, hazards } = this.room.content;
    const cold = hazards.gear.filter(({ against }) => against === 'cold');
    const hasSuit = (least: number): boolean =>
      hazards.gear.some(
        ({ id, against, grade }) =>
          against === 'depth' && grade >= least && bag.ownsMade('key', id),
      );
    const has: Record<JobNeed, boolean> = {
      boat: bag.ownsBoat,
      trap: traps.kinds.some(({ id }) => bag.ownsMade('trap', id)),
      net: nets.kinds.some(({ id }) => bag.ownsMade('net', id)),
      'moth-net': [...quests.taken].some(({ quest }) => quest === MOTHS.quest),
      warm: cold.some(({ id }) => bag.ownsMade('key', id)),
      heatproof: bag.hasHeatproof,
      oilskins: hazards.gear.some(
        ({ id, against }) => against === 'storm' && bag.ownsMade('key', id),
      ),
      suit: hasSuit(1),
      brass: hasSuit(2),
      pressure: hasSuit(3),
    };
    return {
      level: host.level,
      has: new Set((Object.keys(has) as JobNeed[]).filter((need) => has[need])),
      visited: new Set(visited),
    };
  }

  private show(seat: Seat, town: Town): void {
    const own = this.own.get(seat.id);
    if (!own) return;
    const who = this.player(seat);
    const jobs = this.hung(town).map((job): HungJob => {
      const tag = tagOf(this.facts.jobs, job);
      const lacks = tag && jobLacks(tag, job.about, who);
      const key = jobKey(job);
      const state = own.open.has(key) ? 'taken' : own.paid.has(key) ? 'paid' : undefined;
      return { ...job, ...(lacks && { lacks }), ...(state && { state }) };
    });
    this.tell(seat, { type: 'board', at: town.id, jobs });
  }

  private inHand(own: Own): number {
    return [...own.open.values()].filter(
      (job) => job.town !== FAVOUR && tagOf(this.facts.jobs, job),
    ).length;
  }

  private take(
    seat: Seat,
    own: Own,
    town: Town,
    { day, slot }: { day: number; slot: number },
  ): JobProblem | undefined {
    const job = this.hung(town).find((one) => one.slot === slot);
    const tag = job && tagOf(this.facts.jobs, job);
    if (!job || !tag || day !== job.day) return 'gone';
    const key = jobKey(job);
    if (own.open.has(key) || own.paid.has(key)) return 'gone';
    if (this.inHand(own) >= this.facts.jobs.hands) return 'hands';
    if (jobLacks(tag, job.about, this.player(seat))) return 'lacks';
    const taken = { ...job };
    own.open.set(key, taken);
    this.room.write(seat, (store, who) => takeJob(store.db, who, { ...taken }));
    this.greet(seat);
    return undefined;
  }

  private drop(seat: Seat, own: Own, { town, day, slot }: JobId): JobProblem | undefined {
    const id = { town, day, slot };
    const key = jobKey(id);
    if (!own.open.delete(key)) return 'gone';
    if (town === FAVOUR) own.paid.add(key);
    this.room.write(seat, (store, who) => dropJob(store.db, who, id));
    this.greet(seat);
    return undefined;
  }

  /** Hands one in at a board: what was done, a fish, or a parcel. */
  private hand(seat: Seat, own: Own, at: Town, id: JobId): JobProblem | undefined {
    const job = own.open.get(jobKey(id));
    const tag = job && tagOf(this.facts.jobs, job);
    if (!job || !tag || job.town === FAVOUR) return 'gone';
    if (this.room.isTrading(seat)) return 'trading';
    const { ask } = tag;
    if (ask.by === 'carry') return job.about === at.id ? this.pay(seat, own, job) : 'town';
    if (ask.by === 'bring') {
      const given = seat.bag.toGive(job.about ?? '').slice(0, job.goal);
      if (given.length < job.goal) return 'fish';
      const ids = given.map(({ id: item }) => item);
      seat.bag.handOver(ids);
      return this.pay(seat, own, job, ids);
    }
    if (ask.by === 'show') {
      // One that somebody else caught is no news of this player's.
      const caught = seat.bag.carried.filter(({ catcher }) => catcher === undefined);
      return fishToShow(ask, caught, this.room.content) ? this.pay(seat, own, job) : 'fish';
    }
    return job.count >= job.goal ? this.pay(seat, own, job) : 'yet';
  }

  private pay(seat: Seat, own: Own, job: Job, given: readonly string[] = []): undefined {
    const key = jobKey(job);
    own.open.delete(key);
    own.paid.add(key);
    const done = { ...job, count: job.goal };
    const { coins, xp } = done;
    seat.bag.paid({ coins });
    this.room.write(seat, (store, who) => payJob(store.db, who, done, { coins, xp }, given));
    seat.host.gainXp(xp);
    this.tell(seat, { type: 'done', job: done });
    this.paid(seat);
    this.greet(seat);
    this.room.bagChanged(seat);
    return undefined;
  }

  /** Something a player did, which may move what they have in hand on. A favour that is done is paid at once. */
  happened(seat: Seat, event: JobEvent): void {
    const own = this.own.get(seat.id);
    if (!own || own.open.size === 0) return;
    const { fish, rarities, townsfolk } = this.room.content;
    const rules = { fish, rarities, people: townsfolk.people };
    let moved = false;
    for (const [key, job] of own.open) {
      const tag = tagOf(this.facts.jobs, job);
      const count = tag && jobAfter(tag, job, event, rules);
      if (count === undefined) continue;
      const next = { ...job, count };
      // What is paid waits until a trade is over: it can be done again then.
      if (job.town === FAVOUR && count >= job.goal) {
        if (!this.room.isTrading(seat)) this.pay(seat, own, next);
        continue;
      }
      own.open.set(key, next);
      this.room.write(seat, (store, who) => moveJob(store.db, who, next));
      if (count >= job.goal) this.tell(seat, { type: 'ready', job: next });
      moved = true;
    }
    if (moved) this.greet(seat);
  }

  /** Development tools: all that is in hand is done, but for what is handed over. */
  finish(seat: Seat): void {
    const own = this.own.get(seat.id);
    for (const [key, job] of own?.open ?? []) own?.open.set(key, { ...job, count: job.goal });
    this.greet(seat);
  }

  private tell(seat: Seat, message: JobMessage): void {
    this.room.send(seat, ROOM.jobs, message);
  }
}
