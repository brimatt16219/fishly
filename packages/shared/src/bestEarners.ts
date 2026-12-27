import type { Content } from '@fishly/content/secret';
import { fishLength } from './hall.ts';
import { type EarningFish, hallRates, totalRate } from './income.ts';
import type { FishVariant } from './variants.ts';

/**
 * The best earners into the tanks by one press (task 5.57). Only the room works this out, by
 * the very rates it pays (`income.ts`), and it does nothing unless an hour then brings more.
 *
 * A favourite is never touched: one in a tank keeps its place, and one in the bag stays there.
 * What gives way goes to another tank with a place for it, or else into the bag.
 */
export interface Earner extends FishVariant {
  id: string;
  fishId: string;
  grams: number;
  favourite: boolean;
}

export interface OwnTank {
  id: string;
  habitat: string;
  holds: number;
  /** The longest fish it takes, in metres. */
  fits: number;
}

export interface EarnersPlan {
  /** Every fish that changes its place. Without a tank it goes into the bag. */
  moves: { id: string; to: string | null }[];
  /** How many come out of the bag, and how many go into it. */
  put: number;
  taken: number;
  /** Coins an hour, before and after, without food. */
  before: number;
  after: number;
  /** Favourites in the bag that would have been chosen too. */
  favourites: number;
}

interface Placed extends Earner {
  /** Its tank, or nothing in the bag. */
  tank: string | undefined;
  long: number;
  /** Coins an hour with no other of its kind there, in any habitat and in that of its own waters. */
  worth: number;
  home: string | undefined;
}

export function bestEarners(
  tanks: readonly OwnTank[],
  held: readonly { tankId: string; fish: Earner }[],
  bag: readonly Earner[],
  bagRoom: number,
  content: Content,
  catchesOf: (fishId: string) => number,
): EarnersPlan {
  const { income, habitats } = content.aquarium;
  const place = (fish: Earner, tank: string | undefined): Placed[] => {
    const species = content.fish.find(({ id }) => id === fish.fishId);
    if (!species) return [];
    const alone: EarningFish = { ...fish, habitat: '' };
    const worth = totalRate(hallRates([alone], content, catchesOf).values()).coins;
    const home = habitats.find(({ area }) => area === species.area)?.id;
    return [{ ...fish, tank, long: fishLength(species, fish.grams), worth, home }];
  };
  const inTanks = held.flatMap(({ tankId, fish }) => place(fish, tankId));
  const inBag = bag.flatMap((fish) => place(fish, undefined));
  const stay = inTanks.filter(({ favourite }) => favourite);
  const free = new Map(
    tanks.map(({ id, holds }) => [id, holds - stay.filter(({ tank }) => tank === id).length]),
  );

  const choose = (from: readonly Placed[]): Placed[] => chosen(from, stay, tanks, free, income);
  const best = choose([...inTanks, ...inBag].filter(({ favourite }) => !favourite));
  const wanted = choose([...inTanks.filter(({ favourite }) => !favourite), ...inBag]);
  const favourites = wanted.filter(({ favourite }) => favourite).length;

  const rateOf = (at: readonly { fish: Earner; tank: string }[]): number => {
    const earning = at.map(({ fish, tank }) => ({
      ...fish,
      habitat: tanks.find(({ id }) => id === tank)?.habitat ?? '',
    }));
    return totalRate(hallRates(earning, content, catchesOf).values()).coins;
  };
  const before = rateOf(held.map(({ fish, tankId }) => ({ fish, tank: tankId })));
  const nothing: EarnersPlan = { moves: [], put: 0, taken: 0, before, after: before, favourites };

  // The best first, each to the habitat of its own waters if one is free and the rest still fit.
  const left = new Map(free);
  const to = new Map<string, string | null>();
  const settle = (fish: Placed, tank: string): void => {
    to.set(fish.id, tank);
    left.set(tank, (left.get(tank) ?? 0) - 1);
  };
  best.forEach((fish, i) => {
    const rest = best.slice(i + 1);
    const ways = tanks
      .filter((tank) => tank.fits >= fish.long && (left.get(tank.id) ?? 0) > 0)
      .map((tank) => ({
        tank,
        rank: (tank.habitat === fish.home ? 0 : 2) + (tank.id === fish.tank ? 0 : 1),
      }))
      // Of tanks as good, the smallest that will do: a long fish may want the other.
      .sort((a, b) => a.rank - b.rank || a.tank.fits - b.tank.fits);
    const way = ways.find(({ tank }) => {
      const then = new Map(left).set(tank.id, (left.get(tank.id) ?? 0) - 1);
      return doFit(rest, tanks, then);
    });
    if (way) settle(fish, way.tank.id);
  });
  // Whoever swam there and is not among them stays, if there is still a place, or moves over.
  const others = inTanks
    .filter(({ id, favourite }) => !favourite && !to.has(id))
    .sort((a, b) => b.worth - a.worth);
  for (const fish of others) {
    const own = tanks.find(({ id }) => id === fish.tank);
    if (own && (left.get(own.id) ?? 0) > 0) settle(fish, own.id);
  }
  for (const fish of others) {
    if (to.has(fish.id)) continue;
    const room = tanks
      .filter((tank) => tank.fits >= fish.long && (left.get(tank.id) ?? 0) > 0)
      .sort((a, b) => a.fits - b.fits)[0];
    if (room) settle(fish, room.id);
    else to.set(fish.id, null);
  }

  const loose = [...inTanks, ...inBag].filter(({ favourite }) => !favourite);
  const moves = loose.flatMap(({ id, tank }) => {
    const goes = to.get(id) ?? null;
    return goes === (tank ?? null) ? [] : [{ id, to: goes }];
  });
  const put = moves.filter(({ id }) => inBag.some((one) => one.id === id)).length;
  const taken = moves.filter(({ to: goes }) => goes === null).length;
  const after = rateOf(
    [...inTanks, ...inBag].flatMap((fish) => {
      const tank = fish.favourite ? fish.tank : (to.get(fish.id) ?? undefined);
      return tank === undefined ? [] : [{ fish, tank }];
    }),
  );
  // Never for nothing, and never into a bag that has no room for what gives way.
  if (after < before + 0.5 || taken - put > Math.max(0, bagRoom)) return nothing;
  return { moves, put, taken, before, after, favourites };
}

/** Whether all of these find a place at once: the longest have the fewest tanks to choose from. */
function doFit(
  fish: readonly Placed[],
  tanks: readonly OwnTank[],
  free: ReadonlyMap<string, number>,
): boolean {
  // Each tank takes all that a smaller one does, so it is enough to count from the longest down.
  const long = fish.map((one) => one.long).sort((a, b) => b - a);
  return long.every((least, i) => {
    const places = tanks
      .filter(({ fits }) => fits >= least)
      .reduce((sum, { id }) => sum + (free.get(id) ?? 0), 0);
    return places >= i + 1;
  });
}

/** Those that would earn the most together, beside the favourites that stay. */
function chosen(
  from: readonly Placed[],
  stay: readonly Placed[],
  tanks: readonly OwnTank[],
  free: ReadonlyMap<string, number>,
  income: Content['aquarium']['income'],
): Placed[] {
  const out: Placed[] = [];
  const pool = [...from].sort((a, b) => b.worth - a.worth || (a.id < b.id ? -1 : 1));
  const gone = new Set<string>();
  /** What an hour brings of all these together: the best few, and less of each further one of a kind. */
  const brings = (all: readonly Placed[]): number => {
    const times = new Map<string, number>();
    return [...all]
      .sort((a, b) => b.worth - a.worth)
      .map(({ fishId, worth }) => {
        const share = times.get(fishId) ?? 1;
        times.set(fishId, share * income.duplicate);
        return worth * share;
      })
      .sort((a, b) => b - a)
      .slice(0, income.earners)
      .reduce((sum, one) => sum + one, 0);
  };
  while (out.length < income.earners) {
    const now = brings([...stay, ...out]);
    let best: { fish: Placed; more: number } | undefined;
    const looked = new Set<string>();
    for (const fish of pool) {
      if (gone.has(fish.id)) continue;
      // No later one brings more than it is worth by itself.
      if (best && fish.worth <= best.more) break;
      // Of a kind, only the best that is left can be the next.
      if (looked.has(fish.fishId)) continue;
      if (!doFit([...out, fish], tanks, free)) {
        gone.add(fish.id);
        continue;
      }
      looked.add(fish.fishId);
      const more = brings([...stay, ...out, fish]) - now;
      if (!best || more > best.more) best = { fish, more };
    }
    if (!best || best.more <= 0) break;
    out.push(best.fish);
    gone.add(best.fish.id);
  }
  return out;
}
