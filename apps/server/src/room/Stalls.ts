import { randomUUID } from 'node:crypto';
import {
  atTables,
  isPrice,
  MOST_BAIT,
  ROOM,
  readStallRequest,
  type StallGood,
  type StallMessage,
  type StallProblem,
  type StallSold,
  type StallView,
  type TradeThing,
  usualPrice,
} from '@fishly/shared';
import { NOBODY_NAMED } from '../db/PlayerStore.ts';
import {
  apartFrom,
  type Bought,
  buyOff,
  type Collected,
  collect,
  fishOfGood,
  type GoodRow,
  type OpenGood,
  openStalls,
  ownStall,
  putUp,
  type Room,
  type Rules,
  soldLately,
  takeBack,
  usualRates,
} from '../db/stalls.ts';
import type { Around } from './around.ts';
import type { Handed } from './Bag.ts';
import type { Deed, Seat } from './IslandRoom.ts';
import type { Trades } from './Trades.ts';

/** How much farther than its page thinks a player may be from a stall, in metres. */
const REACH_SLACK = 0.8;
/** How old what is shown of the stalls may be. What is bought is looked up anew in any case. */
const SHOWN_MS = 5000;
const RATES_MS = 10 * 60_000;
/** How long the same stalls stand at the tables, when there are more than tables. */
const TURN_MS = 3 * 60_000;
const MOST_LATELY = 12;
const DAY = 24 * 60 * 60_000;

type Deal = Omit<Deed<object>, 'check' | 'refused'> & {
  check: () => StallProblem | { coins?: number };
  refused?: () => void;
};

export interface StallsRoom {
  /** One deed after another for each seat, as at the bench: the database has the last word. */
  deed(seat: Seat, deed: Deed<{ coins?: number }>): void;
}

interface Told {
  at: number;
  sales: StallSold[];
  coins: number;
}

/** What nobody came to hear in a day is only in the list of what was sold. */
const UNTOLD_MS = 24 * 60 * 60 * 1000;

const NOTHING: Handed = { fish: [], bobbers: [], bait: {}, parts: {} };

/**
 * Players' own stalls on Raftmarket. What is on them is only in the database, the same
 * for every server of the game; the room asks it, keeps what a player carries in step,
 * and pays whoever of the sellers it has.
 */
export class Stalls {
  private readonly room: Around;
  private readonly trades: Pick<Trades, 'shutTo' | 'mayGive' | 'worthOfThing'>;
  private readonly own: StallsRoom;
  private open: { at: number; goods: Promise<OpenGood[]> } | undefined;
  private rates: { at: number; of: Promise<Record<string, number>> } | undefined;
  private readonly deaf = new Map<Seat, () => void>();
  /**
   * What sellers were paid and told, by player, until their page says that it heard. A line can
   * be dead for a while before the room knows it, and what is said into it is lost.
   */
  private readonly untold = new Map<string, Told>();

  constructor(room: Around, trades: Stalls['trades'], own: StallsRoom) {
    this.room = room;
    this.trades = trades;
    this.own = own;
  }

  private get rules(): Rules {
    const { stalls, social } = this.room.content;
    return { stalls, trading: social.trading };
  }

  arrived(seat: Seat): void {
    const { playerId } = seat;
    if (!playerId || !this.room.store) return;
    const deaf = this.room.social.hear(playerId, ({ kind }) => {
      if (kind === 'sold') this.pay(seat);
    });
    this.deaf.set(seat, deaf);
    this.tellAgain(seat);
    this.pay(seat);
  }

  /** Back after its line was lost. */
  returned(seat: Seat): void {
    if (!this.deaf.has(seat)) return;
    this.tellAgain(seat);
    this.pay(seat);
  }

  left(seat: Seat): void {
    this.deaf.get(seat)?.();
    this.deaf.delete(seat);
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readStallRequest(raw);
    if (!request) return;
    if (!this.room.store || !seat.playerId) {
      this.tell(seat, { type: 'refused', problem: 'shut' });
      return;
    }
    switch (request.type) {
      case 'heard':
        this.untold.delete(seat.playerId);
        return;
      case 'look':
        this.room.run('looking at the stalls', () => this.look(seat));
        return;
      case 'put':
        this.put(seat, request.thing, request.price);
        return;
      case 'take':
        this.take(seat, request.id);
        return;
      case 'buy':
        this.buy(seat, request.id, request.price);
    }
  }

  // ------------------------------------------------------------ looking

  private async look(seat: Seat): Promise<void> {
    const { store } = this.room;
    const me = seat.playerId;
    if (!store || !me) return;
    const why = this.trades.shutTo(seat);
    const now = Date.now();
    if (!this.open || now - this.open.at > SHOWN_MS) {
      this.open = { at: now, goods: openStalls(store.db, this.rules.stalls) };
    }
    if (!this.rates || now - this.rates.at > RATES_MS) {
      this.rates = { at: now, of: usualRates(store.db, this.rules.stalls) };
    }
    const reading = Promise.all([
      this.open.goods,
      this.rates.of,
      ownStall(store.db, me),
      soldLately(store.db, me, MOST_LATELY),
      apartFrom(store.db, me),
    ]);
    // A look that failed is not kept for the next one.
    reading.catch(() => {
      this.open = undefined;
      this.rates = undefined;
    });
    const [goods, rates, mine, lately, apart] = await reading;
    const stalls = new Map<string, StallView>();
    // With trading off every stall is shut, one's own things can still be taken back.
    const shown = this.room.isOff('trading') ? [] : goods;
    for (const good of shown) {
      if (good.sellerId === me || apart.has(good.sellerId)) continue;
      const stall = stalls.get(good.sellerId) ?? { name: good.name, goods: [] };
      stall.goods.push(this.goodOf(seat, good, good.catcher, rates));
      stalls.set(good.sellerId, stall);
    }
    const here = new Set([...this.room.seats()].map(({ playerId }) => playerId));
    const tables = atTables(
      [...stalls.keys()].map((id) => ({ isHere: here.has(id) })),
      this.rules.stalls.tables.length,
      Math.floor(now / TURN_MS),
    );
    const oldest = now - this.rules.stalls.hangsDays * DAY;
    this.tell(seat, {
      type: 'stalls',
      stalls: [...stalls.values()],
      tables,
      mine: mine.map((good) => ({
        ...this.goodOf(seat, good, undefined, rates),
        ...(good.createdAt.getTime() < oldest && { old: true as const }),
      })),
      lately: lately.map(soldOf),
      rates,
      ...(why && { why }),
    });
  }

  private goodOf(
    { bag }: Seat,
    good: GoodRow,
    catcher: string | null | undefined,
    rates: Readonly<Record<string, number>>,
  ): StallGood {
    const { id, kind, contentId, count, price, worth, createdAt } = good;
    return {
      id,
      kind: kind as StallGood['kind'],
      contentId,
      count,
      price,
      usual: usualPrice(worth, rates[`${kind}:${contentId}`]),
      ...(kind === 'fish' && { fish: bag.fishView(fishOfGood(good, catcher), worth) }),
      at: createdAt.getTime(),
    };
  }

  // ------------------------------------------------------------ dealing

  /** On the rafts, by one of the stalls. */
  private isThere({ aboard, inside }: Seat): boolean {
    const { tables, reach } = this.rules.stalls;
    if (inside || aboard?.ownerId !== this.room.fleet.raftmarket.id) return false;
    return tables.some(
      ({ x, z }) => Math.hypot(aboard.on.x - x, aboard.on.z - z) <= reach + REACH_SLACK,
    );
  }

  private barred(seat: Seat): StallProblem | undefined {
    if (this.room.isTrading(seat)) return 'trading';
    return this.trades.shutTo(seat) ?? (this.isThere(seat) ? undefined : 'away');
  }

  private put(seat: Seat, thing: TradeThing, price: number): void {
    const { bag } = seat;
    const id = randomUUID();
    let given = NOTHING;
    let worth = 0;
    let isBare = false;
    this.deal(seat, {
      check: () => {
        const problem = this.barred(seat) ?? this.trades.mayGive(seat, thing);
        if (problem) return problem;
        if (!isPrice(price, this.rules.stalls)) return 'price';
        worth = this.trades.worthOfThing(seat, thing);
        given = this.handedOf(seat, thing);
        // Out of the bag at once, so that nothing else can be done with it meanwhile.
        isBare = bag.gave(given);
        return {};
      },
      run: (store, who) => putUp(store.db, who, { id, thing, price, worth }, this.rules),
      done: () => {
        this.open = undefined;
        this.tell(seat, { type: 'put', id });
        this.room.traded(seat, isBare);
      },
      refused: () => {
        if (given === NOTHING) return;
        bag.got(given);
        this.room.traded(seat, isBare);
      },
    });
  }

  private handedOf({ bag }: Seat, thing: TradeThing): Handed {
    const { kind, id } = thing;
    if (kind === 'fish') return { ...NOTHING, fish: [bag.fishOf(id) ?? []].flat() };
    if (kind === 'bobber') return { ...NOTHING, bobbers: [id] };
    return { ...NOTHING, [kind === 'bait' ? 'bait' : 'parts']: { [id]: thing.count } };
  }

  /** Always, from anywhere and with everything shut: it is theirs. */
  private take(seat: Seat, id: string): void {
    let back: Awaited<ReturnType<typeof takeBack>> | undefined;
    this.deal(seat, {
      check: () => (this.room.isTrading(seat) ? 'trading' : {}),
      run: async (store, who) => {
        back = await takeBack(store.db, who, id, this.roomOf(seat));
      },
      done: () => {
        if (!back) return;
        this.open = undefined;
        this.bring(seat, back.good, back.catcher);
        this.tell(seat, { type: 'taken', id });
      },
    });
  }

  private buy(seat: Seat, id: string, price: number): void {
    let bought: Bought | undefined;
    this.deal(seat, {
      check: () => this.barred(seat) ?? (seat.bag.coins < price ? 'coins' : { coins: price }),
      run: async (store, who) => {
        bought = await buyOff(store.db, who, { id, price, room: this.roomOf(seat) }, this.rules);
      },
      done: () => {
        if (!bought) return;
        const { good, sellerId, catcher, name } = bought;
        this.open = undefined;
        const theirs = { ...good, tradedAt: new Date() };
        this.bring(seat, theirs, catcher);
        this.tell(seat, {
          type: 'bought',
          name: name ?? NOBODY_NAMED,
          good: this.goodOf(seat, theirs, catcher, {}),
        });
        // Whichever server has the seller pays them. Nobody has them: the next to have them does.
        this.room.social.tell(sellerId, { kind: 'sold' });
      },
      // What the page showed is no more: the next look is a new one.
      refused: () => {
        this.open = undefined;
      },
    });
  }

  private deal(seat: Seat, { check, run, done, refused }: Deal): void {
    this.own.deed(seat, {
      check: () => {
        const may = check();
        return typeof may === 'string' ? { ok: false, why: may } : { ok: true, price: may };
      },
      run: (store, who) => run(store, who, {}),
      done: () => done({}),
      refused: (why) => {
        refused?.();
        this.tell(seat, { type: 'refused', problem: why as StallProblem });
        this.room.bagChanged(seat);
      },
    });
  }

  private roomOf({ bag }: Seat): Room {
    return {
      capacity: bag.capacity,
      mostBait: MOST_BAIT,
      mostParts: this.room.content.stock.most,
    };
  }

  /** What came off a stall is in the save already: into the bag, and shown. */
  private bring(seat: Seat, good: GoodRow, catcher: string | null): void {
    const { kind, contentId, count } = good;
    seat.bag.got({
      ...NOTHING,
      ...(kind === 'fish' && { fish: [fishOfGood(good, catcher)] }),
      ...(kind === 'bobber' && { bobbers: [contentId] }),
      ...(kind === 'bait' && { bait: { [contentId]: count } }),
      ...(kind === 'part' && { parts: { [contentId]: count } }),
    });
    this.room.bagChanged(seat);
  }

  // ------------------------------------------------------------ paying

  /** Pays a seller who is here for what was sold meanwhile, and tells them of it. */
  private pay(seat: Seat): void {
    // A page that has lost its line would never be told: it is paid when it is back, or the next one is.
    if (seat.held) return;
    this.room.run('paying a seller', async () => {
      let paid: Collected | undefined;
      try {
        paid = await this.room.writing(
          seat,
          (store, who) => collect(store.db, who),
          () => false,
        );
      } catch {
        // Their page is closed for it already, and the coins wait for the next one.
        return;
      }
      if (paid.sales.length === 0) return;
      seat.bag.paid({ coins: paid.coins });
      const sales = paid.sales.map(soldOf);
      this.keepUntold(seat, sales, paid.coins);
      this.tell(seat, { type: 'sold', sales, coins: paid.coins });
      this.room.bagChanged(seat);
    });
  }

  private keepUntold({ playerId }: Seat, sales: StallSold[], coins: number): void {
    if (!playerId) return;
    const now = Date.now();
    for (const [id, { at }] of this.untold) if (now - at > UNTOLD_MS) this.untold.delete(id);
    const before = this.untold.get(playerId);
    this.untold.set(playerId, {
      at: now,
      sales: [...(before?.sales ?? []), ...sales],
      coins: (before?.coins ?? 0) + coins,
    });
  }

  private tellAgain(seat: Seat): void {
    const untold = seat.playerId ? this.untold.get(seat.playerId) : undefined;
    if (untold) this.tell(seat, { type: 'sold', sales: untold.sales, coins: untold.coins });
  }

  private tell(seat: Seat, message: StallMessage): void {
    this.room.send(seat, ROOM.stalls, message);
  }
}

const soldOf = ({
  name,
  kind,
  contentId,
  count,
  price,
  fee,
  soldAt,
}: Collected['sales'][number]): StallSold => ({
  name: name ?? NOBODY_NAMED,
  kind: kind as StallSold['kind'],
  contentId,
  count,
  price,
  got: price - fee,
  at: soldAt.getTime(),
});
