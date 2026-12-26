import { BAITS, BOBBERS, PARTS, SOCIAL, STALLS } from '@fishly/content';
import {
  type BagView,
  mayTrade,
  type StallGood,
  type StallProblem,
  type StallSold,
  stallFee,
  type TradeThing,
  thingWorth,
  usualPrice,
} from '@fishly/shared';
import { inCoins, thingName, wholeName } from '../ui/tradeWords';

/** The words of players' own stalls, and the sums that the page shows before it asks the room. */

const { trading } = SOCIAL;

export const STALL_PROBLEMS: Readonly<Record<StallProblem, string>> = {
  level: `Players' stalls open for you at level ${trading.level}.`,
  account: `You can buy and sell here once your player is ${trading.accountDays} days old.`,
  limited:
    'Buying and selling is paused for you until somebody has looked at how your line is fished.',
  shut: "Players' stalls are closed just now. What is on yours can still be taken back.",
  away: "Stand closer to the players' stalls on Raftmarket.",
  trading: 'Finish your trade first.',
  day: 'That is all you can buy or sell here today.',
  worth: `In the first ${trading.fresh.days} days a new trader can give away ${inCoins(trading.fresh.worth)} coins a day by prices far from the worth of a thing. This is more.`,
  theirs: 'That cannot be sold to you now.',
  unknown: 'That is not yours to sell.',
  favourite: 'That fish has your star. Take that off first.',
  placed: 'That fish lives in your aquarium.',
  fresh: 'A fish that has just changed hands rests a day first.',
  'in use': 'That bobber is on your line. Put on another first.',
  full: `Your stall holds ${STALLS.slots} things, and it is full.`,
  price: `A price is from ${inCoins(STALLS.least)} to ${inCoins(STALLS.most)} coins.`,
  gone: 'That was sold or taken back a moment ago. You have paid nothing.',
  changed: 'It has another price now. You have paid nothing.',
  own: 'That is your own.',
  coins: 'You do not have the coins for that.',
  owned: 'You have one of those already.',
  bag: 'Your bag is full.',
  'bait box': 'Your bait box holds no more of that.',
  pouch: 'Your pouch holds no more of that part.',
};

/** What a thing on a stall is called: a fish by its whole name, a pile by how many there are. */
export function goodName({
  kind,
  contentId,
  count,
  fish,
}: Pick<StallGood, 'kind' | 'contentId' | 'count' | 'fish'>): string {
  if (kind === 'fish') {
    return wholeName(fish ?? { fishId: contentId, size: 'normal' });
  }
  return thingName({ kind, id: contentId, count });
}

/** "2 days ago", as whole as a player needs it. */
export function sinceWords(at: number, now: number): string {
  const hours = Math.floor((now - at) / 3_600_000);
  if (hours < 1) return 'just now';
  if (hours < 24) return hours === 1 ? 'an hour ago' : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? 'a day ago' : `${days} days ago`;
}

const capital = (words: string): string => `${words.charAt(0).toUpperCase()}${words.slice(1)}`;

/** One sale, as its seller is told of it. */
export const soldLine = (sale: StallSold): string =>
  `${capital(sale.name ?? 'somebody')} bought ${goodName(sale)} for ${inCoins(sale.price)}. You got ${inCoins(sale.got)}.`;

/** What came of all that was sold since they were last told, in one line. */
export function soldWords(sales: readonly StallSold[], coins: number): string {
  const [only] = sales;
  return sales.length === 1 && only
    ? `Sold at your stall: ${soldLine(only)}`
    : `${sales.length} things were sold at your stall. You got ${inCoins(coins)} coins.`;
}

/** How a price stands to the usual one. */
export function priceWords(price: number, usual: number): string {
  const share = price / Math.max(1, usual);
  if (share >= 1.95) {
    return `${share < 10 ? share.toFixed(1).replace('.0', '') : inCoins(Math.round(share))} times the usual price`;
  }
  const off = Math.round(Math.abs(share - 1) * 100);
  if (off < 3) return 'About the usual price';
  return `${off}% ${share > 1 ? 'over' : 'under'} the usual price`;
}

/** What is left of a price for whoever sells. */
export const gotOf = (price: number): number => price - stallFee(price, STALLS);

/** A thing of the player's own that may go on the stall, and what it usually goes for. */
export interface Offer {
  key: string;
  kind: TradeThing['kind'];
  /** What it is in the game data. */
  contentId: string;
  /** The most of it that can go up at once. */
  most: number;
  /** What a number of it usually goes for. */
  usual: (count: number) => number;
  thing: (count: number) => TradeThing;
  fish?: BagView['fish'][number];
  /** Why it cannot go up now. */
  why?: string;
}

/** All that a player has with them that may be sold, fish first. */
export function offersOf(bag: BagView, rates: Readonly<Record<string, number>>): Offer[] {
  const lists = { baits: BAITS, bobbers: BOBBERS, parts: PARTS };
  const pile = (kind: 'bait' | 'part', id: string, most: number): Offer => ({
    key: `${kind}:${id}`,
    kind,
    contentId: id,
    most,
    usual: (count) => usualPrice(thingWorth({ kind, id, count }, lists), rates[`${kind}:${id}`]),
    thing: (count) => ({ kind, id, count }),
  });
  return [
    ...bag.fish.map((fish): Offer => {
      const hours = Math.ceil((fish.rests ?? 0) / 3_600_000);
      const why = fish.favourite
        ? STALL_PROBLEMS.favourite
        : hours > 0
          ? `It has just changed hands, and rests ${hours} h more.`
          : undefined;
      return {
        key: fish.id,
        kind: 'fish',
        contentId: fish.fishId,
        most: 1,
        usual: () => usualPrice(fish.value, rates[`fish:${fish.fishId}`]),
        thing: () => ({ kind: 'fish', id: fish.id }),
        fish,
        ...(why && { why }),
      };
    }),
    ...bag.baits.flatMap(({ id, count }) => (count > 0 ? [pile('bait', id, count)] : [])),
    ...PARTS.filter(mayTrade).flatMap(({ id }) => {
      const count = bag.pouch[id] ?? 0;
      return count > 0 ? [pile('part', id, count)] : [];
    }),
    ...BOBBERS.filter(({ id, soldIn }) => soldIn !== null && bag.bobbers.includes(id)).map(
      ({ id }): Offer => ({
        key: `bobber:${id}`,
        kind: 'bobber',
        contentId: id,
        most: 1,
        usual: () => usualPrice(thingWorth({ kind: 'bobber', id }, lists), rates[`bobber:${id}`]),
        thing: () => ({ kind: 'bobber', id }),
        ...(bag.bobber === id && { why: STALL_PROBLEMS['in use'] }),
      }),
    ),
  ];
}

/** Whose stall it is. Somebody who has no name to show is called "another angler" by the room. */
export const stallOf = (name: string): string =>
  `${capital(name)}'s stall`;
