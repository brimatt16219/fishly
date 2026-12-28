import type { Festival, MarketWare } from '@fishly/content';
import {
  calendarDay,
  type FestivalMessage,
  type FestivalNow,
  type FestivalProblem,
  festivalAt,
  festivalFish,
  festivalRecord,
  isDue,
  loadsNeeded,
  type MarketProblem,
  newQuest,
  type QuestRecord,
  ROOM,
  readFestivalRequest,
  readTaken,
  type TogetherView,
  whyNotSold,
} from '@fishly/shared';
import type { Around } from './around.ts';
import { FestivalDeeds } from './FestivalDeeds.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than the page the room lets a player reach, in metres. */
const SLACK = 0.5;

/** What is asked of the room besides what everything in it may ask. */
export interface FestivalsRoom {
  /** Milliseconds since 1970, or another day for looking at one. */
  clock(): number;
  /** Seconds on a clock that only goes forward. */
  now(): number;
  /** Sells it in turn with the player's other deeds: the database has the last word. */
  sell(
    seat: Seat,
    ware: MarketWare,
    check: () => MarketProblem | undefined,
    done: () => void,
    refused: (why: MarketProblem) => void,
  ): void;
  /** Clothes changed, which no other list tells of. */
  tellWorn(seat: Seat): void;
  /** The dress was laid out or taken away: whoever stands where they cannot is moved. Says whether all could be. */
  changed(): boolean;
}

/** What a player's record has: days of help over all years, and the last of them. */
interface Helped {
  days: number;
  last: string;
}

interface Castle {
  loads: number;
  needs: number;
  /** Who had a hand in it, by who they are: leaving changes nothing. */
  helpers: Set<string>;
  /** Until when a finished one stands, by the room's clock. */
  until?: number;
}

/**
 * The festivals (`packages/content/src/festivals.ts`), which begin and end by the
 * calendar alone. While one is on, its fish bite in the waters of the town, its stall
 * sells, and everybody in the sea builds one thing together out of what they land. Days
 * of help are kept as a quest without an end, so each is paid once; what is carried, and
 * what is built, belong to this sea and are gone with it.
 */
export class Festivals {
  private readonly room: Around;
  private readonly host: FestivalsRoom;
  private on: FestivalNow | undefined;
  private castle: Castle | undefined;
  private readonly deeds: FestivalDeeds;
  private readonly kept = new Map<string, Map<string, Helped>>();
  /** Loads each player carries, by who they are. */
  private carried = new Map<string, number>();
  /** Those who left before what they helped with was done, and are thanked when they are back. */
  private readonly owed = new Set<string>();
  /** Somebody still stands where the dress is, with a fish on. */
  private unsettled = false;

  constructor(room: Around, host: FestivalsRoom) {
    this.room = room;
    this.host = host;
    this.deeds = new FestivalDeeds(room, {
      clock: () => host.clock(),
      tell: (seat, message) => this.tell(seat, message),
      slack: SLACK,
    });
  }

  /** The one that is on, by its id, for what stands in the way. */
  get id(): string | undefined {
    return this.on?.festival.id;
  }

  private look(): FestivalNow | undefined {
    return festivalAt(this.room.content.festivals, this.host.clock());
  }

  /** Before anybody is in the room. */
  open(): void {
    this.on = this.look();
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const records = new Map<string, Helped>();
    for (const { id } of this.room.content.festivals) {
      const saved = quests.find(({ quest }) => quest === festivalRecord(id));
      const { count, day } = readTaken(saved?.count ?? 0, saved?.found ?? []);
      records.set(id, { days: count, last: day });
    }
    this.kept.set(seat.id, records);
    this.deeds.arrived(seat, quests);
    this.greet(seat);
    if (this.owed.delete(this.who(seat))) this.thank(seat, 0);
  }

  /** Tells a page all of it, on joining and after a dropped connection. */
  greet(seat: Seat): void {
    this.tell(seat, { type: 'time', now: this.host.clock() });
    this.show(seat);
    this.deeds.show(seat, this.on);
  }

  left(seat: Seat): void {
    this.kept.delete(seat.id);
    this.deeds.left(seat);
  }

  /** The day was changed, for looking at one. */
  moved(): void {
    const before = this.id;
    this.tick();
    if (this.id !== before) return;
    for (const seat of this.room.seats()) this.greet(seat);
  }

  /** Once a second. */
  tick(): void {
    const before = this.id;
    this.on = this.look();
    if (this.id !== before) {
      this.castle = undefined;
      this.carried = new Map();
      this.owed.clear();
      this.unsettled = true;
      // A page works out the same by itself; this is for one whose clock is wrong.
      for (const seat of this.room.seats()) this.greet(seat);
    }
    if (this.unsettled) this.unsettled = !this.host.changed();
    if (!this.on) return;
    const castle = this.ours();
    const now = this.host.now();
    if (castle.until !== undefined) {
      if (now < castle.until) return;
      this.castle = undefined;
      this.showAll();
      return;
    }
    // Fewer players than when it was begun: they need not build for those who left.
    const needs = loadsNeeded(this.on.festival.together, [...this.room.seats()].length);
    if (needs >= castle.needs) return;
    castle.needs = needs;
    if (castle.loads >= needs) this.finish(this.on.festival, castle);
    else this.showAll();
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readFestivalRequest(raw);
    if (!request || !this.kept.has(seat.id)) return;
    if (this.room.isTrading(seat)) this.refuse(seat, 'trading');
    else if (request.type === 'buy') this.buy(seat, request.ware);
    else {
      const problem =
        request.type === 'build'
          ? this.build(seat)
          : this.deeds.do(seat, this.on, request.id, request.times);
      if (problem) this.refuse(seat, problem);
    }
  }

  /** The fish that bite in a water because of the festival. */
  visitors(water: { area: string; habitat: string }): string[] {
    return festivalFish(this.on, water);
  }

  // ------------------------------------------------------------ what is built together

  /** A fish was landed in some water: in the waters of the festival it brings a load up with it. */
  landed(seat: Seat, area: string | undefined): void {
    if (!this.on || area !== this.on.festival.area) return;
    const { carries } = this.on.festival.together;
    const mine = this.carried.get(this.who(seat)) ?? 0;
    if (mine >= carries) return;
    this.carried.set(this.who(seat), mine + 1);
    this.tell(seat, { type: 'sand', mine: mine + 1 });
  }

  private build(seat: Seat): FestivalProblem | undefined {
    if (!this.on) return 'over';
    const { festival } = this.on;
    const { together } = festival;
    if (!this.room.stands(seat, together, together.reach + SLACK)) return 'away';
    const castle = this.ours();
    if (castle.until !== undefined) return 'stands';
    const who = this.who(seat);
    const mine = this.carried.get(who) ?? 0;
    if (mine <= 0) return 'sand';
    // What is not needed any more stays with them, for the next one.
    const put = Math.min(mine, castle.needs - castle.loads);
    this.carried.set(who, mine - put);
    castle.loads += put;
    castle.helpers.add(who);
    if (castle.loads >= castle.needs) this.finish(festival, castle);
    else this.showAll();
    return undefined;
  }

  private ours(): Castle {
    const { together } = this.on?.festival ?? {};
    const players = [...this.room.seats()].length;
    this.castle ??= {
      loads: 0,
      needs: together ? loadsNeeded(together, players) : 1,
      helpers: new Set(),
    };
    return this.castle;
  }

  private finish({ together }: Festival, castle: Castle): void {
    castle.until = this.host.now() + together.stands;
    const present = [...this.room.seats()];
    for (const who of castle.helpers) {
      if (!present.some((seat) => this.who(seat) === who)) this.owed.add(who);
    }
    this.showAll();
    for (const seat of present) {
      if (castle.helpers.has(this.who(seat))) this.thank(seat, castle.helpers.size);
      else this.tell(seat, { type: 'stood', helpers: castle.helpers.size });
    }
  }

  /** Thanks somebody for a day of help, unless today was thanked for already. */
  private thank(seat: Seat, helpers: number): void {
    const helped = this.helpedBy(seat);
    const today = calendarDay(this.host.clock());
    if (!this.on || !helped) return;
    if (!isDue({ count: helped.days, day: helped.last }, today)) {
      this.tell(seat, { type: 'stood', helpers });
      return;
    }
    const { festival } = this.on;
    const { thanks, steps } = festival.together;
    helped.days++;
    helped.last = today;
    const { bait } = seat.bag.keep({ coins: 0, bait: { ...thanks.bait } });
    // Whoever is past a step for good may still have been given it: it is owned once.
    const step = steps.find(({ day }) => day === helped.days);
    if (step?.kind === 'decor') seat.hall.addDecor(step.id);
    else if (step?.kind === 'bobber') seat.bag.gotGear('bobber', step.id);
    else if (step) seat.guildThings.add(step.id);
    const record: QuestRecord = {
      ...newQuest(festivalRecord(festival.id)),
      count: helped.days,
      found: [today],
    };
    this.room.write(seat, (store, who) =>
      store.setQuest(who, record, {
        counted: true,
        pay: { coins: 0, xp: 0, bait },
        things: step ? [{ kind: step.kind, id: step.id }] : [],
      }),
    );
    if (step?.kind === 'look') this.host.tellWorn(seat);
    this.room.bagChanged(seat);
    const paid = {
      bait,
      day: helped.days,
      ...(step && { step: { kind: step.kind, id: step.id } }),
    };
    this.tell(seat, { type: 'stood', helpers, paid });
    this.show(seat);
  }

  // ------------------------------------------------------------ the stall

  private buy(seat: Seat, id: string): void {
    const { on } = this;
    const ware = on?.festival.stall.wares.find((one) => one.id === id);
    if (!on || !ware) {
      this.refuse(seat, on ? 'unknown' : 'over');
      return;
    }
    const { stall } = on.festival;
    const { bag, guildThings } = seat;
    this.host.sell(
      seat,
      ware,
      () => {
        // It may have packed up while this waited its turn.
        if (this.id !== on.festival.id) return 'changed';
        if (this.room.isTrading(seat)) return 'trading';
        if (!this.room.stands(seat, stall, stall.reach + SLACK)) return 'away';
        return whyNotSold(ware, 1, {
          level: seat.host.level,
          coins: bag.coins,
          owns: ({ kind, id: thing }) => {
            if (kind === 'look') return guildThings.has(thing);
            return (kind === 'rod' || kind === 'bobber') && bag.ownsMade(kind, thing);
          },
          roomFor: () => 1,
        });
      },
      () => {
        if (ware.kind === 'look') guildThings.add(ware.id);
        this.tell(seat, { type: 'bought', ware: ware.id });
        if (ware.kind === 'look') this.host.tellWorn(seat);
      },
      (why) => this.refuse(seat, why),
    );
  }

  // ------------------------------------------------------------ for looking at it

  /** So many loads are missing, and whoever asked for it carries all they can. */
  force(seat: Seat, missing: number): void {
    if (!this.on) return;
    const castle = this.ours();
    delete castle.until;
    castle.loads = Math.max(0, castle.needs - Math.max(1, missing));
    this.carried.set(this.who(seat), this.on.festival.together.carries);
    this.showAll();
  }

  // ------------------------------------------------------------ telling

  private who({ playerId, id }: Seat): string {
    return playerId ?? id;
  }

  private helpedBy(seat: Seat): Helped | undefined {
    return this.on && this.kept.get(seat.id)?.get(this.on.festival.id);
  }

  private showAll(): void {
    for (const seat of this.room.seats()) this.show(seat);
  }

  private show(seat: Seat): void {
    const helped = this.helpedBy(seat);
    if (!helped) return;
    const castle = this.ours();
    const who = this.who(seat);
    const view: TogetherView = {
      loads: castle.loads,
      needs: castle.needs,
      ...(castle.until !== undefined && {
        stands: Math.max(0, Math.ceil(castle.until - this.host.now())),
      }),
      mine: this.carried.get(who) ?? 0,
      helped: castle.helpers.has(who),
      days: helped.days,
      today: helped.last >= calendarDay(this.host.clock()),
    };
    this.tell(seat, { type: 'together', view });
  }

  private refuse(seat: Seat, problem: FestivalProblem): void {
    this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: FestivalMessage): void {
    this.room.send(seat, ROOM.festival, message);
  }
}
