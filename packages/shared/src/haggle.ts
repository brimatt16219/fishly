import type { BarrowWare, HaggleOffer, HaggleRules } from '@fishly/content';
import type { QuestRecord } from './quests.ts';
import { pick, stream } from './random.ts';

/**
 * Haggling with Jethro Knockdown. Each thing on his barrow has a price, the least he
 * would take, and what is left of his patience. An offer brings the price down and wears
 * him out; the lower the offer, the more of both. When nothing is left he covers the
 * barrow until the next one. The page is told the price and how he looks, never the other
 * two. All of it is drawn once for each barrow and saved, so coming back changes nothing.
 */

/** One thing on a barrow, as the room keeps it. */
export interface Haggled {
  ware: string;
  price: number;
  /** The least he takes. */
  floor: number;
  /** He has called after somebody who turned to go. He does so once. */
  called: boolean;
  sold: boolean;
}

export interface Barrow {
  /** Which barrow it is, counted from 1970. */
  visit: number;
  wares: readonly Haggled[];
  /** What he can still stand. At 0 the barrow is covered. */
  patience: number;
}

export const visitAt = (
  { hours }: Pick<HaggleRules, 'hours'>,
  now: number,
): { visit: number; secondsLeft: number } => {
  const length = hours * 3_600_000;
  const visit = Math.floor(now / length);
  return { visit, secondsLeft: Math.ceil(((visit + 1) * length - now) / 1000) };
};

/** A price as he would say it: no odd pennies on a big one. */
export function said(amount: number): number {
  const step = amount >= 2_000 ? 50 : amount >= 400 ? 10 : amount >= 100 ? 5 : 1;
  return Math.max(1, Math.round(amount / step) * step);
}

const between = ([from, to]: readonly [number, number], share: number): number =>
  from + (to - from) * share;

/** His first price for something worth so much, to somebody with so much in their purse. */
export function firstPrice(
  { opens }: Pick<HaggleRules, 'opens'>,
  worth: number,
  purse: number,
): number {
  const full = Math.min(1, Math.max(0, purse / (worth * opens.purse)));
  return said(worth * between([opens.first, opens.full], full));
}

/** A fresh barrow for one player: things of their level, what he wants for each, and how he feels today. */
export function layOut(
  rules: HaggleRules,
  who: { level: number; coins: number },
  visit: number,
  seed: number,
): Barrow {
  const left = rules.goods.filter(({ level = 1 }) => who.level >= level);
  const random = stream(seed, `barrow ${visit}`);
  const wares: Haggled[] = [];
  while (wares.length < rules.wares && left.length > 0) {
    const ware = pick(random, left);
    left.splice(left.indexOf(ware), 1);
    const price = firstPrice(rules, ware.worth, who.coins);
    wares.push({
      ware: ware.id,
      price,
      floor: Math.min(price, said(ware.worth * between(rules.floor, random()))),
      called: false,
      sold: false,
    });
  }
  const [least, most] = rules.patience;
  return { visit, wares, patience: least + Math.floor(random() * (most - least + 1)) };
}

/** What an offer comes to, in coins. */
export const offered = ({ share }: Pick<HaggleOffer, 'share'>, price: number): number =>
  said(price * share);

/** What came of a word on a price. */
export type Haggling =
  /** Hands are shaken on this. */
  | { is: 'sold'; price: number }
  | { is: 'lower'; barrow: Barrow }
  /** He has covered the barrow. */
  | { is: 'covered'; barrow: Barrow };

const withWare = (barrow: Barrow, one: Haggled): Barrow => ({
  ...barrow,
  wares: barrow.wares.map((other) => (other.ware === one.ware ? one : other)),
});

/** Somebody names a price of their own. */
export function makeOffer(
  rules: Pick<HaggleRules, 'near'>,
  barrow: Barrow,
  one: Haggled,
  offer: HaggleOffer,
): Haggling {
  const names = offered(offer, one.price);
  // Near enough; or he is as low as he goes and it is no less than that.
  if (names >= one.price * rules.near || (one.price <= one.floor && names >= one.floor)) {
    return { is: 'sold', price: names };
  }
  const patience = Math.max(0, barrow.patience - offer.hurts);
  if (patience === 0) return { is: 'covered', barrow: { ...barrow, patience } };
  const price = Math.max(one.floor, said(one.price - (one.price - names) * offer.gives));
  return { is: 'lower', barrow: withWare({ ...barrow, patience }, { ...one, price }) };
}

/** Somebody turns to go. The first time he calls after them, with less; after that he lets them. */
export function turnAway(
  { leaves }: Pick<HaggleRules, 'leaves'>,
  barrow: Barrow,
  one: Haggled,
): Barrow | undefined {
  if (one.called) return undefined;
  const price = Math.max(one.floor, said(one.price * (1 - leaves.share)));
  return withWare(barrow, { ...one, price, called: true });
}

export const soldOff = (barrow: Barrow, one: Haggled): Barrow =>
  withWare(barrow, { ...one, sold: true });

/** Whether something went for the least he takes, or nearly. */
export const isBargain = (
  { bargain }: Pick<HaggleRules, 'bargain'>,
  one: Haggled,
  price: number,
): boolean => price <= one.floor * (1 + bargain);

/** What he says of a purse as he looks into it: by the dearest thing on the barrow. */
export function purseWords(rules: HaggleRules, barrow: Barrow, coins: number): string {
  const worth = Math.max(1, ...barrow.wares.map(({ ware }) => worthOf(rules, ware)));
  return rules.looks.find(({ least }) => coins >= worth * least)?.words ?? '';
}

const worthOf = ({ goods }: Pick<HaggleRules, 'goods'>, id: string): number =>
  goods.find((ware: BarrowWare) => ware.id === id)?.worth ?? 0;

// ---------------------------------------------------------------- how it is kept

/** The record that keeps the barrow among a player's quests, with bargains as its count. */
export const HAGGLE_RECORD = 'haggling';

export const writeBarrow = (barrow: Barrow | undefined, bargains: number): QuestRecord => ({
  quest: HAGGLE_RECORD,
  step: 0,
  count: bargains,
  found: barrow
    ? [
        `barrow:${barrow.visit}:${barrow.patience}`,
        ...barrow.wares.map(
          ({ ware, price, floor, called, sold }) =>
            `ware:${ware}:${price}:${floor}:${Number(called)}:${Number(sold)}`,
        ),
      ]
    : [],
  done: false,
});

export function readBarrow(
  record: Pick<QuestRecord, 'count' | 'found'> | undefined,
  { goods }: Pick<HaggleRules, 'goods'>,
): { barrow?: Barrow; bargains: number } {
  const bargains = Math.max(0, record?.count ?? 0);
  const [head, ...rest] = record?.found ?? [];
  const [kind, visit, patience] = head?.split(':') ?? [];
  if (kind !== 'barrow') return { bargains };
  const wares = rest.flatMap((word): Haggled[] => {
    const [, ware = '', price, floor, called, sold] = word.split(':');
    if (!goods.some(({ id }) => id === ware)) return [];
    return [
      {
        ware,
        price: Math.max(1, Number(price) || 1),
        floor: Math.max(1, Number(floor) || 1),
        called: called === '1',
        sold: sold === '1',
      },
    ];
  });
  const barrow = { visit: Number(visit) || 0, wares, patience: Number(patience) || 0 };
  return { barrow, bargains };
}

// ---------------------------------------------------------------- what the page sees

/** How he looks, the best first. The last three are his last: a covered barrow, one word from it, and two. */
export const MOODS = ['covered', 'last', 'worn', 'cross', 'fine'] as const;
export type Mood = (typeof MOODS)[number];
export const moodOf = (patience: number): Mood =>
  MOODS[Math.min(MOODS.length - 1, Math.max(0, Math.ceil(patience)))] ?? 'fine';

export interface HaggleView {
  secondsLeft: number;
  mood: Mood;
  wares: readonly { ware: string; price: number; called: boolean; sold: boolean }[];
}

export const viewOf = (barrow: Barrow, secondsLeft: number): HaggleView => ({
  secondsLeft,
  mood: moodOf(barrow.patience),
  wares: barrow.wares.map(({ ware, price, called, sold }) => ({ ware, price, called, sold })),
});
