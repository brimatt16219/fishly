import { randomUUID } from 'node:crypto';
import { BOSSES, QUAY_SPAWN as QUAY, SOCIAL } from '@fishly/content';
import { CONTENT } from '@fishly/content/secret';
import {
  CLOSE_RELOAD,
  type PeopleMessage,
  ROOM,
  type TradeMessage,
  type TradeThing,
  xpToReach,
} from '@fishly/shared';
import { sql } from 'drizzle-orm';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { audit } from '../db/audit.ts';
import { addStock } from '../db/stock.ts';
import { flip } from '../db/switches.ts';
import { WAITS_FOR_TRADE } from './Trades.ts';
import { type Page, TestPages, until } from './testPages.ts';

const game = new TestPages();
const RULES = SOCIAL.trading as { settleSeconds: number; reviewSeconds: number };
const waits = { ...RULES };
beforeAll(async () => {
  await game.open();
  // The waits are the rules' own and tested with them; here they would only take time.
  RULES.settleSeconds = 0.01;
  RULES.reviewSeconds = 0.01;
}, 30_000);
afterAll(async () => {
  Object.assign(RULES, waits);
  await game.close();
});
let open: Page[] = [];
afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(open.map((page) => page.leave()));
  open = [];
  expect(await audit(game.database.db)).toEqual([]);
});

type Trade = Extract<TradeMessage, { type: 'trade' }>;
const shown = (page: Page) => page.last<Trade>(ROOM.trade, 'trade');
const over = (page: Page) => page.last<{ why: string }>(ROOM.trade, 'over')?.why;
const ownedIds = (page: Page) =>
  page.seat.bag
    .view()
    .fish.map(({ id }) => id)
    .sort();
const problem = async (page: Page, request: object) =>
  (
    await page.ask<{ type: string; problem?: string }>(
      ROOM.trade,
      request,
      'refused',
      'waiting',
      'trade',
      'over',
      'made',
    )
  ).problem;

let made = 0;
/** Two players of level 20 beside each other on the quay. */
async function two(level = 20): Promise<[Page, Page]> {
  const n = ++made;
  const pages: Page[] = [];
  for (const word of ['a', 'b']) {
    const key = `trades-${word}-${n}`;
    const id = await game.player(key, `Trader${word}${n}`, {
      xp: xpToReach(level, CONTENT.levels),
    });
    await game.store.changeCoins(id, 100, 'test');
    await game.store.buyBait(id, 'lugworm', 20, 1);
    pages.push(await game.join(key));
  }
  open.push(...pages);
  return pages as [Page, Page];
}

const thing = (id: string): TradeThing => ({ kind: 'fish', id });

/** Has them open a trade, with these things put in by each. */
async function trading(a: Page, b: Page, mine: TradeThing[], theirs: TradeThing[]): Promise<void> {
  expect(await problem(a, { type: 'ask', playerId: b.id })).toBeUndefined();
  await until(() => b.count(ROOM.trade, 'asked') > 0, 'the ask');
  await b.ask(ROOM.trade, { type: 'answer', yes: true }, 'trade');
  await until(() => shown(a)?.stage === 'offering');
  for (const [page, things] of [
    [a, mine],
    [b, theirs],
  ] as const) {
    for (const one of things)
      expect(await problem(page, { type: 'put', thing: one })).toBeUndefined();
  }
  const { version } = shown(b) ?? { version: 0 };
  await until(() => shown(a)?.version === version);
  await new Promise((resolve) => setTimeout(resolve, 20));
}

const agree = (page: Page) => {
  const { stage, version } = shown(page) ?? {};
  page.room.send(ROOM.trade, { type: 'agree', stage, version });
};
async function agreeBoth(a: Page, b: Page): Promise<void> {
  agree(a);
  agree(b);
}
async function closeIt(a: Page, b: Page): Promise<void> {
  await agreeBoth(a, b);
  await until(() => shown(a)?.stage === 'review' && shown(b)?.stage === 'review', 'the review');
  await new Promise((resolve) => setTimeout(resolve, 20));
  await agreeBoth(a, b);
}

describe('a trade in the room', () => {
  it('is made once both have pressed twice, in both bags and in the save', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land({ shiny: true }), b.land({ grams: 90 })];
    await trading(a, b, [thing(mine), { kind: 'bait', id: 'lugworm', count: 20 }], [thing(theirs)]);
    expect(shown(b)?.theirs).toMatchObject({
      fish: [{ id: mine, shiny: true }],
      things: [
        { kind: 'bait', id: 'lugworm', count: 20, worth: 20 * (CONTENT.baits[0]?.price ?? 0) },
      ],
    });
    await closeIt(a, b);
    await until(() => a.count(ROOM.trade, 'made') === 1 && b.count(ROOM.trade, 'made') === 1, 'it');
    expect([ownedIds(a), ownedIds(b)]).toEqual([[theirs], [mine]]);
    const bag = a.last<{ bag: { fish: { catcher?: string; rests?: number }[]; baits: unknown[] } }>(
      ROOM.bag,
      'bag',
    );
    expect(bag?.bag.baits).toEqual([]);
    expect(bag?.bag.fish[0]?.catcher).toBe(`Traderb${made}`);
    expect(bag?.bag.fish[0]?.rests).toBeGreaterThan(23 * 60 * 60_000);
    const saved = await game.store.load(b.playerId);
    expect(saved.fish.map(({ id }) => id)).toEqual([mine]);
    expect(saved.baits.lugworm).toBe(40);
    // Neither the book, nor XP or coins hear of it.
    expect(saved.book).toHaveLength(1);
    expect(saved.book[0]?.shiny).toBe(false);
    const past = await a.ask<{ trades: { name: string; gave: { fish: unknown[] } }[] }>(
      ROOM.trade,
      { type: 'past' },
      'past',
    );
    expect(past.trades).toHaveLength(1);
    expect(past.trades[0]).toMatchObject({ name: `Traderb${made}` });
    // No page is told anybody's id in the database.
    expect(JSON.stringify([a.heard, b.heard])).not.toContain(a.playerId);
  });

  it('refuses every other request that could change what they carry, on every channel', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land(), b.land()];
    await trading(a, b, [thing(mine)], [thing(theirs)]);
    const before = JSON.stringify(a.seat.bag.view());
    // A channel added later has to say whether it waits, or this does not compile.
    const asked: Partial<Record<keyof typeof ROOM, object[]>> = {
      asks: [{ type: 'cards' }, { type: 'daft', size: 'small' }, { type: 'window' }],
      candle: [{ type: 'buy', lamp: 'brine' }],
      bag: [
        { type: 'sell', itemId: mine },
        { type: 'sellAll' },
        { type: 'release', itemId: mine },
        { type: 'favourite', itemId: mine, on: true },
        { type: 'buyBait', baitId: 'lugworm', count: 1 },
        { type: 'bait', baitId: 'lugworm' },
        { type: 'bobber', bobberId: 'red-cap' },
      ],
      hall: [
        { type: 'enter' },
        { type: 'put', tankId: 'first-light', itemId: mine },
        { type: 'collect' },
        { type: 'buyTank', tankId: 'first-light' },
        { type: 'buyPiece', kind: 'keg-stool' },
      ],
      wardrobe: [{ type: 'buy', thing: 'paperbag' }],
      shrine: [{ type: 'offer', wish: CONTENT.shrine.wishes[0]?.id, fish: [mine] }],
      quest: [
        { type: 'take', quest: CONTENT.quests[0]?.id },
        { type: 'deliver', person: 'tamsin', fish: 'dock-sprat' },
      ],
      bench: [{ type: 'make', recipeId: 'wicker-pot', times: 1 }],
      stuck: [{}],
      altar: [
        { type: 'enter' },
        { type: 'draw', relicId: 'clay-relic', rodId: 'driftwood-rod', instead: null },
        { type: 'buy', relicId: 'clay-relic', count: 1 },
        { type: 'lantern' },
      ],
      trap: [
        { type: 'set', kindId: 'wicker-pot' },
        { type: 'empty' },
        { type: 'bait', place: 1, baitId: 'lugworm' },
        { type: 'lift', place: 1 },
      ],
      net: [{ type: 'wear', netId: null }, { type: 'drop' }, { type: 'pull' }],
      ember: [
        { type: 'blow', fish: mine, partId: 'lamp-glass', baitId: 'lugworm' },
        { type: 'plant', fish: mine },
        { type: 'dig' },
      ],
      scales: [{ fish: [mine] }],
      comforts: [
        { type: 'star' },
        { type: 'shore', spot: 0 },
        { type: 'bucket', fish: [mine], x: 0, z: 0 },
      ],
      drinks: [{ drink: 'clover-fizz' }, { drink: 'jig-juice' }],
      toys: [
        { type: 'buy', toy: 'harbour-rocket', count: 1 },
        { type: 'use', toy: 'harbour-rocket' },
      ],
      late: [{ type: 'toll', door: 'red', fish: mine }],
      unlanded: [{ type: 'tell', fish: mine, said: ['looked'] }],
      swap: [{ swap: 'minnows', stay: 0 }],
      hazard: [{ type: 'buy', gear: 'felted-coat' }],
      frost: [{ type: 'look' }, { type: 'hatch' }],
      door: [{ type: 'through', door: 'wet-way', side: 'a' }],
      cups: [{ type: 'float', course: 'stair' }],
      within: [{ type: 'hand' }, { type: 'knock', house: 'potters' }],
      lamps: [{ type: 'take' }, { type: 'light', lamp: 0 }],
      bird: [{ type: 'dive', x: 0, z: 0 }, { type: 'call' }],
      pets: [
        { type: 'feed', kind: 'cat', itemId: mine },
        { type: 'feed', kind: 'duck', baitId: 'bread-crust' },
      ],
      jobs: [
        { type: 'take', at: 'lanternquay', day: 0, slot: 0 },
        { type: 'hand', at: 'lanternquay', town: 'lanternquay', day: 0, slot: 0 },
      ],
      post: [{ type: 'take', id: 1 }],
      round: [
        { type: 'take', week: 0, slot: 0 },
        { type: 'deliver', week: 0, slot: 0 },
      ],
      town: [{ type: 'sleep', town: 'coral-steps' }],
      night: [{ type: 'lie' }],
      crews: [
        { type: 'take', crew: 'bailers', job: 'bailers-leaks-1' },
        { type: 'buy', ware: 'crusts', price: 60 },
      ],
      rods: [{ type: 'feed', fish: mine }],
      tackle: [{ type: 'take', drawer: 0 }],
      stalls: [
        { type: 'put', thing: thing(mine), price: 40 },
        { type: 'take', id: randomUUID() },
        { type: 'buy', id: randomUUID(), price: 40 },
      ],
      caves: [
        { type: 'pull', piece: 'bung' },
        { type: 'hang', hook: 0 },
        { type: 'haul', on: true },
      ],
      bill: [{ type: 'tray' }],
      grab: [{ type: 'haul', at: 'small' }, { type: 'lay' }, { type: 'dig' }],
      festival: [{ type: 'build' }, { type: 'buy', ware: 'beach-ball' }],
      daily: [{ type: 'take' }, { type: 'treat', spot: 'cliff-bench' }],
      temple: [{ type: 'stone', at: 0 }],
      shore: [{ type: 'clam' }, { type: 'school' }],
      market: [{ type: 'buy', stall: 'hooks', ware: 'nightjar-rod', count: 1, night: 0 }],
    };
    for (const [channel, waiting] of Object.entries(WAITS_FOR_TRADE)) {
      const requests = asked[channel as keyof typeof ROOM];
      if (!waiting || channel === 'fishing' || channel === 'finds') continue;
      // The shrine is asked at its bowl alone, so that is where they stand.
      if (channel === 'shrine') {
        const { altar } = CONTENT.shrine;
        for (const page of [a, b]) page.stand(altar.x, altar.z);
      }
      // Letters are had at the mailbox and jobs at the board.
      const [town] = CONTENT.towns ?? [];
      const spot =
        channel === 'jobs'
          ? town?.board
          : channel === 'post'
            ? town?.mailbox
            : channel === 'town'
              ? CONTENT.inns[1]?.bed
              : undefined;
      if (spot) for (const page of [a, b]) page.stand(spot.x, spot.z);
      expect(requests, `requests to try on ${channel}`).toBeDefined();
      for (const request of requests ?? []) {
        // A page that asks more often than the room allows is cut off, and there are many to ask.
        await new Promise((resolve) => setTimeout(resolve, 60));
        const answer = await a
          .ask<{ problem: string }>(ROOM[channel as 'bag'], request, 'refused')
          .catch((error: Error) => {
            throw new Error(`${channel} ${JSON.stringify(request)}: ${error.message}`);
          });
        expect(answer.problem, JSON.stringify(request)).toBe('trading');
      }
    }
    for (const page of [a, b]) page.stand(QUAY.x, QUAY.z);
    // All of that has used up what a page may ask in one go.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const { x, z } = a.seat.placed;
    a.room.send(ROOM.fishing, { type: 'equip', rodId: 'driftwood-rod' });
    const cast = await a.ask<{ reason: string }>(
      ROOM.fishing,
      { type: 'cast', x, z, facing: 0, power: 0.5 },
      'refused',
    );
    expect(cast.reason).toBe('Finish your trade first.');
    expect(JSON.stringify(a.seat.bag.view())).toBe(before);
    expect(shown(a)?.stage).toBe('offering');
  });

  it('ends with nothing moved when one walks off, leaves, or thinks better of it', async () => {
    for (const how of ['far', 'left', 'cancelled'] as const) {
      const [a, b] = await two();
      const [mine, theirs] = [a.land(), b.land()];
      await trading(a, b, [thing(mine)], [thing(theirs)]);
      agree(a);
      await until(() => shown(b)?.theirs.agreed === true);
      if (how === 'far') {
        b.stand(QUAY.x, QUAY.z + 9.5);
        b.room.send(ROOM.move, { x: QUAY.x, z: QUAY.z + 9.6, facing: 0 });
      } else if (how === 'left') await b.leave();
      else b.room.send(ROOM.trade, { type: 'cancel' });
      await until(() => over(a) === how, how);
      expect(ownedIds(a)).toEqual([mine]);
      expect((await game.store.load(a.playerId)).fish).toHaveLength(1);
      // They are free again.
      expect(
        (await a.ask<{ problem: string }>(ROOM.bag, { type: 'sell', itemId: mine }, 'refused'))
          .problem,
      ).toBe('away');
    }
  });

  it('ends as the great boss rises over one of the two, and none begins there until it is gone', async () => {
    const [a, b] = await two();
    const { x, z } = BOSSES[0]?.arena ?? { x: 0, z: 0 };
    for (const page of [a, b]) page.stand(x + 8.5, z + 8.5);
    const mine = a.land();
    await trading(a, b, [thing(mine)], []);
    a.room.send(ROOM.clock, { boss: 'rise' });
    await until(() => over(a) === 'fight' && over(b) === 'fight');
    expect(ownedIds(a)).toEqual([mine]);
    // A minute later they may ask again, and still not here.
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 60_000);
    expect(await problem(a, { type: 'ask', playerId: b.id })).toBe('busy');
    vi.restoreAllMocks();
    a.room.send(ROOM.clock, { boss: 'sleep' });
    await until(() => a.room.state.boss.mood === 'asleep');
  });

  it('says why somebody may not trade, and of the other only that they may not', async () => {
    const [a, b] = await two();
    const ask = () => problem(a, { type: 'ask', playerId: b.id });
    b.stand(QUAY.x, QUAY.z + 7);
    expect(await ask()).toBe('far');
    b.stand(QUAY.x, QUAY.z);
    b.room.send(ROOM.people, { type: 'privacy', privacy: { trades: 'friends' } });
    await until(
      () =>
        b.last<Extract<PeopleMessage, { type: 'people' }>>(ROOM.people, 'people')?.privacy
          .trades === 'friends',
    );
    expect(await ask()).toBe('asks');
    b.room.send(ROOM.people, { type: 'privacy', privacy: {} });
    vi.spyOn(b.seat.host, 'level', 'get').mockReturnValue(19);
    expect(await ask()).toBe('theirs');
    vi.spyOn(a.seat.host, 'level', 'get').mockReturnValue(19);
    expect(await ask()).toBe('level');
    vi.restoreAllMocks();
    // Paused by the watch, which only counts while the owner has its limits on.
    a.seat.watch.told({ state: 'limited', since: Date.now() });
    const { off } = a.server as unknown as { off: ReadonlySet<string> };
    expect(off.has('limits')).toBe(true);
    (a.server as unknown as { off: ReadonlySet<string> }).off = new Set();
    expect(await ask()).toBe('limited');
    expect(await problem(b, { type: 'ask', playerId: a.id })).toBe('theirs');
    (a.server as unknown as { off: ReadonlySet<string> }).off = new Set(['limits', 'trading']);
    expect(await ask()).toBe('shut');
    (a.server as unknown as { off: ReadonlySet<string> }).off = off;
    // Asked, and asked again too soon.
    expect(await ask()).toBeUndefined();
    b.room.send(ROOM.trade, { type: 'answer', yes: false });
    await until(() => over(a) === 'no');
    expect(await ask()).toBe('asks');
    expect(await problem(b, { type: 'ask', playerId: a.id })).toBeUndefined();
  });

  it('takes only what may be given', async () => {
    const [a, b] = await two();
    const [plain, liked, special] = [a.land(), a.land(), a.land({ coat: 'glass' })];
    b.land();
    a.room.send(ROOM.bag, { type: 'favourite', itemId: liked, on: true });
    await until(() => a.seat.bag.fishOf(liked)?.favourite === true);
    await trading(a, b, [thing(plain)], []);
    const put = (one: object) => problem(a, { type: 'put', thing: one });
    expect(await put(thing(liked))).toBe('favourite');
    expect(await put(thing(b.seat.bag.view().fish[0]?.id ?? ''))).toBe('unknown');
    expect(await put(thing(randomUUID()))).toBe('unknown');
    expect(await put({ kind: 'bait', id: 'lugworm', count: 21 })).toBe('unknown');
    expect(await put({ kind: 'bobber', id: 'quay-lantern' })).toBe('unknown');
    expect(await put({ kind: 'part', id: 'star-iron', count: 999 })).toBe('unknown');
    expect(await put(thing(special))).toBeUndefined();
  });

  it('trades crafting parts, but no relic and no more than there are', async () => {
    const [a, b] = await two();
    const theirs = b.land();
    a.seat.bag.pouch.add({ 'sea-oak': 6, 'clay-relic': 2 });
    await game.database.db.transaction((tx) =>
      addStock(tx, a.seat.playerId ?? '', { 'sea-oak': 6, 'clay-relic': 2 }, 'test'),
    );
    await trading(a, b, [{ kind: 'part', id: 'sea-oak', count: 4 }], [thing(theirs)]);
    const put = (id: string, count: number) =>
      problem(a, { type: 'put', thing: { kind: 'part', id, count } });
    expect(await put('sea-oak', 7)).toBe('unknown');
    expect(await put('clay-relic', 1)).toBe('unknown');
    const worth = CONTENT.parts.find(({ id }) => id === 'sea-oak')?.worth ?? 0;
    expect(shown(b)?.theirs.things).toEqual([
      { kind: 'part', id: 'sea-oak', count: 4, worth: 4 * worth },
    ]);
    await closeIt(a, b);
    await until(() => b.count(ROOM.trade, 'made') === 1, 'it');
    expect([a, b].map(({ seat }) => seat.bag.pouch.count('sea-oak'))).toEqual([2, 4]);
    const saved = await game.store.load(b.seat.playerId ?? '');
    expect(saved.stock['sea-oak']?.count).toBe(4);
  });

  it('stops a new trader from giving away more than a day allows', async () => {
    const [a, b] = await two();
    const dear = a.land({ fishId: 'harbourlight', grams: 60_000 });
    const cheap = b.land();
    await trading(a, b, [thing(dear)], [thing(cheap)]);
    expect(shown(a)?.mine.worth).toBeGreaterThan(SOCIAL.trading.fresh.worth);
    agree(a);
    await until(() => shown(b)?.theirs.agreed === true);
    expect(await problem(b, { type: 'agree', stage: 'offering', version: shown(b)?.version })).toBe(
      'worth',
    );
    expect(ownedIds(a)).toEqual([dear]);
  });

  it('ends every open trade when the owner turns trading off', async () => {
    const [a, b] = await two();
    await trading(a, b, [thing(a.land())], [thing(b.land())]);
    await flip(game.database.db, 'trading', true);
    const room = a.server as unknown as {
      lookUpWords: () => Promise<void>;
      trades: { check: () => void };
    };
    await room.lookUpWords();
    room.trades.check();
    await until(() => over(a) === 'shut' && over(b) === 'shut');
    await flip(game.database.db, 'trading', false);
    await room.lookUpWords();
  });
});

describe('when the database fails a trade', () => {
  /** Has the trade's transaction go wrong this many times, before or after it is made. */
  function failing(times: number, whenDone: 'before' | 'after', error = new Error('Gone')): void {
    const { db } = game.store;
    const real = db.transaction.bind(db);
    let left = times;
    vi.spyOn(db, 'transaction').mockImplementation((async (run: never, options: never) => {
      let isTrade = false;
      const watched = (tx: { insert: (table: unknown) => unknown }) => {
        const { insert } = tx;
        tx.insert = (table: unknown) => {
          isTrade ||=
            String((table as Record<symbol, unknown>)[Symbol.for('drizzle:Name')]) === 'trades';
          if (isTrade && left > 0 && whenDone === 'before') {
            left--;
            throw error;
          }
          return insert.call(tx, table);
        };
        return (run as (tx: unknown) => unknown)(tx);
      };
      const answer = await real(watched as never, options);
      if (isTrade && left > 0) {
        left--;
        throw error;
      }
      return answer;
    }) as never);
  }

  it('sends it again, and makes it once', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land(), b.land()];
    await trading(a, b, [thing(mine)], [thing(theirs)]);
    failing(1, 'before');
    await closeIt(a, b);
    await until(() => a.count(ROOM.trade, 'made') === 1, 'the second try');
    expect((await game.store.load(a.playerId)).fish.map(({ id }) => id)).toEqual([theirs]);
  });

  it('counts it as made when only the answer was lost', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land(), b.land()];
    await trading(a, b, [thing(mine), { kind: 'bait', id: 'lugworm', count: 5 }], [thing(theirs)]);
    failing(1, 'after');
    await closeIt(a, b);
    await until(() => b.count(ROOM.trade, 'made') === 1, 'the answer');
    expect(ownedIds(b)).toEqual([mine]);
    expect((await game.store.load(b.playerId)).baits.lugworm).toBe(25);
    expect(b.seat.bag.baitCount('lugworm')).toBe(25);
  });

  it('cannot be stopped once both have agreed, not even by leaving', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land(), b.land()];
    await trading(a, b, [thing(mine)], [thing(theirs)]);
    failing(1, 'before');
    const [first, second] = [a.playerId, b.playerId];
    await closeIt(a, b);
    await until(() => shown(a)?.stage === 'closing' || a.count(ROOM.trade, 'made') === 1);
    a.room.send(ROOM.trade, { type: 'cancel' });
    await a.leave();
    await until(() => b.count(ROOM.trade, 'made') === 1, 'the trade');
    expect((await game.store.load(first)).fish.map(({ id }) => id)).toEqual([theirs]);
    expect((await game.store.load(second)).fish.map(({ id }) => id)).toEqual([mine]);
  });

  it('starts both pages again from the save when the room had something that was not so', async () => {
    const [a, b] = await two();
    const [mine, theirs] = [a.land(), b.land()];
    await trading(a, b, [thing(mine)], [thing(theirs)]);
    await a.server.saved();
    // Gone from the database behind the room's back.
    await game.database.db.execute(sql`delete from items where id = ${mine}`);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await closeIt(a, b);
    await until(() => a.closed !== undefined && b.closed !== undefined, 'both to close');
    expect([a.closed, b.closed]).toEqual([CLOSE_RELOAD, CLOSE_RELOAD]);
    expect(over(b)).toBe('gone');
    const again = await game.join(b.key);
    open.push(again);
    expect(ownedIds(again)).toEqual([theirs]);
  });
});
