import type { ShrineRules } from '@fishly/content';

/**
 * What the page and the room say about the shrine: offerings for the whole
 * server, and the blue light that leads whoever follows it back there.
 */

export type ShrineRequest =
  /** Asks how things stand, on opening the panel. */
  | { type: 'look' }
  /** Lays these fish in the bowl for a wish, and coins for whatever they do not cover. `stir` is the boss's meter. */
  | { type: 'offer'; wish: string; fish: string[] }
  /** Follows the blue light the player stands by. */
  | { type: 'follow' };

/**
 * Why nothing came of an offering. `away`: not at the shrine. `rests`: that
 * wish was granted less than a day ago. `held`: a sky somebody paid for holds.
 * `rare`: a rare sky is over everybody, and no other sky or hour is given before
 * it is done. `already`: it is so now. `busy`: the bell rings, or something great is
 * awake. `coins`: not enough. `fish`: one of them is not there to give.
 * `full`: the meter takes no more gifts now. `trading`: a trade is open.
 */
export type ShrineProblem =
  | 'away'
  | 'rests'
  | 'held'
  | 'rare'
  | 'already'
  | 'busy'
  | 'coins'
  | 'fish'
  | 'full'
  | 'unknown'
  | 'trading';

/** One wish as it stands: whether it may be asked, and if not why and for how many seconds. */
export interface WishView {
  id: string;
  problem?: ShrineProblem;
  seconds?: number;
  /** How many minutes the giver would get of it. */
  minutes?: number;
}

export type ShrineMessage =
  | {
      type: 'shrine';
      wishes: WishView[] /** How full the Stir is, and how much of it gifts may still fill; left out while nothing stirs. */;
      stir?: { full: number; gifts: number };
    }
  /** Told to everybody. */
  | { type: 'granted'; wish: string; by: string }
  /** The player woke at the shrine: why. */
  | { type: 'woke'; words: string }
  | { type: 'refused'; problem: ShrineProblem };

const ID = /^[a-z0-9-]{1,40}$/;
const ITEM = /^[A-Za-z0-9-]{1,64}$/;
/** The most fish laid in the bowl at once. */
export const MOST_OFFERED = 30;

export function readShrineRequest(value: unknown): ShrineRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const { type, wish, fish } = value as Record<string, unknown>;
  if (type === 'look' || type === 'follow') return { type };
  if (type !== 'offer' || typeof wish !== 'string' || !ID.test(wish)) return undefined;
  if (!Array.isArray(fish) || fish.length > MOST_OFFERED) return undefined;
  const ids = fish.filter((id): id is string => typeof id === 'string' && ITEM.test(id));
  if (ids.length !== fish.length || new Set(ids).size !== ids.length) return undefined;
  return { type: 'offer', wish, fish: ids };
}

/** The price of a wish, or of one gift to the Stir. */
export function priceOf(rules: ShrineRules, wish: string): number | undefined {
  if (wish === 'stir') return rules.stir.price;
  return rules.wishes.find(({ id }) => id === wish)?.price;
}

/** The blue light that hangs at an hour, if any: its place in the list. */
export function lightAt({ lights }: ShrineRules, hour: number): number | undefined {
  const index = lights.findIndex(({ from, to }) =>
    from < to ? hour >= from && hour < to : hour >= from || hour < to,
  );
  return index < 0 ? undefined : index;
}
