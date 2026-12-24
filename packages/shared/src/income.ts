import {
  type AquariumRules,
  type FishFood,
  GREAT_PAGE,
  isWonder,
  type Rarity,
} from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import { masteryTier } from './book.ts';
import { openRooms } from './hall.ts';
import { catchXp } from './reward.ts';
import { type FishVariant, variantPrices } from './variants.ts';
import { averageGrams } from './weight.ts';

/**
 * What the fish in a player's aquarium hall earn. Only the server works this
 * out. The same is earned whether the player is there or away: earnings are
 * worked out from the time gone by whenever something changes or is asked for,
 * and they stop once a set number of hours are waiting to be collected.
 */

const HOUR = 3_600_000;

/** A fish in a tank, as far as what it earns goes. */
export interface EarningFish extends FishVariant {
  id: string;
  fishId: string;
  grams: number;
  /** The habitat of its tank. */
  habitat: string;
}

/** What something earns in an hour. Bait is by id, in parts of a piece. */
export interface Rate {
  coins: number;
  xp: number;
  bait: Record<string, number>;
}

/** What waits in a hall, and since when. Coins, XP and bait are kept in parts until collected. */
export interface HallStore extends Rate {
  /** How many hours of earnings are waiting. */
  hours: number;
  /** When it was last worked out, in milliseconds. */
  at: number;
  /** The food the fish were last given, and when its effect ends. */
  food: string | null;
  fedUntil: number;
}

export const emptyStore = (now: number): HallStore => ({
  coins: 0,
  xp: 0,
  bait: {},
  hours: 0,
  at: now,
  food: null,
  fedUntil: 0,
});

/** A wonder counts for as much as a Mythic, in XP as in coins. */
const xpOf = (rarity: Rarity, rarities: readonly Rarity[]): number =>
  rarity.wonder
    ? Math.max(...rarities.filter((one) => !one.wonder).map(({ xp }) => xp))
    : rarity.xp;

/** What one fish would earn in an hour with no other of its species there. */
function rateAlone(
  fish: EarningFish,
  content: Content,
  catchesOf: (fishId: string) => number,
): Rate | undefined {
  const { aquarium, areas, book, rarities, rules, variants } = content;
  const { income, habitats } = aquarium;
  const species = content.fish.find((entry) => entry.id === fish.fishId);
  const rarity = rarities.find((entry) => entry.id === species?.rarity);
  const area = areas.find((entry) => entry.id === species?.area);
  if (!species || !rarity || !area) return undefined;
  const usual = averageGrams(species, rules);
  const sold = (species.pricePerKg * usual) / 1000;
  const most = isWonder(species.rarity) ? income.wonder : Number.POSITIVE_INFINITY;
  const price = Math.min(sold, species.area === GREAT_PAGE ? income.great : most);
  const heavy = 1 + Math.max(0, fish.grams / usual - 1) * income.weight;
  const sells = variantPrices(fish, variants).reduce((product, one) => product * one, 1);
  const special = 1 + (Math.min(sells, rules.mostSaleMultiplier) - 1) * income.special;
  const tier = masteryTier(catchesOf(species.id), book);
  const known = tier >= income.mastery.tier ? income.mastery.multiplier : 1;
  const home = habitats.find((entry) => entry.id === fish.habitat)?.area === species.area;
  const { hourly, kinds } = income.bait[species.rarity];
  // Every fish of a species finds the same bait.
  const alike = content.fish.filter((entry) => entry.rarity === species.rarity);
  const kind = kinds[alike.indexOf(species) % kinds.length];
  return {
    coins: price * income.coins * heavy * special * known * (home ? income.habitat : 1),
    xp: catchXp(area.baseXp, xpOf(rarity, rarities), false, rules) * income.xp,
    bait: kind === undefined ? {} : { [kind]: hourly },
  };
}

const times = (rate: Rate, by: number): Rate => ({
  coins: rate.coins * by,
  xp: rate.xp * by,
  bait: Object.fromEntries(Object.entries(rate.bait).map(([id, count]) => [id, count * by])),
});

/** Adds one rate to another. */
function plus(a: Rate, b: Rate): Rate {
  const bait = { ...a.bait };
  for (const [id, count] of Object.entries(b.bait)) bait[id] = (bait[id] ?? 0) + count;
  return { coins: a.coins + b.coins, xp: a.xp + b.xp, bait };
}

/**
 * What each fish earns in an hour, by its item id. Only the best few earn:
 * the others are not in the list. A second fish of a species earns less than
 * the first, a third less again.
 */
export function hallRates(
  fish: readonly EarningFish[],
  content: Content,
  catchesOf: (fishId: string) => number,
): Map<string, Rate> {
  const { income } = content.aquarium;
  const byCoins = (a: { id: string; rate: Rate }, b: { id: string; rate: Rate }): number =>
    b.rate.coins - a.rate.coins || (a.id < b.id ? -1 : 1);
  const alone = fish
    .flatMap((one) => {
      const rate = rateAlone(one, content, catchesOf);
      return rate ? [{ id: one.id, fishId: one.fishId, rate }] : [];
    })
    .sort(byCoins);
  const next = new Map<string, number>();
  const earning = alone.map(({ id, fishId, rate }) => {
    const share = next.get(fishId) ?? 1;
    next.set(fishId, share * income.duplicate);
    return { id, rate: times(rate, share) };
  });
  return new Map(
    earning
      .sort(byCoins)
      .slice(0, income.earners)
      .map(({ id, rate }) => [id, rate]),
  );
}

export const totalRate = (rates: Iterable<Rate>): Rate =>
  [...rates].reduce(plus, { coins: 0, xp: 0, bait: {} });

/** The most hours of earnings that wait in a hall with these tanks. */
export function hoursKept(rules: AquariumRules, tanks: Iterable<string>): number {
  const { first, wing } = rules.income.hours;
  return first + wing * (openRooms(rules, tanks).length - 1);
}

/** The food in effect at a moment, if any. */
export function foodNow(store: HallStore, rules: AquariumRules, now: number): FishFood | undefined {
  if (store.fedUntil <= now) return undefined;
  return rules.income.foods.find((food) => food.id === store.food);
}

/**
 * What waits at a later moment, with the hall earning at this rate since it
 * was last worked out. Hours in which nothing earns do not count.
 */
export function settleStore(
  store: HallStore,
  rate: Rate,
  most: number,
  rules: AquariumRules,
  now: number,
): HallStore {
  const at = Math.max(now, store.at);
  if (rate.coins <= 0) return { ...store, at };
  const hours = Math.max(0, Math.min((at - store.at) / HOUR, most - store.hours));
  const food = foodNow(store, rules, store.at);
  const fed = food ? Math.min(hours, (store.fedUntil - store.at) / HOUR) : 0;
  const earned = times(rate, hours + fed * ((food?.multiplier ?? 1) - 1));
  return { ...store, ...plus(store, earned), hours: store.hours + hours, at };
}

/** What can be taken now, in whole coins, XP and pieces, and the parts left behind. */
export function emptyOut(store: HallStore): { taken: Rate; left: HallStore } {
  const taken: Rate = { coins: Math.floor(store.coins), xp: Math.floor(store.xp), bait: {} };
  const parts: Record<string, number> = {};
  for (const [id, count] of Object.entries(store.bait)) {
    const whole = Math.floor(count);
    if (whole > 0) taken.bait[id] = whole;
    if (count > whole) parts[id] = count - whole;
  }
  return {
    taken,
    left: {
      ...store,
      coins: store.coins - taken.coins,
      xp: store.xp - taken.xp,
      bait: parts,
      hours: 0,
    },
  };
}
