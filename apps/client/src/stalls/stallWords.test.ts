import { BAITS, BOBBERS, PARTS } from '@fishly/content';
import type { BagView } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { goodName, offersOf, priceWords, sinceWords, soldWords, stallOf } from './stallWords';

const fish = {
  id: 'a',
  fishId: 'kelp-wrasse',
  grams: 250,
  size: 'normal' as const,
  value: 40,
  favourite: false,
};
const bag = (more: object): BagView =>
  ({ fish: [], baits: [], pouch: {}, bobbers: [], bobber: '', ...more }) as unknown as BagView;

describe('the words of players’ stalls', () => {
  it('sets a price beside the usual one', () => {
    expect(priceWords(100, 100)).toBe('About the usual price');
    expect(priceWords(130, 100)).toBe('30% over the usual price');
    expect(priceWords(40, 100)).toBe('60% under the usual price');
    expect(priceWords(200, 100)).toBe('2 times the usual price');
    expect(priceWords(250, 100)).toBe('2.5 times the usual price');
  });
  it('tells a seller of one sale whole, and of many in a sum', () => {
    const sale = {
      ...{ name: 'Wick', kind: 'part' as const, contentId: PARTS[0]?.id ?? '', count: 3 },
      ...{ price: 1000, got: 900, at: 0 },
    };
    expect(soldWords([sale], 900)).toContain('Wick bought 3 ');
    expect(soldWords([sale], 900)).toContain('You got 900');
    expect(soldWords([sale, sale], 1800)).toContain('1,800 coins');
  });
  it('says whose stall it is and how long ago something was', () => {
    expect(stallOf('another angler')).toBe("Another angler's stall");
    const hour = 3_600_000;
    expect([0.5, 1, 5, 25, 60].map((hours) => sinceWords(0, hours * hour))).toEqual([
      ...['just now', 'an hour ago', '5 hours ago', 'a day ago', '2 days ago'],
    ]);
  });
  it('offers what may be sold, with what kinds went for lately, and says why not', () => {
    const [bait, bobber] = [BAITS[0], BOBBERS.find(({ soldIn }) => soldIn !== null)];
    const boss = PARTS.find(({ from }) => from.by === 'boss');
    if (!bait || !bobber || !boss) throw new Error('No things');
    const offers = offersOf(
      bag({
        fish: [fish, { ...fish, id: 'b', favourite: true }, { ...fish, id: 'c', rests: 1 }],
        baits: [{ id: bait.id, count: 7 }],
        pouch: { [boss.id]: 4 },
        bobbers: [bobber.id],
        bobber: bobber.id,
      }),
      { 'fish:kelp-wrasse': 2 },
    );
    expect(offers.map(({ key }) => key)).toEqual([
      ...['a', 'b', 'c', `bait:${bait.id}`, `bobber:${bobber.id}`],
    ]);
    expect(offers.map(({ why }) => why !== undefined)).toEqual([false, true, true, false, true]);
    expect(offers[0]?.usual(1)).toBe(80);
    expect(offers[3]?.usual(5)).toBe(bait.price * 5);
    expect(offers[3]?.most).toBe(7);
    expect(goodName({ kind: 'fish', contentId: 'kelp-wrasse', count: 1 })).toBe('Kelp Wrasse');
  });
});
