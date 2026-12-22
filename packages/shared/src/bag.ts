import type { Place } from '@fishly/content';
import type { FishVariant } from './variants.ts';
import type { FishSize } from './weight.ts';

/**
 * The fish bag, coins and rods, as the room tells one player about them.
 * The room decides every sale and purchase; the browser asks and shows.
 */

/** A fish in the bag. Its species is known: it was revealed when caught. */
export interface BagFish extends FishVariant {
  /** The item's id, to name it in a request. */
  id: string;
  fishId: string;
  grams: number;
  size: FishSize;
  /** Coins the merchant pays for it. */
  value: number;
  /** Never sold by Sell all, and not sold or let go until unmarked. */
  favourite: boolean;
}

/** Everything the player carries. */
export interface BagView {
  coins: number;
  /** How many fish the bag holds. */
  capacity: number;
  /** Oldest first. */
  fish: BagFish[];
  /** Ids of the rods the player owns, in the game data's order. */
  rods: string[];
}

/** From the browser. */
export type BagRequest =
  | { type: 'sell'; itemId: string }
  /** Every fish not marked as a favourite. */
  | { type: 'sellAll' }
  /** Let a fish go for nothing, to make room. */
  | { type: 'release'; itemId: string }
  | { type: 'favourite'; itemId: string; on: boolean }
  | { type: 'buy'; rodId: string };

/**
 * Why a request was turned down. `away`: not at a merchant or rod shop.
 * `favourite`: a favourite cannot be sold or let go. `coins`: not enough.
 * `level`: the rod needs a higher level. `owned`: already the player's.
 * `unknown`: no such fish or rod.
 */
export type BagProblem = 'away' | 'favourite' | 'coins' | 'level' | 'owned' | 'unknown' | 'empty';

/** From the room. */
export type BagMessage =
  /** What the player carries now: on joining, and after every change. */
  | { type: 'bag'; bag: BagView }
  /** Fish sold, and the coins they brought. Followed by the new bag. */
  | { type: 'sold'; count: number; coins: number }
  /** A rod bought. Followed by the new bag. */
  | { type: 'bought'; rodId: string }
  | { type: 'refused'; problem: BagProblem };

const ITEM_ID = /^[0-9a-f-]{36}$/;
const CONTENT_ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readBagRequest(value: unknown): BagRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  const itemId = typeof message.itemId === 'string' && ITEM_ID.test(message.itemId);
  switch (message.type) {
    case 'sellAll':
      return { type: 'sellAll' };
    case 'sell':
    case 'release':
      return itemId ? { type: message.type, itemId: message.itemId as string } : undefined;
    case 'favourite':
      return itemId && typeof message.on === 'boolean'
        ? { type: 'favourite', itemId: message.itemId as string, on: message.on }
        : undefined;
    case 'buy':
      return typeof message.rodId === 'string' && CONTENT_ID.test(message.rodId)
        ? { type: 'buy', rodId: message.rodId }
        : undefined;
    default:
      return undefined;
  }
}

/** Whether a spot is within reach of one of these places in an area. */
export function withinReach(places: readonly Place[], area: string, x: number, z: number): boolean {
  return places.some(
    (place) => place.area === area && Math.hypot(place.x - x, place.z - z) <= place.reach,
  );
}
