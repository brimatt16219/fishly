import { HAGGLE, type HaggleOffer } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import {
  type Barrow,
  firstPrice,
  type Haggled,
  isBargain,
  layOut,
  makeOffer,
  moodOf,
  offered,
  purseWords,
  readBarrow,
  soldOff,
  turnAway,
  viewOf,
  visitAt,
  writeBarrow,
} from './haggle.ts';

const never = (what: string): never => {
  throw new Error(`No ${what}`);
};
const offerOf = (id: string): HaggleOffer =>
  HAGGLE.offers.find((one) => one.id === id) ?? never(id);
const [polite, cheeky, rude] = [offerOf('polite'), offerOf('cheeky'), offerOf('rude')];
const worthOf = (id: string): number => HAGGLE.goods.find((one) => one.id === id)?.worth ?? 0;
const rich = { level: 100, coins: 10_000_000 };
const poor = { level: 100, coins: 100 };
const one = (barrow: Barrow, index = 0): Haggled => barrow.wares[index] ?? never('ware');

/** Haggles over the first thing until hands are shaken or the barrow is covered. */
function haggle(barrow: Barrow, offers: readonly HaggleOffer[]): number | undefined {
  let now = barrow;
  for (const offer of offers) {
    const came = makeOffer(HAGGLE, now, one(now), offer);
    if (came.is === 'sold') return came.price;
    if (came.is === 'covered') return undefined;
    now = came.barrow;
  }
  return one(turnAway(HAGGLE, now, one(now)) ?? now).price;
}

describe("Jethro's barrow", () => {
  it('lies for eight hours, whatever the player does', () => {
    const noon = Date.UTC(2026, 11, 24, 12);
    const { visit, secondsLeft } = visitAt(HAGGLE, noon);
    expect(secondsLeft).toBeGreaterThan(0);
    expect(visitAt(HAGGLE, noon + secondsLeft * 1000 - 1).visit).toBe(visit);
    expect(visitAt(HAGGLE, noon + secondsLeft * 1000).visit).toBe(visit + 1);
  });

  it('holds three things of the level of whoever looks', () => {
    for (let seed = 0; seed < 100; seed++) {
      const { wares } = layOut(HAGGLE, { level: 1, coins: 50 }, 1, seed);
      for (const { ware } of wares) {
        expect(HAGGLE.goods.find(({ id }) => id === ware)?.level ?? 1).toBe(1);
      }
      expect(new Set(layOut(HAGGLE, rich, 1, seed).wares.map(({ ware }) => ware)).size).toBe(3);
    }
  });

  it('is kept as it is, so that nobody finds another by coming back', () => {
    const barrow = soldOff(layOut(HAGGLE, rich, 77, 5), one(layOut(HAGGLE, rich, 77, 5), 1));
    expect(readBarrow(writeBarrow(barrow, 4), HAGGLE)).toEqual({ barrow, bargains: 4 });
    expect(readBarrow(undefined, HAGGLE)).toEqual({ bargains: 0 });
  });

  it('tells the page the price and how he looks, and neither his least nor his patience', () => {
    const told = JSON.stringify(viewOf(layOut(HAGGLE, rich, 1, 9), 60));
    expect(told).not.toMatch(/floor|patience/);
    expect([0, 1, 2, 3, 4, 8].map(moodOf)).toEqual([
      'covered',
      'last',
      'worn',
      'cross',
      'fine',
      'fine',
    ]);
  });
});

describe('a price', () => {
  it('begins higher for a full purse, and ends no lower for an empty one', () => {
    expect(firstPrice(HAGGLE, 1_000, 0)).toBe(1_400);
    expect(firstPrice(HAGGLE, 1_000, 20_000)).toBe(1_800);
    expect(firstPrice(HAGGLE, 1_000, 40_000)).toBe(2_200);
    expect(firstPrice(HAGGLE, 1_000, 9_000_000)).toBe(2_200);
    for (let seed = 0; seed < 50; seed++) {
      const [a, b] = [layOut(HAGGLE, rich, 3, seed), layOut(HAGGLE, poor, 3, seed)];
      expect(a.wares.map(({ floor }) => floor)).toEqual(b.wares.map(({ floor }) => floor));
      expect(a.patience).toBe(b.patience);
    }
  });

  it('never goes under the least he takes, nor up, whatever is said', () => {
    for (let seed = 0; seed < 300; seed++) {
      let barrow = layOut(HAGGLE, seed % 2 ? rich : poor, 1, seed);
      const { floor } = one(barrow);
      for (let i = 0; i < 12; i++) {
        const before = one(barrow).price;
        const offer = [polite, cheeky, rude][(seed + i * 7) % 3] ?? polite;
        const came = makeOffer(HAGGLE, barrow, one(barrow), offer);
        if (came.is === 'sold') {
          expect(came.price).toBeGreaterThanOrEqual(floor);
          expect(came.price).toBeLessThanOrEqual(before);
          break;
        }
        expect(one(came.barrow).price).toBeLessThanOrEqual(before);
        expect(one(came.barrow).price).toBeGreaterThanOrEqual(floor);
        if (came.is === 'covered') break;
        barrow = came.barrow;
      }
    }
  });

  it('comes down once for whoever turns to go, and not a second time', () => {
    const barrow = layOut(HAGGLE, rich, 1, 4);
    const called = turnAway(HAGGLE, barrow, one(barrow)) ?? never('call');
    expect(one(called).price).toBeLessThan(one(barrow).price);
    expect(called.patience).toBe(barrow.patience);
    expect(turnAway(HAGGLE, called, one(called))).toBeUndefined();
  });

  it('is ruined by one rude word too many', () => {
    const barrow = layOut(HAGGLE, rich, 1, 4);
    const first = makeOffer(HAGGLE, { ...barrow, patience: 5 }, one(barrow), rude);
    if (first.is !== 'lower') throw new Error(first.is);
    expect(makeOffer(HAGGLE, first.barrow, one(first.barrow), rude).is).toBe('covered');
  });

  it('is worth haggling over, and no way of making coins', () => {
    const runs = Array.from({ length: 400 }, (_, seed) => layOut(HAGGLE, rich, 1, seed));
    const mean = (list: number[]): number => list.reduce((sum, n) => sum + n, 0) / list.length;
    const share = (barrow: Barrow, price: number): number => price / worthOf(one(barrow).ware);
    const asked = mean(runs.map((barrow) => share(barrow, one(barrow).price)));
    // Polite as long as he is sure to stand it, then a step towards the bridge.
    const talked = mean(
      runs.map((barrow) => share(barrow, haggle(barrow, Array(4).fill(polite)) ?? never('sale'))),
    );
    expect(asked).toBeGreaterThan(1.3);
    expect(talked).toBeLessThan(asked * 0.72);
    // Even the best of days leaves most of what it is worth on the barrow: nothing is sold on for coins.
    expect(talked).toBeGreaterThan(0.8);
  });

  it('is a bargain at the least he takes, or a little over', () => {
    const ware = { ware: 'iron', price: 500, floor: 400, called: false, sold: false };
    expect(isBargain(HAGGLE, ware, 400)).toBe(true);
    expect(isBargain(HAGGLE, ware, 420)).toBe(true);
    expect(isBargain(HAGGLE, ware, 440)).toBe(false);
  });

  it('is what one sees on the button', () => {
    expect(offered(polite, 1_000)).toBe(880);
    expect(offered(rude, 60)).toBe(27);
    const barrow = layOut(HAGGLE, rich, 1, 2);
    expect(purseWords(HAGGLE, barrow, 0)).not.toBe(purseWords(HAGGLE, barrow, 10_000_000));
  });
});
