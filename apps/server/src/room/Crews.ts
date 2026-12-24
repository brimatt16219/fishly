import type { Crew, CrewId, Quest } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  anHour,
  type Barrow,
  type CrewMessage,
  type CrewProblem,
  type CrewRanks,
  type CrewRequest,
  type CrewState,
  type CrewView,
  crewPay,
  crewRank,
  crewRecord,
  dayOf,
  fillJobs,
  HAGGLE_RECORD,
  type Haggled,
  hasWork,
  isBargain,
  layOut,
  makeOffer,
  purseWords,
  type QuestMessage,
  type QuestRecord,
  ROOM,
  readBarrow,
  readCrewRecord,
  readCrewRequest,
  soldOff,
  swapsLeft,
  type Thing,
  turnAway,
  viewOf,
  visitAt,
  writeBarrow,
  writeCrewRecord,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** What the room does for it. */
export interface CrewsWorld {
  seed: () => number;
  /** Milliseconds since 1970: a barrow and a day go by the calendar. */
  now: () => number;
  /** Which of the week's bands pays a player: the farthest place they fish in. */
  band: (seat: Seat) => number;
  /** Everything a player has just come to have earned, given but not yet saved or told. */
  earned: (seat: Seat) => Thing[];
  tellEarned: (seat: Seat, things: readonly Thing[]) => void;
  tellQuest: (seat: Seat, message: QuestMessage) => void;
  /** A job was taken: whatever it asks for may be so where they stand. */
  took: (seat: Seat) => void;
  sendQuests: (seat: Seat) => void;
}

interface Member {
  states: Map<CrewId, CrewState>;
  barrow?: Barrow;
  bargains: number;
  /** Until when the Purser stays, by the calendar, when he was asked along. */
  parrotUntil: number;
  /** What the page was last told of him. */
  parrotTold?: string;
}

const pickOne = (lines: readonly string[], seed: number): string =>
  lines[Math.abs(seed) % Math.max(1, lines.length)] ?? '';

/**
 * The three crews of Lashings, Jethro's barrow and the Purser on a shoulder
 * (`packages/shared/src/crews.ts`, `haggle.ts`). Trust and what lies open are kept as a
 * record among a player's quests, and the jobs in hand as quests like any other, so what
 * the player does moves them on by itself. A job is paid with the record whose count of
 * trust grows, so never twice.
 */
export class Crews {
  private readonly room: Around;
  private readonly world: CrewsWorld;
  private readonly members = new Map<string, Member>();

  constructor(room: Around, world: CrewsWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules() {
    return this.room.content.crews;
  }

  private crewOf(id: CrewId): Crew {
    const crew = this.rules.crews.find((one) => one.id === id);
    if (!crew) throw new Error(`The game data has no crew ${id}`);
    return crew;
  }

  private readonly isJob = (id: string): boolean =>
    this.rules.jobs.some(({ quest }) => quest.id === id);

  // ---------------------------------------------------------------- coming and going

  arrived(seat: Seat, saved: readonly QuestRecord[] = []): void {
    const recordOf = (id: string) => saved.find(({ quest }) => quest === id);
    const states = new Map(
      this.rules.crews.map(
        ({ id }) => [id, readCrewRecord(recordOf(crewRecord(id)), this.isJob)] as const,
      ),
    );
    const { haggle } = this.room.content;
    this.members.set(seat.id, {
      states,
      ...readBarrow(recordOf(HAGGLE_RECORD), haggle),
      parrotUntil: 0,
    });
    this.tidy(seat, states);
    this.tell(seat);
    this.tellParrot(seat);
  }

  /** What is in hand and what the crews know of agree, also after a server that stopped between two writes. */
  private tidy(seat: Seat, states: Map<CrewId, CrewState>): void {
    const known = new Set<string>();
    for (const [id, state] of states) {
      const open = state.open.map((job) => ({
        ...job,
        taken: job.taken && seat.quests.hasJob(job.id),
      }));
      states.set(id, { ...state, open });
      for (const { id: job, taken } of open) if (taken) known.add(job);
    }
    for (const job of seat.quests.jobs) if (!known.has(job)) this.drop(seat, job);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const own = this.members.get(seat.id);
    if (own) delete own.parrotTold;
    this.tell(seat);
    this.tellParrot(seat);
  }

  left(seat: Seat): void {
    this.members.delete(seat.id);
  }

  // ---------------------------------------------------------------- how things stand

  ranks(seat: Seat): CrewRanks {
    const states = this.members.get(seat.id)?.states;
    return Object.fromEntries(
      this.rules.crews.map((crew) => [crew.id, crewRank(crew, states?.get(crew.id)?.trust ?? 0)]),
    );
  }

  bargains(seat: Seat): number {
    return this.members.get(seat.id)?.bargains ?? 0;
  }

  /** The crew whose flag flies on a player's boats. */
  flag(seat: Seat): CrewId | undefined {
    const states = this.members.get(seat.id)?.states ?? new Map<CrewId, CrewState>();
    return [...states].find(([, { flies }]) => flies)?.[0];
  }

  private view(seat: Seat, crew: Crew, state: CrewState): CrewView {
    const { rules } = this;
    const { week } = this.room.content;
    const hour = anHour(week, state.open.length > 0 ? this.world.band(seat) : 0);
    return {
      crew: crew.id,
      trust: state.trust,
      isOpen: hasWork(crew, this.ranks(seat), rules.crews),
      jobs: state.open.flatMap((job) => {
        const known = rules.jobs.find(({ quest }) => quest.id === job.id);
        return known ? [{ ...job, ...crewPay(known, rules, hour) }] : [];
      }),
      swapsLeft: swapsLeft(rules, state, dayOf(this.world.now())),
      flies: state.flies,
    };
  }

  private send(seat: Seat, message: CrewMessage): void {
    this.room.send(seat, ROOM.crews, message);
  }

  private tell(seat: Seat): void {
    const own = this.members.get(seat.id);
    if (!own) return;
    const crews = this.rules.crews.flatMap((crew) => {
      const state = own.states.get(crew.id);
      return state ? [this.view(seat, crew, state)] : [];
    });
    this.send(seat, { type: 'crews', crews, bargains: own.bargains });
  }

  private keep(seat: Seat, own: Member, crew: CrewId, state: CrewState): void {
    own.states.set(crew, state);
    const record = writeCrewRecord(crew, state);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  private drop(seat: Seat, job: string): void {
    seat.quests.dropJob(job);
    this.room.write(seat, (store, who) => store.dropQuest(who, job));
  }

  // ---------------------------------------------------------------- what players ask

  receive(seat: Seat, raw: unknown): void {
    const request = readCrewRequest(raw);
    const own = this.members.get(seat.id);
    if (!request || !own) return;
    const problem = this.room.isTrading(seat) ? 'trading' : this.handle(seat, own, request);
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, own: Member, request: CrewRequest): CrewProblem | undefined {
    switch (request.type) {
      case 'look':
      case 'take':
      case 'swap':
        return this.work(seat, own, request);
      case 'fly':
        return this.fly(seat, own, request.crew);
      case 'barrow':
      case 'offer':
      case 'buy':
      case 'leave':
        return this.haggle(seat, own, request);
      case 'parrot':
        return this.askParrot(seat, own, request.comes);
    }
  }

  private work(
    seat: Seat,
    own: Member,
    request: Extract<CrewRequest, { type: 'look' | 'take' | 'swap' }>,
  ): CrewProblem | undefined {
    const crew = this.crewOf(request.crew);
    const state = own.states.get(crew.id);
    if (!state) return 'unknown';
    const { board, captain } = crew;
    const isBy =
      this.room.standsBy(seat, captain) ||
      (board !== undefined && this.room.stands(seat, board, board.reach));
    if (!isBy) return 'away';
    if (!hasWork(crew, this.ranks(seat), this.rules.crews)) return 'shut';
    if (request.type === 'look') {
      const open = this.fill(seat, crew, state);
      if (open.length > state.open.length) this.keep(seat, own, crew.id, { ...state, open });
      this.tell(seat);
      return undefined;
    }
    const { job } = request;
    const at = state.open.find(({ id }) => id === job);
    if (!at) return 'unknown';
    if (request.type === 'take') {
      const quest = this.rules.jobs.find((one) => one.quest.id === job)?.quest;
      if (!quest || at.taken) return 'unknown';
      const record = seat.quests.startJob(quest);
      this.room.write(seat, (store, who) => store.setQuest(who, record));
      this.mark(seat, own, crew.id, job, true);
      this.tell(seat);
      this.world.took(seat);
      return undefined;
    }
    const today = dayOf(this.world.now());
    if (swapsLeft(this.rules, state, today) === 0) return 'swaps';
    const rest = { ...state, open: state.open.filter(({ id }) => id !== job) };
    const open = this.fill(seat, crew, rest, [job]);
    if (open.length < state.open.length) return 'none';
    if (at.taken) this.drop(seat, job);
    const used = state.swapped.day === today ? state.swapped.count : 0;
    this.keep(seat, own, crew.id, { ...state, open, swapped: { day: today, count: used + 1 } });
    this.tell(seat);
    if (at.taken) this.world.sendQuests(seat);
    return undefined;
  }

  private fill(seat: Seat, crew: Crew, state: CrewState, without: readonly string[] = []) {
    const who = { level: seat.host.level, hasBoat: seat.bag.ownsBoat, visited: seat.visited };
    return fillJobs(this.rules, crew, state, who, this.world.seed(), without);
  }

  private mark(seat: Seat, own: Member, crew: CrewId, job: string, taken: boolean): void {
    const state = own.states.get(crew);
    if (!state) return;
    const open = state.open.map((one) => (one.id === job ? { ...one, taken } : one));
    this.keep(seat, own, crew, { ...state, open });
  }

  /** A job was given up in the quest book: it lies open again. */
  gaveUp(seat: Seat, job: string): void {
    const own = this.members.get(seat.id);
    const crew = this.rules.jobs.find(({ quest }) => quest.id === job)?.crew;
    if (!own || !crew) return;
    this.mark(seat, own, crew, job, false);
    this.tell(seat);
  }

  /** A job is done, wherever that was: it is paid at once, trust grows, and another lies in its place. */
  finished(seat: Seat, { id }: Quest, given: readonly string[]): void {
    const own = this.members.get(seat.id);
    const job = this.rules.jobs.find(({ quest }) => quest.id === id);
    const before = job && own?.states.get(job.crew);
    if (!own || !job || !before) return;
    const crew = this.crewOf(job.crew);
    const { band } = this.world;
    const { coins, xp } = crewPay(job, this.rules, anHour(this.room.content.week, band(seat)));
    const grown: CrewState = {
      ...before,
      trust: before.trust + job.trust,
      open: before.open.filter((one) => one.id !== id),
    };
    const state = { ...grown, open: this.fill(seat, crew, grown, [id]) };
    own.states.set(crew.id, state);
    seat.quests.dropJob(id);
    const paid = seat.bag.paid({ coins });
    // By the rank they have now.
    const things = this.world.earned(seat);
    const record = writeCrewRecord(crew.id, state);
    this.room.write(seat, async (store, who) => {
      await store.setQuest(who, record, {
        given,
        pay: { ...paid, xp },
        things,
        counted: true,
      });
      await store.dropQuest(who, id);
    });
    const [was, rank] = [crewRank(crew, before.trust), crewRank(crew, state.trust)];
    // The person who was told waits for this one.
    this.world.tellQuest(seat, { type: 'done', quest: id, coins, xp });
    this.send(seat, {
      type: 'done',
      crew: crew.id,
      job: id,
      coins,
      xp,
      trust: job.trust,
      ...(rank > was && { rank }),
    });
    seat.host.gainXp(xp);
    this.world.tellEarned(seat, things);
    this.room.bagChanged(seat);
    this.tell(seat);
  }

  // ---------------------------------------------------------------- the flag

  private fly(seat: Seat, own: Member, id: CrewId | null): CrewProblem | undefined {
    if (id !== null) {
      const { ranks } = this.crewOf(id);
      const from = ranks.findIndex(({ gift }) => gift?.is === 'flag') + 1;
      if (from === 0 || (this.ranks(seat)[id] ?? 0) < from) return 'rank';
    }
    for (const [crew, state] of [...own.states]) {
      const flies = crew === id;
      if (state.flies !== flies) this.keep(seat, own, crew, { ...state, flies });
    }
    this.room.showFlag(seat);
    this.tell(seat);
    return undefined;
  }

  // ---------------------------------------------------------------- the barrow

  private haggle(
    seat: Seat,
    own: Member,
    request: Extract<CrewRequest, { type: 'barrow' | 'offer' | 'buy' | 'leave' }>,
  ): CrewProblem | undefined {
    const { haggle: rules } = this.room.content;
    if (!this.room.standsBy(seat, rules.seller)) return 'away';
    const { visit, secondsLeft } = visitAt(rules, this.world.now());
    const { level } = seat.host;
    if (own.barrow?.visit !== visit) {
      // Laid out once, and saved before he has said a word.
      own.barrow = layOut(rules, { level, coins: seat.bag.coins }, visit, this.world.seed());
      this.keepBarrow(seat, own);
    }
    const { barrow } = own;
    const show = (says?: string, sold?: { ware: string; steal: boolean }): undefined => {
      this.send(seat, {
        type: 'barrow',
        barrow: viewOf(own.barrow ?? barrow, secondsLeft),
        ...(says && { says }),
        ...(sold && { sold }),
      });
    };
    if (request.type === 'barrow') {
      return show(
        barrow.patience > 0
          ? purseWords(rules, barrow, seat.bag.coins)
          : pickOne(rules.offended, visit),
      );
    }
    if (barrow.patience <= 0) return 'covered';
    const one = barrow.wares.find(({ ware }) => ware === request.ware);
    if (!one) return 'unknown';
    if (one.sold) return 'gone';
    if (request.type === 'leave') {
      const called = turnAway(rules, barrow, one);
      if (!called) return show(rules.leaves.lets);
      own.barrow = called;
      this.keepBarrow(seat, own);
      return show(pickOne(rules.leaves.calls, this.world.seed()));
    }
    // What they answered to is not what he says now.
    if (request.price !== one.price) return 'changed';
    if (request.type === 'buy') return this.sell(seat, own, barrow, one, one.price, show);
    const offer = rules.offers.find(({ id }) => id === request.offer);
    if (!offer) return 'unknown';
    const came = makeOffer(rules, barrow, one, offer);
    if (came.is === 'sold') return this.sell(seat, own, barrow, one, came.price, show);
    own.barrow = came.barrow;
    this.keepBarrow(seat, own);
    const lines = came.is === 'covered' ? rules.offended : offer.answers;
    return show(pickOne(lines, this.world.seed()));
  }

  private keepBarrow(seat: Seat, own: Member): void {
    const record = writeBarrow(own.barrow, own.bargains);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
  }

  /** Hands are shaken. The coins go and the thing comes in one write with the barrow it is gone from. */
  private sell(
    seat: Seat,
    own: Member,
    barrow: Barrow,
    one: Haggled,
    price: number,
    show: (says?: string, sold?: { ware: string; steal: boolean }) => undefined,
  ): CrewProblem | undefined {
    const { haggle: rules } = this.room.content;
    const { bag } = seat;
    const good = rules.goods.find(({ id }) => id === one.ware);
    if (!good) return 'unknown';
    const { kind, id, count } = good.gives;
    if ((kind === 'bait' ? bag.roomForBait(id) : bag.roomForPart(id)) < count) return 'full';
    if (!bag.spend(price)) return 'coins';
    const steal = isBargain(rules, one, price);
    own.barrow = soldOff(barrow, one);
    if (steal) own.bargains++;
    const stock = kind === 'stock' ? bag.pouch.add({ [id]: count }) : {};
    const bait = kind === 'bait' ? bag.paid({ coins: 0, bait: { id, count } }).bait : undefined;
    const things = steal ? this.world.earned(seat) : [];
    const record = writeBarrow(own.barrow, own.bargains);
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, { price, pay: { coins: 0, xp: 0, bait, stock }, things }),
    );
    const { sold } = rules;
    const isDear = price >= good.worth * rules.opens.first;
    const lines = steal ? sold.steal : isDear ? sold.dear : sold.fair;
    show(pickOne(lines, this.world.seed()), { ware: one.ware, steal });
    this.world.tellEarned(seat, things);
    this.room.bagChanged(seat);
    this.tell(seat);
    return undefined;
  }

  // ---------------------------------------------------------------- the parrot

  /** Whether the Purser is on a player's shoulder, and for how many seconds more if that ends by itself. */
  private parrot(seat: Seat): { along: boolean; left?: number } {
    const { parrot } = this.room.content;
    const at = seat.quests.stepOf(parrot.quest)?.record.step ?? -1;
    if (at >= parrot.from && at < parrot.to) return { along: true };
    const left = (this.members.get(seat.id)?.parrotUntil ?? 0) - this.world.now();
    return left > 0 ? { along: true, left: Math.ceil(left / 1000) } : { along: false };
  }

  private askParrot(seat: Seat, own: Member, comes: boolean): CrewProblem | undefined {
    const { parrot } = this.room.content;
    if (!seat.quests.done.includes(parrot.quest)) return 'unknown';
    if (comes && !this.room.standsBy(seat, parrot.person)) return 'away';
    own.parrotUntil = comes ? this.world.now() + parrot.stays * 60_000 : 0;
    this.tellParrot(seat);
    return undefined;
  }

  /** Once a second: his time may be up, or a step of his tale come to. */
  tick(seat: Seat): void {
    this.tellParrot(seat);
  }

  private tellParrot(seat: Seat): void {
    const own = this.members.get(seat.id);
    if (!own) return;
    const parrot = this.parrot(seat);
    const player = this.room.player(seat.id);
    const rider = parrot.along ? this.room.content.parrot.person : '';
    if (player && player.rider !== rider) player.rider = rider;
    const word = `${parrot.along} ${own.parrotUntil}`;
    if (word === own.parrotTold) return;
    own.parrotTold = word;
    this.send(seat, { type: 'parrot', ...parrot });
  }

  // ---------------------------------------------------------------- development

  /** Development: puts a player at so much trust with a crew. */
  trust(seat: Seat, crew: CrewId, trust: number): void {
    const own = this.members.get(seat.id);
    if (!own) return;
    for (const { id, taken } of own.states.get(crew)?.open ?? []) if (taken) this.drop(seat, id);
    const state = own.states.get(crew);
    if (state) this.keep(seat, own, crew, { ...state, trust, open: [] });
    this.tell(seat);
    this.world.sendQuests(seat);
  }

  /** Development: the next barrow, and he has forgotten everything. */
  nextBarrow(seat: Seat): void {
    const own = this.members.get(seat.id);
    if (own) delete own.barrow;
  }
}

/** What a player has with the crews, from what is saved, before there is a seat for them. */
export function crewDeeds(
  { crews, haggle }: Pick<Content, 'crews' | 'haggle'>,
  saved: readonly QuestRecord[] = [],
): { crews: CrewRanks; bargains: number } {
  const recordOf = (id: string) => saved.find(({ quest }) => quest === id);
  return {
    crews: Object.fromEntries(
      crews.crews.map((crew) => [
        crew.id,
        crewRank(crew, recordOf(crewRecord(crew.id))?.count ?? 0),
      ]),
    ),
    bargains: readBarrow(recordOf(HAGGLE_RECORD), haggle).bargains,
  };
}
