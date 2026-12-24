import type { FishSpecies, Place, Rarity } from '@fishly/content';
import type { PouchView } from './stock.ts';
import type { FishVariant } from './variants.ts';
import type { FishSize } from './weight.ts';

/**
 * The fish bag, coins and gear, as the room tells one player about them.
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
  /** Somebody would like one of these, and it was landed since they said so. */
  fresh?: true;
  /** Who caught it, for one that came by a trade: their name today, or "another angler". */
  catcher?: string;
  /** Milliseconds until it may be traded on, for one that came by a trade a short while ago. */
  rests?: number;
}

/** What has come in on one rod since that was first counted. */
export interface RodRecord {
  landed: number;
  /** Shiny, Blessed or in a coat. */
  special: number;
  /** The heaviest, and which fish it was. */
  grams: number;
  fishId: string;
}

/** What was landed with a rod so far, with a few more fish. */
export function withLanded(
  before: RodRecord | undefined,
  fish: readonly ({ fishId: string; grams: number } & FishVariant)[],
): RodRecord | undefined {
  let record = before;
  for (const { fishId, grams, shiny, blessed, coat } of fish) {
    const { landed, special, ...heaviest } = record ?? { landed: 0, special: 0, grams: 0, fishId };
    record = {
      ...(grams > heaviest.grams ? { grams, fishId } : heaviest),
      landed: landed + 1,
      special: special + (shiny || blessed || coat ? 1 : 0),
    };
  }
  return record;
}

/** Everything the player carries. */
export interface BagView extends PouchView {
  coins: number;
  /** The bag in use, by its id in the game data, and how many fish it holds. */
  bagId: string;
  capacity: number;
  /** Oldest first. */
  fish: BagFish[];
  /** Ids of the rods the player owns, in the game data's order. */
  rods: string[];
  /** What has come in on each rod, by its id. One that is not here has landed nothing since it is counted. */
  landedWith: Record<string, RodRecord>;
  /** The baits the player has any of, in the game data's order. */
  baits: { id: string; count: number }[];
  /** The bait that goes on the hook, if any. */
  bait: string | null;
  /** Ids of the bobbers the player owns, and the one in use. */
  bobbers: string[];
  bobber: string;
  /** Ids of the charms the player has earned, and those worn. */
  charms: string[];
  worn: string[];
  /** Ids of the boats the player owns, in the game data's order. */
  boats: string[];
}

/** What a purchase or a reward was. */
export type ThingKind =
  'rod' | 'bait' | 'bobber' | 'charm' | 'bag' | 'boat' | 'decor' | 'trap' | 'key';
export interface Thing {
  kind: ThingKind;
  id: string;
}

/** How many pieces of bait may be bought at once, and held of one kind. */
export const BAIT_PACKS = [1, 10, 50] as const;
export const MOST_BAIT = 999;

/** From the browser. */
export type BagRequest =
  | { type: 'sell'; itemId: string }
  /** Every fish not marked as a favourite, or only those of a rarity and the ones below it. */
  | { type: 'sellAll'; upTo?: string }
  /** Let a fish go for nothing, to make room. */
  | { type: 'release'; itemId: string }
  | { type: 'favourite'; itemId: string; on: boolean }
  | { type: 'buy'; rodId: string }
  | { type: 'buyBait'; baitId: string; count: number }
  | { type: 'buyBobber'; bobberId: string }
  /** The next larger bag. Named, so that pressing twice cannot buy two. */
  | { type: 'buyBag'; bagId: string }
  | { type: 'buyBoat'; boatId: string }
  /** Put a bait on the hook from the next cast, or with null fish with none. */
  | { type: 'bait'; baitId: string | null }
  | { type: 'bobber'; bobberId: string }
  | { type: 'charm'; charmId: string; on: boolean };

/**
 * Why a request was turned down. `away`: not at the merchant or shop it needs.
 * `favourite`: a favourite cannot be sold or let go. `coins`: not enough.
 * `level`: it needs a higher level. `owned`: already the player's.
 * `unknown`: no such thing, or not theirs. `full`: no more of a bait can be
 * held. `slots`: every charm slot is taken, or none is open yet. `order`: a
 * smaller bag comes first.
 */
export type BagProblem =
  | 'away'
  | 'favourite'
  | 'coins'
  | 'level'
  | 'owned'
  | 'unknown'
  | 'empty'
  | 'full'
  | 'slots'
  | 'order'
  /** Something has to be done first, as with a rod that needs part of a page. */
  | 'needs'
  /** A main rod waits for its deed (`Quest.opens`). */
  | 'deed'
  /** A trade is open: nothing the player carries changes until it is over. */
  | 'trading';

/** From the room. */
export type BagMessage =
  /** What the player carries now: on joining, and after every change. */
  | { type: 'bag'; bag: BagView }
  /** Fish sold, and the coins they brought. Followed by the new bag. */
  | { type: 'sold'; count: number; coins: number }
  /** Something bought, and how many. Followed by the new bag. */
  | ({ type: 'bought'; count: number } & Thing)
  /** Charms, bobbers and boats earned, by a catch or before they existed. Followed by the new bag. */
  | { type: 'earned'; things: Thing[] }
  | { type: 'refused'; problem: BagProblem };

const ITEM_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const CONTENT_ID = /^[a-z0-9-]{1,40}$/;

/** A request from a browser, or nothing if it is not one. */
export function readBagRequest(value: unknown): BagRequest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const message = value as Record<string, unknown>;
  const isId = (id: unknown): id is string => typeof id === 'string' && CONTENT_ID.test(id);
  const itemId = typeof message.itemId === 'string' && ITEM_ID.test(message.itemId);
  switch (message.type) {
    case 'sellAll':
      if (message.upTo === undefined) return { type: 'sellAll' };
      return isId(message.upTo) ? { type: 'sellAll', upTo: message.upTo } : undefined;
    case 'sell':
    case 'release':
      return itemId ? { type: message.type, itemId: message.itemId as string } : undefined;
    case 'favourite':
      return itemId && typeof message.on === 'boolean'
        ? { type: 'favourite', itemId: message.itemId as string, on: message.on }
        : undefined;
    case 'buy':
      return isId(message.rodId) ? { type: 'buy', rodId: message.rodId } : undefined;
    case 'buyBait':
      return isId(message.baitId) && BAIT_PACKS.some((pack) => pack === message.count)
        ? { type: 'buyBait', baitId: message.baitId, count: message.count as number }
        : undefined;
    case 'buyBag':
      return isId(message.bagId) ? { type: 'buyBag', bagId: message.bagId } : undefined;
    case 'buyBoat':
      return isId(message.boatId) ? { type: 'buyBoat', boatId: message.boatId } : undefined;
    case 'buyBobber':
    case 'bobber':
      return isId(message.bobberId)
        ? { type: message.type, bobberId: message.bobberId }
        : undefined;
    case 'bait':
      return isId(message.baitId) || message.baitId === null
        ? { type: 'bait', baitId: message.baitId }
        : undefined;
    case 'charm':
      return isId(message.charmId) && typeof message.on === 'boolean'
        ? { type: 'charm', charmId: message.charmId, on: message.on }
        : undefined;
    default:
      return undefined;
  }
}

/**
 * The fish that Sell all takes: every one but the favourites, or with `upTo`
 * only those of that rarity and the ones below it. The room and the page both
 * ask this, so the button shows what will happen. A fish whose species is no
 * longer in the game goes only with everything.
 */
export function sellable<F extends { fishId: string; favourite: boolean }>(
  carried: Iterable<F>,
  upTo: string | undefined,
  content: { fish: readonly FishSpecies[]; rarities: readonly Rarity[] },
): F[] {
  const selling = [...carried].filter((fish) => !fish.favourite);
  if (upTo === undefined) return selling;
  const most = content.rarities.findIndex((rarity) => rarity.id === upTo);
  const taken = new Set<string>(content.rarities.slice(0, most + 1).map((rarity) => rarity.id));
  return selling.filter((fish) => {
    const species = content.fish.find((entry) => entry.id === fish.fishId);
    return species !== undefined && taken.has(species.rarity);
  });
}

/** Whether a spot is within reach of one of these places in an area. */
export function withinReach(places: readonly Place[], area: string, x: number, z: number): boolean {
  return places.some(
    (place) => place.area === area && Math.hypot(place.x - x, place.z - z) <= place.reach,
  );
}
