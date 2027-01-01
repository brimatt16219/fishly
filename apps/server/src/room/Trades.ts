import { randomUUID } from 'node:crypto';
import {
  type BagFish,
  type FriendGift,
  isIndoors,
  lets,
  MOST_BAIT,
  mayTrade,
  mayTradeFish,
  newTrade,
  ROOM,
  readTradeRequest,
  type Told,
  type TradeEvent,
  type TradeMessage,
  type TradeProblem,
  type TradeRequest,
  type TradeSide,
  type TradeSideView,
  type TradeState,
  type TradeThing,
  thingWorth,
  tradeAfter,
  tradesLeft,
  tradeWarnings,
  variantOf,
} from '@fishly/shared';
import { databaseCode, LostSeat, type SeatKey } from '../db/moving.ts';
import { NOBODY_NAMED, type PlayerStore, type SavedFish } from '../db/PlayerStore.ts';
import {
  type Deal,
  type Giving,
  makeTrade,
  pastTrades,
  Refused,
  tradeHistory,
} from '../db/trade.ts';
import { everywhere } from '../social/everywhere.ts';
import type { Around } from './around.ts';
import type { Handed } from './Bag.ts';
import { sameIndoors } from './Halls.ts';
import type { Seat } from './IslandRoom.ts';

/** How long everything two players still had to save may take before their trade is given up. */
const SETTLE_MS = 5000;
/** With no answer from the database, the same trade is sent again this often and this long. */
const AGAIN_MS = 1000;
const GIVE_UP_MS = 10_000;
/** How long one try may take: longer than any lock is waited for. */
const ANSWER_MS = 4500;
const DAY = 24 * 60 * 60_000;

type Why = Extract<TradeMessage, { type: 'over' }>['why'];

interface Trade {
  /** Also its line in the log, once it is made. */
  readonly id: string;
  readonly sides: readonly [Seat, Seat];
  state: TradeState;
  /** What each page was last shown of the other's offer, by thing. */
  readonly shown: [Map<string, string>, Map<string, string>];
  /** Ends an ask that nobody answers. */
  lapse?: NodeJS.Timeout;
  /** It is a gift from the first to the second (`give`): so many a day, and what is told how it ended. */
  gift?: { most: number; ended: (how: GiftEnd) => void };
}

/** How a gift ended: made, or why not. */
export type GiftEnd = 'made' | 'given' | TradeProblem;

/** What trading knows of a player besides what they carry. */
interface Trader {
  madeAt: number;
  past: { first?: number; today: number; givenToday: number };
}

/**
 * For every channel a page speaks on, whether what is asked there could change
 * what a player carries, and so waits until their trade is over. A new channel
 * must say.
 */
export const WAITS_FOR_TRADE: Readonly<Record<keyof typeof ROOM, boolean>> = {
  // A cast is held back by the fishing itself, which says so in words; `isTrading` is asked there.
  asks: true,
  fishing: true,
  bag: true,
  hall: true,
  wardrobe: true,
  quest: true,
  crews: true,
  finds: true,
  shrine: true,
  rods: true,
  comforts: true,
  stuck: true,
  // Wares, thanks and gifts all come into the bag or go out of it.
  festival: true,
  daily: true,
  drinks: true,
  tackle: true,
  // Making takes parts, a trap gives fish and takes bait, and a net comes in full.
  bench: true,
  trap: true,
  // A job may want fish and pays coins, and a letter brings things.
  jobs: true,
  post: true,
  round: true,
  // A bed costs nothing, but nobody lies down in the middle of a trade.
  town: true,
  night: true,
  // Glass is blown out of a fish, a part, a bait and coins.
  ember: true,
  net: true,
  bird: true,
  // An animal eats out of the bag.
  pets: true,
  // A candle, a relic and the keeper's wares are paid for.
  altar: true,
  // Walking off, boarding or sailing away ends a trade by the distance.
  move: false,
  boat: false,
  // Both are refused with a word of their own while a trade is open.
  door: true,
  market: true,
  cups: true,
  caves: true,
  within: true,
  lamps: true,
  bill: true,
  grab: true,
  bell: false,
  // A lamp costs coins, and is refused while one trades.
  candle: true,
  shore: true,
  midway: false,
  year: false,
  isle: false,
  // What the slide brought is kept, and the hatch asks for coins.
  frost: true,
  // Nothing is asked there: a page is only told of the fish that swim by.
  passers: false,
  // Setting a clock changes nothing that is carried.
  hands: false,
  // A jug that is tipped gives nothing and takes nothing; `Jugs` asks `isTrading` all the same.
  pour: false,
  // Being carried gives nothing and takes nothing; `Daylight` asks `isTrading` for itself.
  daylight: false,
  // A ring of the bell and a splinter of glass are nothing that is carried.
  storm: false,
  // A copper fork is nobody's to keep.
  jar: false,
  ring: false,
  bells: false,
  rope: false,
  // Nothing is given or taken there; `Ledges` asks `isTrading` all the same.
  ledges: false,
  // Nor in the Swallow, which asks it too: a boat sails out with everybody whose hands are free.
  swallow: false,
  // Nor in the Half-Pint, which asks `isTrading` for itself.
  halfPint: false,
  // Nor in a punt of the clouds, which asks it too.
  punt: false,
  // The toll is a fish.
  late: true,
  unlanded: true,
  // What lies behind a trick of the temple is paid.
  temple: true,
  scales: true,
  swap: true,
  // Gear against cold, storm and depth is paid for; `Hazards` asks `isTrading` for itself.
  hazard: true,
  // Nothing is asked there but to throw at the boss, and a trade in its lair has ended by then.
  boss: false,
  hart: false,
  ray: false,
  crab: false,
  still: false,
  hunt: false,
  look: false,
  book: false,
  guide: false,
  chat: false,
  people: false,
  act: false,
  trade: false,
  // What costs coins, gives something or moves a fish asks `isTrading` for itself, in `Guilds`.
  guild: false,
  boards: false,
  clock: false,
  // Changing a job of the week changes nothing that is carried.
  week: false,
  // A note to the owner, and that one of theirs was read.
  note: false,
  word: false,
  // Only that a hand is at the wheel.
  choir: false,
  dangles: false,
  // What is put up leaves the bag, what is taken or bought comes into it, and coins change hands.
  stalls: true,
  // The rough tests of a development server carry nothing.
  playtest: false,
  placeTest: false,
  // Only the room speaks on these.
  shown: false,
  nudged: false,
  chart: false,
  course: false,
  firsts: false,
  // Only ever sent by the room.
  pod: false,
  glide: false,
  together: false,
  // Clothes and sails take nothing from the bag, and nothing comes in by itself meanwhile.
  kit: false,
  play: false,
  toys: true,
  draughts: false,
  line: false,
  harbour: false,
  // And neither does what is done on Longwhile: `Longwhile.ts` lets nobody who trades take hold of anything.
  longwhile: false,
  // Nor what is done on Thunderhearth: it asks the same.
  thunderhearth: false,
  glowering: false,
  duskquill: false,
  lock: false,
};

/** Until when one player may not ask another to trade again, by both ids, in whichever room of the game. */
const resting = new Map<string, number>();
const restsElsewhere = everywhere('trades', (between, until) => resting.set(between, until));
const rest = (between: string, seconds: number): void => {
  const until = Date.now() + seconds * 1000;
  resting.set(between, until);
  restsElsewhere(between, until);
};

const keyOf = ({ kind, id }: { kind: string; id: string }): string => `${kind}:${id}`;

/**
 * The trades under way in a room. Nothing changes hands here until both have
 * agreed, twice; then everything does at once, in one transaction, or nothing.
 * While a trade is open neither may change anything they carry, which the
 * room asks of `isTrading` before every request.
 */
export class Trades {
  private readonly room: Around;
  private readonly trades = new Map<Seat, Trade>();
  private readonly traders = new WeakMap<Seat, Trader>();

  constructor(room: Around) {
    this.room = room;
  }

  private get rules() {
    return this.room.content.social.trading;
  }

  /** From the yes on, until it is made or over. */
  isTrading(seat: Seat): boolean {
    const stage = this.trades.get(seat)?.state.stage;
    return stage !== undefined && stage !== 'asked';
  }

  arrived(seat: Seat, madeAt: number): void {
    this.traders.set(seat, { madeAt, past: { today: 0, givenToday: 0 } });
  }

  /** They left, dropped or go elsewhere. A trade that is closing goes on without them. */
  left(seat: Seat): void {
    this.end(seat, 'left');
  }

  /** They walked: too far apart, and the window closes. */
  moved(seat: Seat): void {
    const trade = this.trades.get(seat);
    if (!trade) return;
    const [a, b] = trade.sides;
    if (!this.areNear(a, b, this.rules.farthest)) this.end(seat, 'far');
  }

  /** One of two has blocked the other. */
  parted(a: Seat, b: Seat): void {
    if (this.trades.get(a)?.sides.includes(b)) this.end(a, 'left');
  }

  /** Whoever the great boss fights has no eyes for a trade: it ends, and nothing moves. */
  fought(): void {
    for (const seat of [...this.trades.keys()]) {
      if (this.room.inFight(seat)) this.end(seat, 'fight');
    }
  }

  /** Twice a minute: with trading turned off, every trade that is not closing ends. */
  check(): void {
    if (!this.room.isOff('trading')) return;
    for (const seat of [...this.trades.keys()]) this.end(seat, 'shut');
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readTradeRequest(raw);
    if (!request) return;
    const { store } = this.room;
    if (!store || !seat.playerId) {
      this.refuse(seat, 'shut');
      return;
    }
    this.room.run('trading', async () => {
      const problem = await this.handle(seat, store, seat.playerId ?? '', request);
      if (problem) this.refuse(seat, problem);
    });
  }

  private async handle(
    seat: Seat,
    store: PlayerStore,
    me: string,
    request: TradeRequest,
  ): Promise<TradeProblem | undefined> {
    switch (request.type) {
      case 'ask':
        return this.ask(seat, request.playerId);
      case 'past': {
        const rows = await pastTrades(store.db, me);
        this.tell(seat, {
          type: 'past',
          trades: rows.map(({ id, at, name, gave, got }) => ({
            id,
            at: at.getTime(),
            ...(name !== null && { name }),
            gave,
            got,
          })),
        });
        return undefined;
      }
      case 'report': {
        const row = (await pastTrades(store.db, me)).find(({ id }) => id === request.tradeId);
        // A player who is gone cannot be reported.
        if (!row || row.name === null) return 'unknown';
        if (!this.room.mayReport(seat)) return 'asks';
        await store.report({
          reporterId: me,
          reportedId: row.otherId,
          kind: 'trade',
          about: { tradeId: row.id },
          reason: request.reason,
          said: row.name,
          shown: row.name,
          context: [],
        });
        this.tell(seat, { type: 'reported' });
        return undefined;
      }
      case 'answer':
        return this.answer(seat, request.yes);
      case 'put': {
        const trade = this.trades.get(seat);
        if (!trade) return 'stage';
        const problem = this.checkThing(seat, this.otherOf(trade, seat), request.thing);
        return problem ?? this.step(seat, request);
      }
      default:
        return this.step(seat, request);
    }
  }

  // ------------------------------------------------------------ asking

  /** Why this player may have nothing to do with other players' things now, today's limits aside. */
  shutTo(seat: Seat): Extract<TradeProblem, 'shut' | 'limited' | 'level' | 'account'> | undefined {
    const { store, devTools } = this.room;
    const trader = this.traders.get(seat);
    if (!store || !seat.playerId || !trader || this.room.isOff('trading')) return 'shut';
    if (this.room.isLimited(seat)) return 'limited';
    if (seat.host.level < this.rules.level) return 'level';
    const isStandIn = devTools && seat.standIn;
    if (!isStandIn && Date.now() - trader.madeAt < this.rules.accountDays * DAY) return 'account';
    return undefined;
  }

  /** Why this player may not trade now, whoever with. */
  private async barred(seat: Seat): Promise<TradeProblem | undefined> {
    const shut = this.shutTo(seat);
    if (shut) return shut;
    const { store } = this.room;
    const trader = this.traders.get(seat);
    if (!store || !seat.playerId || !trader) return 'shut';
    trader.past = await tradeHistory(store.db, seat.playerId);
    return tradesLeft(trader.past, Date.now(), this.rules).trades > 0 ? undefined : 'day';
  }

  /** Why these two cannot trade with each other now. `anywhere`: they need not stand together. */
  private apartNow(seat: Seat, other: Seat, anywhere = false): TradeProblem | undefined {
    if (!anywhere && !this.areNear(seat, other, this.rules.reach)) return 'far';
    const isBusy = (one: Seat): boolean => {
      const open = this.trades.get(one);
      const between = open?.sides.includes(seat) === true && open.sides.includes(other);
      if (!one.host.idle || this.room.isAtHelm(one) || this.room.inFight(one)) return true;
      return open !== undefined && !between;
    };
    if (isBusy(seat) || isBusy(other)) return 'busy';
    // Nobody hands things to themselves by way of another of their characters.
    if (this.room.apart(seat, other) || seat.accountId === other.accountId) return 'asks';
    const friend = this.room.areFriends(seat, other);
    return lets(this.room.privacyOf(other).trades, { here: true, friend }) ? undefined : 'asks';
  }

  private async ask(seat: Seat, otherId: string): Promise<TradeProblem | undefined> {
    const problem = await this.barred(seat);
    if (problem) return problem;
    const other = this.room.seat(otherId);
    if (!other || other === seat || this.room.seat(seat.id) !== seat) return 'theirs';
    // Which of the rules stands in the other's way is their own business.
    if (await this.barred(other)) return 'theirs';
    const between = `${seat.playerId}>${other.playerId}`;
    const now = Date.now();
    const apart = this.trades.has(seat) ? 'busy' : this.apartNow(seat, other);
    if (apart) return apart;
    if ((resting.get(between) ?? 0) > now) return 'asks';
    for (const [who, until] of resting) if (until <= now) resting.delete(who);
    rest(between, this.rules.againSeconds);
    const trade: Trade = {
      id: randomUUID(),
      sides: [seat, other],
      state: newTrade(now, this.rules),
      shown: [new Map(), new Map()],
    };
    this.trades.set(seat, trade);
    this.trades.set(other, trade);
    trade.lapse = setTimeout(() => {
      if (trade.state.stage === 'asked') this.end(seat, 'no');
    }, this.rules.askSeconds * 1000);
    this.tell(other, {
      type: 'asked',
      name: this.nameOf(seat),
      seconds: this.rules.askSeconds,
    });
    this.tell(seat, { type: 'waiting', name: this.nameOf(other), seconds: this.rules.askSeconds });
    return undefined;
  }

  private async answer(seat: Seat, yes: boolean): Promise<TradeProblem | undefined> {
    const trade = this.trades.get(seat);
    if (trade?.state.stage !== 'asked' || trade.sides[1] !== seat) return 'stage';
    const [asker] = trade.sides;
    if (!yes) {
      const between = `${asker.playerId}>${seat.playerId}`;
      rest(between, this.rules.restSeconds);
      return this.step(seat, { type: 'answer', yes });
    }
    // Everything that was asked at the ask, again: half a minute has passed.
    const mine = await this.barred(seat);
    const theirs = mine ? undefined : await this.barred(asker);
    // While that was read the ask may have lapsed, or one of them left.
    if (this.trades.get(seat) !== trade || trade.state.stage !== 'asked') return 'stage';
    const problem = mine ?? (theirs && 'theirs') ?? this.apartNow(seat, asker);
    if (problem) {
      this.end(seat, 'cancelled');
      return problem;
    }
    clearTimeout(trade.lapse);
    return this.step(seat, { type: 'answer', yes });
  }

  // ------------------------------------------------------------ giving

  /**
   * Gives one thing to somebody in the same sea for nothing. It is a trade in all but the
   * talk: who may, what may, how much in a day, blocks and the log are the same, and it is
   * closed the same way, so a gift is no way round any of them. That the two are friends
   * of old is asked by whoever calls (`Daily.ts`).
   */
  async give(seat: Seat, other: Seat, thing: FriendGift, most: number): Promise<GiftEnd> {
    const mine = await this.barred(seat);
    if (mine) return mine;
    if (other === seat || (await this.barred(other))) return 'theirs';
    if (this.room.seat(seat.id) !== seat || this.room.seat(other.id) !== other) return 'theirs';
    if (this.trades.has(seat) || this.trades.has(other)) return 'busy';
    const problem = this.apartNow(seat, other, true) ?? this.checkThing(seat, other, thing);
    if (problem) return problem;
    const now = Date.now();
    const state: TradeState = {
      ...newTrade(now, this.rules),
      stage: 'closing',
      offers: [[thing], []],
      agreed: [true, true],
    };
    return new Promise((ended) => {
      const trade: Trade = {
        id: randomUUID(),
        sides: [seat, other],
        state,
        shown: [new Map(), new Map()],
        gift: { most, ended },
      };
      const full = this.fits(trade);
      if (full) {
        ended(full);
        return;
      }
      this.trades.set(seat, trade);
      this.trades.set(other, trade);
      this.close(trade);
    });
  }

  // ------------------------------------------------------------ offering

  private sideOf(trade: Trade, seat: Seat): TradeSide {
    return trade.sides[0] === seat ? 0 : 1;
  }

  private otherOf(trade: Trade, seat: Seat): Seat {
    return trade.sides[0] === seat ? trade.sides[1] : trade.sides[0];
  }

  /** Whether a thing is a player's to give: to another in a trade, or onto their stall. */
  mayGive({ bag, hall }: Seat, thing: TradeThing): TradeProblem | undefined {
    switch (thing.kind) {
      case 'fish': {
        const fish = bag.fishOf(thing.id);
        if (!fish) return hall.holds(thing.id) ? 'placed' : 'unknown';
        const { favourite, tradedAt } = fish;
        return mayTradeFish(
          { favourite, placed: false, ...(tradedAt !== undefined && { tradedAt }) },
          Date.now(),
          this.rules,
        );
      }
      case 'bobber': {
        const bobber = this.room.content.bobbers.find(({ id }) => id === thing.id);
        // Only those a shop sells for coins, so nothing that was earned.
        if (!bobber || bobber.soldIn === null || bobber.price <= 0) return 'unknown';
        if (!bag.hasBobber(thing.id)) return 'unknown';
        return bag.gear.bobber === thing.id ? 'in use' : undefined;
      }
      case 'bait': {
        if (!this.room.content.baits.some(({ id }) => id === thing.id)) return 'unknown';
        return bag.baitCount(thing.id) < thing.count ? 'unknown' : undefined;
      }
      case 'part': {
        // Never a relic, nor what only a boss gives: those stand for something done.
        const { parts } = this.room.content;
        if (!parts.some((part) => part.id === thing.id && mayTrade(part))) return 'unknown';
        return bag.pouch.count(thing.id) < thing.count ? 'unknown' : undefined;
      }
    }
  }

  /** Why a player has no room for a thing. Fish are counted all together, in `fits`. */
  private noRoomFor({ bag }: Seat, thing: TradeThing): TradeProblem | undefined {
    switch (thing.kind) {
      case 'fish':
        return undefined;
      case 'bobber':
        return bag.hasBobber(thing.id) ? 'owned' : undefined;
      case 'bait':
        return bag.baitCount(thing.id) + thing.count > MOST_BAIT ? 'bait box' : undefined;
      case 'part': {
        const { most } = this.room.content.stock;
        return bag.pouch.count(thing.id) + thing.count > most ? 'pouch' : undefined;
      }
    }
  }

  /** Whether a player may give a thing, and the other can take it. */
  private checkThing(seat: Seat, other: Seat, thing: TradeThing): TradeProblem | undefined {
    return this.mayGive(seat, thing) ?? this.noRoomFor(other, thing);
  }

  /** One press of one of the two, by the rules both the room and the page go by. */
  private step(seat: Seat, event: TradeEvent): TradeProblem | undefined {
    const trade = this.trades.get(seat);
    if (!trade) return 'stage';
    const after = tradeAfter(trade.state, this.sideOf(trade, seat), event, Date.now(), this.rules);
    if ('problem' in after) return after.problem;
    if ('over' in after) {
      this.end(seat, after.over);
      return undefined;
    }
    if (after.state.stage === 'review' && trade.state.stage === 'offering') {
      const problem = this.fits({ ...trade, state: after.state });
      if (problem) return problem;
    }
    trade.state = after.state;
    this.show(trade);
    if (trade.state.stage === 'closing') this.close(trade);
    return undefined;
  }

  /** Whether both bags hold what comes, and no new trader gives away more than a day allows. */
  private fits(trade: Trade): TradeProblem | undefined {
    const handed = this.handed(trade);
    const worth = trade.sides.map((_, side) => this.worthOf(trade, side as TradeSide));
    for (const side of [0, 1] as const) {
      const seat = trade.sides[side];
      const [gives, gets] = [handed[side], handed[side === 0 ? 1 : 0]];
      if (gets.fish.length > gives.fish.length) {
        const after = seat.bag.fishCount - gives.fish.length + gets.fish.length;
        if (after > seat.bag.capacity) return 'bag';
      }
      const past = this.traders.get(seat)?.past;
      const left = past && tradesLeft(past, Date.now(), this.rules).worth;
      const beyond = (worth[side] ?? 0) - (worth[side === 0 ? 1 : 0] ?? 0);
      if (left === undefined || beyond > left) return 'worth';
    }
    return undefined;
  }

  /** What each side hands over, as the bags have it. A thing no longer there is left out. */
  private handed(trade: Trade): [Handed, Handed] {
    const of = (side: TradeSide): Handed => {
      const { bag } = trade.sides[side];
      const offer = trade.state.offers[side];
      return {
        fish: offer.flatMap(({ kind, id }) => (kind === 'fish' ? (bag.fishOf(id) ?? []) : [])),
        bobbers: offer.flatMap(({ kind, id }) => (kind === 'bobber' ? [id] : [])),
        bait: countsOf(offer, 'bait'),
        parts: countsOf(offer, 'part'),
      };
    };
    return [of(0), of(1)];
  }

  /** What a thing counts as, whoever has it. */
  worthOfThing(seat: Seat, thing: TradeThing): number {
    if (thing.kind === 'fish') {
      const fish = seat.bag.fishOf(thing.id);
      return fish ? seat.bag.worthOf(fish) : 0;
    }
    return thingWorth(thing, this.room.content);
  }

  private worthOf(trade: Trade, side: TradeSide): number {
    const seat = trade.sides[side];
    return trade.state.offers[side].reduce((sum, thing) => sum + this.worthOfThing(seat, thing), 0);
  }

  /** Shows both players the trade as the room has it. */
  private show(trade: Trade): void {
    const views = trade.sides.map((seat, side) => this.viewOf(trade, seat, side as TradeSide));
    const [first, second] = views;
    if (!first || !second) return;
    for (const side of [0, 1] as const) {
      const [mine, theirs] = side === 0 ? [first, second] : [second, first];
      const now = new Map(
        [
          ...theirs.fish.map((fish) => ({ key: `fish:${fish.id}`, thing: fish as object })),
          ...theirs.things.map((thing) => ({ key: keyOf(thing), thing: thing as object })),
        ].map(({ key, thing }) => [key, JSON.stringify({ ...thing, rests: undefined })]),
      );
      const before = trade.shown[side];
      const changed = [...now].flatMap(([key, text]) => (before.get(key) === text ? [] : [key]));
      const { stage, version, notBefore } = trade.state;
      this.tell(trade.sides[side], {
        type: 'trade',
        stage,
        name: this.nameOf(trade.sides[side === 0 ? 1 : 0]),
        version,
        mine,
        theirs,
        wait: Math.max(0, notBefore - Date.now()),
        warnings: stage === 'review' ? tradeWarnings(mine, theirs, this.rules) : [],
        changed,
        taken: before.size > 0 && [...before.keys()].some((key) => !now.has(key)),
      });
      trade.shown[side] = now;
    }
  }

  private viewOf(trade: Trade, seat: Seat, side: TradeSide): TradeSideView {
    const offer = trade.state.offers[side];
    const { bag } = seat;
    const fish: BagFish[] = [];
    const things: TradeSideView['things'] = [];
    for (const thing of offer) {
      if (thing.kind === 'fish') {
        const found = bag.fishOf(thing.id);
        if (found) fish.push(bag.fishView(found, bag.worthOf(found)));
      } else {
        const { kind, id } = thing;
        const count = thing.kind === 'bobber' ? 1 : thing.count;
        things.push({ kind, id, count, worth: this.worthOfThing(seat, thing) });
      }
    }
    return {
      fish,
      things,
      worth: this.worthOf(trade, side),
      agreed: trade.state.agreed[side],
    };
  }

  // ------------------------------------------------------------ closing

  /**
   * Both have pressed Trade. From here neither can stop it. It is the next
   * write of both: everything they had still to save comes before it, and
   * whatever follows, after.
   */
  private close(trade: Trade): void {
    const { sides } = trade;
    const closing = this.room.writeBoth(
      sides,
      async (store, keys) => {
        // Everything there was to save has been saved, if in time; look once more that all is there.
        const handed = this.handed(trade);
        const [a, b] = trade.state.offers;
        const count = ({ fish, bobbers, bait, parts }: Handed): number =>
          fish.length + bobbers.length + Object.keys(bait).length + Object.keys(parts).length;
        const isWhole =
          count(handed[0]) === a.length &&
          count(handed[1]) === b.length &&
          sides.every((seat, side) =>
            (trade.state.offers[side as TradeSide] ?? []).every(
              (thing) => !this.checkThing(seat, this.otherOf(trade, seat), thing),
            ),
          );
        if (!isWhole) {
          this.over(trade, 'gone');
          return;
        }
        await this.make(trade, store, this.dealOf(trade, handed, keys), handed);
      },
      SETTLE_MS,
    );
    this.room.run('closing a trade', async () => {
      // What they had still to save took too long, or one of them is not this room's any more.
      if (!(await closing)) this.over(trade, 'failed');
    });
  }

  private dealOf(
    trade: Trade,
    handed: readonly [Handed, Handed],
    keys: readonly [SeatKey, SeatKey],
  ): Deal {
    const giving = (side: TradeSide): Giving => {
      const seat = trade.sides[side];
      const { fish, bobbers, bait, parts } = handed[side];
      const past = this.traders.get(seat)?.past ?? { today: 0, givenToday: 0 };
      // For the first days the database counts again, with this trade among them.
      const isFresh = Number.isFinite(tradesLeft(past, Date.now(), this.rules).worth);
      return {
        ...keys[side],
        fish: fish.map(({ id }) => id),
        bobbers,
        bait,
        parts,
        told: { ...toldOf(handed[side]), ...(trade.gift && side === 0 && { gift: true as const }) },
        worth: this.worthOf(trade, side),
        capacity: seat.bag.capacity,
        most: isFresh ? this.rules.fresh.trades : this.rules.aDay,
        ...(isFresh && { mostWorth: this.rules.fresh.worth }),
      };
    };
    const { keepHours } = this.rules;
    return {
      id: trade.id,
      sides: [giving(0), giving(1)],
      keepHours,
      mostBait: MOST_BAIT,
      mostParts: this.room.content.stock.most,
      ...(trade.gift && { mostGifts: trade.gift.most }),
    };
  }

  /** Has the database make the trade, and finds out what became of it if no answer comes. */
  private async make(
    trade: Trade,
    store: PlayerStore,
    deal: Deal,
    handed: readonly [Handed, Handed],
  ): Promise<void> {
    const until = Date.now() + GIVE_UP_MS;
    for (;;) {
      try {
        // 'again' is a trade that was made though its answer was lost: made all the same.
        await within(makeTrade(store.db, deal), ANSWER_MS);
        this.made(trade, handed);
        return;
      } catch (error) {
        const known = this.failed(trade, error);
        if (known) return;
        if (Date.now() >= until) {
          this.room.report(error, 'a trade that nobody knows the end of');
          this.over(trade, 'failed');
          // Whole or not at all, the save has it: both pages start again from there.
          for (const seat of trade.sides) this.room.reload(seat);
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, AGAIN_MS));
      }
    }
  }

  /** Whether a failure says for certain that nothing changed hands. If so, the trade is over. */
  private failed(trade: Trade, error: unknown): boolean {
    if (error instanceof LostSeat) {
      const lost = trade.sides.find(({ playerId }) => playerId === error.playerId);
      this.over(trade, 'left');
      if (lost) this.room.lost(lost);
      return true;
    }
    if (error instanceof Refused) {
      if (error.why === 'given') {
        if (this.forget(trade)) trade.gift?.ended('given');
        return true;
      }
      if (error.why === 'day' || error.why === 'worth') {
        this.over(trade, error.why);
        return true;
      }
      // The room had something that is not so: both start again from the save.
      this.room.report(error, 'a trade');
      this.over(trade, 'gone');
      for (const seat of trade.sides) this.room.reload(seat);
      return true;
    }
    const code = databaseCode(error);
    if (code === '23505') {
      this.room.report(error, 'a trade');
      this.over(trade, 'owned');
      for (const seat of trade.sides) this.room.reload(seat);
      return true;
    }
    // Two writes crossed, three times over; or a rule of the database's own was broken.
    if (code !== undefined && /^(40001|40P01|55P03|23)/.test(code)) {
      this.room.report(error, 'a trade');
      this.over(trade, 'failed');
      return true;
    }
    return false;
  }

  /** It is made: the bags follow, and both hear of it. */
  private made(trade: Trade, handed: readonly [Handed, Handed]): void {
    const { sides } = trade;
    const at = Date.now();
    const bare = [false, false];
    for (const side of [0, 1] as const) {
      const [from, to] = [sides[side], sides[side === 0 ? 1 : 0]];
      const giving = handed[side];
      bare[side] = from.bag.gave(giving);
      const name = this.room.player(from.id)?.name;
      to.bag.got({
        ...giving,
        // Whoever had it first caught it. That is never written again.
        fish: giving.fish.map(
          (fish): SavedFish => ({
            ...fish,
            tradedAt: at,
            catcher:
              fish.tradedAt === undefined ? (name ?? NOBODY_NAMED) : (fish.catcher ?? NOBODY_NAMED),
          }),
        ),
      });
    }
    this.forget(trade);
    sides.forEach((seat, side) => {
      if (!trade.gift) this.tell(seat, { type: 'made', tradeId: trade.id });
      this.room.traded(seat, bare[side] === true);
    });
    trade.gift?.ended('made');
  }

  // ------------------------------------------------------------ ending

  /** Ends a player's trade with nothing moved, unless it is closing: then nothing stops it. */
  private end(seat: Seat, why: Why): void {
    const trade = this.trades.get(seat);
    if (trade && trade.state.stage !== 'closing') this.over(trade, why);
  }

  private over(trade: Trade, why: Why): void {
    if (!this.forget(trade)) return;
    if (trade.gift) {
      const isKnown = why === 'day' || why === 'worth' || why === 'owned';
      trade.gift.ended(isKnown ? why : why === 'left' ? 'theirs' : 'unknown');
      return;
    }
    for (const seat of trade.sides) this.tell(seat, { type: 'over', why });
  }

  /** Says whether it was still to be forgotten. */
  private forget(trade: Trade): boolean {
    clearTimeout(trade.lapse);
    let was = false;
    for (const seat of trade.sides) {
      if (this.trades.get(seat) !== trade) continue;
      this.trades.delete(seat);
      was = true;
    }
    return was;
  }

  /** Both ashore, on one boat that lies still, or in one hall, and no farther apart than this. */
  private areNear(a: Seat, b: Seat, most: number): boolean {
    if (a.aboard?.ownerId !== b.aboard?.ownerId || !sameIndoors(a.inside, b.inside)) return false;
    if (isIndoors(a.placed.z) !== isIndoors(b.placed.z)) return false;
    const ownerId = a.aboard?.ownerId;
    if (ownerId !== undefined && this.room.fleet.underWay(ownerId, performance.now())) return false;
    return Math.hypot(a.placed.x - b.placed.x, a.placed.z - b.placed.z) <= most;
  }

  private nameOf(seat: Seat): string {
    return this.room.player(seat.id)?.name ?? NOBODY_NAMED;
  }

  private refuse(seat: Seat, problem: TradeProblem): void {
    this.tell(seat, { type: 'refused', problem });
  }

  private tell(seat: Seat, message: TradeMessage): void {
    this.room.send(seat, ROOM.trade, message);
  }
}

/** How many of each bait or part an offer has. */
const countsOf = (
  offer: readonly TradeThing[],
  kind: 'bait' | 'part',
): Readonly<Record<string, number>> =>
  Object.fromEntries(
    offer.flatMap((thing) =>
      thing.kind === kind && 'count' in thing ? [[thing.id, thing.count]] : [],
    ),
  );

/** What one side gave, as the log keeps it. */
const toldOf = ({ fish, bobbers, bait, parts }: Handed): Told => ({
  fish: fish.map((one) => ({
    id: one.id,
    fishId: one.fishId,
    grams: one.grams,
    size: one.size,
    ...variantOf(one),
  })),
  things: [
    ...bobbers.map((id) => ({ kind: 'bobber' as const, id, count: 1 })),
    ...Object.entries(bait).map(([id, count]) => ({ kind: 'bait' as const, id, count })),
    ...Object.entries(parts).map(([id, count]) => ({ kind: 'part' as const, id, count })),
  ],
});

/** A promise that fails if it takes longer than this. What it does may still come to be done. */
async function within<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_done, fail) => {
    timer = setTimeout(() => fail(new Error(`No answer in ${ms} ms`)), ms);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
