import { BAITS, BOBBERS, SOCIAL } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { createRandom, pick } from './random.ts';
import {
  mayTradeFish,
  newTrade,
  readTradeRequest,
  type TradeEvent,
  type TradeSide,
  type TradeState,
  type TradeThing,
  thingWorth,
  tradeAfter,
  tradesLeft,
  tradeWarnings,
} from './trade.ts';

const RULES = SOCIAL.trading;
const DAY = 24 * 60 * 60_000;
const fish = (id: string): TradeThing => ({ kind: 'fish', id });

/** A trade after some presses, each a second later than it must be at least. */
function played(presses: readonly [TradeSide, TradeEvent][]): TradeState {
  let now = 0;
  let state = newTrade(now, RULES);
  for (const [side, event] of presses) {
    now = Math.max(now, state.notBefore) + 1;
    const next = tradeAfter(state, side, event, now, RULES);
    if (!('state' in next)) throw new Error(`${event.type}: ${JSON.stringify(next)}`);
    state = next.state;
  }
  return state;
}

const YES: [TradeSide, TradeEvent] = [1, { type: 'answer', yes: true }];
const OFFERED: [TradeSide, TradeEvent][] = [
  YES,
  [0, { type: 'put', thing: fish('a') }],
  [1, { type: 'put', thing: fish('b') }],
];
const agree = (stage: 'offering' | 'review', version = 2): TradeEvent => ({
  type: 'agree',
  stage,
  version,
});

describe('a trade, press by press', () => {
  it('goes from the ask to the offers, the review and the end', () => {
    const state = played([
      ...OFFERED,
      [0, agree('offering')],
      [1, agree('offering')],
      [1, agree('review')],
      [0, agree('review')],
    ]);
    expect(state).toMatchObject({ stage: 'closing', offers: [[fish('a')], [fish('b')]] });
    for (const type of ['cancel', 'back'] as const) {
      expect(tradeAfter(state, 0, { type }, 1e9, RULES)).toEqual({ problem: 'stage' });
    }
  });

  it('is answered only by the one who was asked', () => {
    const asked = newTrade(0, RULES);
    expect(tradeAfter(asked, 0, { type: 'answer', yes: true }, 1, RULES)).toEqual({
      problem: 'stage',
    });
    expect(tradeAfter(asked, 1, { type: 'answer', yes: false }, 1, RULES)).toEqual({ over: 'no' });
  });

  it('takes both presses back at any change, and makes Ready wait', () => {
    const ready = played([...OFFERED, [0, agree('offering')]]);
    expect(ready.agreed).toEqual([true, false]);
    const now = 100_000;
    const changed = tradeAfter(ready, 1, { type: 'put', thing: fish('c') }, now, RULES);
    if (!('state' in changed)) throw new Error('Refused');
    expect(changed.state).toMatchObject({ agreed: [false, false], version: 3 });
    const early = now + RULES.settleSeconds * 1000 - 1;
    expect(tradeAfter(changed.state, 0, agree('offering', 3), early, RULES)).toEqual({
      problem: 'early',
    });
    // A press for the offers as they were before counts for nothing.
    expect(tradeAfter(changed.state, 0, agree('offering', 2), early + 1, RULES)).toEqual({
      problem: 'changed',
    });
  });

  it('is never ready with an empty side', () => {
    const state = played([YES, [0, { type: 'put', thing: fish('a') }]]);
    expect(tradeAfter(state, 0, agree('offering', 1), 1e9, RULES)).toEqual({ problem: 'nothing' });
  });

  it('holds six things a side, and changes how many of one in its own place', () => {
    const bait = (id: string, count: number): TradeThing => ({ kind: 'bait', id, count });
    const full = played([
      YES,
      ...['a', 'b', 'c', 'd', 'e', 'f'].map((id): [TradeSide, TradeEvent] => [
        0,
        { type: 'put', thing: bait(id, 1) },
      ]),
    ]);
    expect(tradeAfter(full, 0, { type: 'put', thing: bait('g', 1) }, 1, RULES)).toEqual({
      problem: 'slots',
    });
    const more = tradeAfter(full, 0, { type: 'put', thing: bait('b', 50) }, 1, RULES);
    expect('state' in more && more.state.offers[0][1]).toEqual(bait('b', 50));
    expect(tradeAfter(full, 1, { type: 'take', kind: 'bait', id: 'a' }, 1, RULES)).toEqual({
      problem: 'missing',
    });
  });

  it('closes, over twenty thousand trades of random presses, only on what both last saw', () => {
    const random = createRandom(20261222);
    let closed = 0;
    for (let i = 0; i < 20_000; i++) {
      let now = 0;
      let state = newTrade(now, RULES);
      // What each player's own page shows, which may be some presses old.
      const seen: [TradeState, TradeState] = [state, state];
      const saw: [string, string] = ['', ''];
      for (let press = 0; press < 40; press++) {
        now += random() * 6000;
        const side: TradeSide = random() < 0.5 ? 0 : 1;
        const page = seen[side];
        const event = pick<TradeEvent>(random, [
          { type: 'answer', yes: random() < 0.95 },
          { type: 'put', thing: fish(pick(random, ['p', 'q', 'r'])) },
          { type: 'take', kind: 'fish', id: pick(random, ['p', 'q', 'r']) },
          { type: 'back' },
          ...Array<TradeEvent>(5).fill({
            type: 'agree',
            stage: page.stage === 'review' ? 'review' : 'offering',
            version: page.version,
          }),
        ]);
        const next = tradeAfter(state, side, event, now, RULES);
        if ('over' in next) break;
        if ('state' in next) {
          if (event.type === 'agree') {
            expect(now).toBeGreaterThanOrEqual(state.notBefore);
            saw[side] = JSON.stringify(page.offers);
          }
          state = next.state;
          if (state.stage === 'closing') {
            closed++;
            expect(state.offers.every((offer) => offer.length > 0)).toBe(true);
            expect(saw).toEqual([JSON.stringify(state.offers), JSON.stringify(state.offers)]);
            break;
          }
        }
        // Words from the room come late to one or the other now and then.
        if (random() < 0.8) seen[0] = state;
        if (random() < 0.8) seen[1] = state;
      }
    }
    expect(closed).toBeGreaterThan(1000);
  });
});

describe('what things count as', () => {
  const parts = [{ id: 'star-iron', worth: 900 }];
  const lists = { bobbers: BOBBERS, baits: BAITS, parts };

  it('is something for every bait, every bobber a shop sells and every part', () => {
    for (const { id } of BAITS.filter(({ soldIn }) => soldIn !== null)) {
      expect(thingWorth({ kind: 'bait', id, count: 1 }, lists), id).toBeGreaterThan(0);
    }
    for (const { id } of BOBBERS.filter(({ soldIn }) => soldIn !== null)) {
      expect(thingWorth({ kind: 'bobber', id }, lists), id).toBeGreaterThan(0);
    }
    expect(thingWorth({ kind: 'part', id: 'star-iron', count: 999 }, lists)).toBe(899_100);
  });

  it('is an error, never nothing, for a thing without a number', () => {
    expect(() => thingWorth({ kind: 'part', id: 'nobody-knows', count: 1 }, lists)).toThrow();
    expect(() => thingWorth({ kind: 'bobber', id: 'quay-lantern' }, lists)).toThrow();
  });
});

describe('the limits', () => {
  it('let a new trader make five trades a day for their first week, and give away little', () => {
    const now = 100 * DAY;
    expect(tradesLeft({ today: 0, givenToday: 0 }, now, RULES)).toEqual({ trades: 5, worth: 900 });
    expect(tradesLeft({ first: now - DAY, today: 4, givenToday: 700 }, now, RULES)).toEqual({
      trades: 1,
      worth: 200,
    });
    // What came back beyond what went makes no more room than there was.
    expect(tradesLeft({ first: now - DAY, today: 9, givenToday: 2000 }, now, RULES)).toEqual({
      trades: 0,
      worth: 0,
    });
    expect(tradesLeft({ first: now - 8 * DAY, today: 9, givenToday: 1e9 }, now, RULES)).toEqual({
      trades: 21,
      worth: Number.POSITIVE_INFINITY,
    });
  });

  it('keep favourites, fish in tanks and fish just traded out of it', () => {
    const now = 10 * DAY;
    const may = (more: object) =>
      mayTradeFish({ favourite: false, placed: false, ...more }, now, RULES);
    expect(may({})).toBeUndefined();
    expect(may({ favourite: true })).toBe('favourite');
    expect(may({ placed: true })).toBe('placed');
    expect(may({ tradedAt: now - 23 * 60 * 60_000 })).toBe('fresh');
    expect(may({ tradedAt: now - 25 * 60 * 60_000 })).toBeUndefined();
  });

  it('warn the side that gives far more, and nobody else', () => {
    const side = (worth: number, ...ids: string[]) => ({
      worth,
      fish: ids.map((fishId) => ({ fishId })),
    });
    expect(tradeWarnings(side(500, 'a'), side(100, 'b'), RULES)).toEqual(['lopsided']);
    expect(tradeWarnings(side(100, 'b'), side(500, 'a'), RULES)).toEqual([]);
    expect(tradeWarnings(side(100, 'a'), side(100, 'a', 'b'), RULES)).toEqual(['same species']);
  });
});

describe('what a page may send', () => {
  it('is taken in its exact shape and nothing else', () => {
    const id = '3f1a2b3c-0000-4000-8000-000000000000';
    expect(readTradeRequest({ type: 'put', thing: { kind: 'fish', id, count: 9 } })).toEqual({
      type: 'put',
      thing: { kind: 'fish', id },
    });
    for (const bad of [
      { type: 'put', thing: { kind: 'bait', id: 'lugworm', count: 0 } },
      { type: 'put', thing: { kind: 'bait', id: 'lugworm', count: 1.5 } },
      { type: 'put', thing: { kind: 'bait', id: 'lugworm', count: 1e9 } },
      { type: 'put', thing: { kind: 'bait', id: 'lugworm' } },
      { type: 'put', thing: { kind: 'coins', id: 'coins', count: 5 } },
      { type: 'put', thing: { kind: 'fish', id: 'lugworm' } },
      { type: 'agree', stage: 'closing', version: 1 },
      { type: 'agree', stage: 'review', version: '1' },
      { type: 'report', tradeId: id, reason: 'spam' },
    ]) {
      expect(readTradeRequest(bad), JSON.stringify(bad)).toBeUndefined();
    }
  });
});
