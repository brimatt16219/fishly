import type { Content } from '@fishly/content/secret';
import {
  type BagProblem,
  type BagView,
  type CaughtFish,
  masterySale,
  saleValue,
  variantOf,
  variantPrices,
} from '@fishly/shared';
import type { SavedFish } from '../db/PlayerStore.ts';

/** What a player brings to the room: from the database, or nothing for a new stand-in. */
export interface Carried {
  coins: number;
  fish: readonly SavedFish[];
  rods: readonly string[];
}

/** A sale the bag agreed to: these fish go, for these coins. */
export type Sale =
  { ok: true; itemIds: string[]; coins: number } | { ok: false; problem: BagProblem };

export type Purchase =
  { ok: true; rodId: string; price: number } | { ok: false; problem: BagProblem };

export type Done = { ok: true } | { ok: false; problem: BagProblem };

/**
 * One player's fish bag, coins and rods, as the room keeps them while they
 * play. It decides whether a sale, a release or a purchase may happen and
 * changes itself at once; the room writes the same change to the database,
 * in order. Where a player must stand is the room's to check.
 */
export class Bag {
  private readonly content: Content;
  private readonly fish = new Map<string, SavedFish>();
  private readonly rods = new Set<string>();
  private readonly catchesOf: (fishId: string) => number;
  private coinsHeld: number;

  /** `catchesOf`: how many of a species the player has caught, for what mastery adds to its price. */
  constructor(
    content: Content,
    carried?: Carried,
    catchesOf: (fishId: string) => number = () => 0,
  ) {
    this.content = content;
    this.catchesOf = catchesOf;
    this.coinsHeld = carried?.coins ?? 0;
    for (const fish of carried?.fish ?? []) this.fish.set(fish.id, { ...fish });
    for (const rodId of carried?.rods ?? []) this.rods.add(rodId);
  }

  get coins(): number {
    return this.coinsHeld;
  }

  get capacity(): number {
    return this.content.shops.bagSize;
  }

  /** No room for another fish: casting waits until one is sold or let go. */
  get full(): boolean {
    return this.fish.size >= this.capacity;
  }

  /** Every player owns the rods that cost nothing, and those they bought. */
  owns(rodId: string): boolean {
    const rod = this.content.rods.find((entry) => entry.id === rodId);
    return rod !== undefined && (rod.price === 0 || this.rods.has(rod.id));
  }

  /** A landed fish, under the item id the room gave it. */
  add(itemId: string, caught: CaughtFish): void {
    this.fish.set(itemId, {
      id: itemId,
      fishId: caught.fishId,
      grams: caught.grams,
      size: caught.size,
      clean: caught.clean,
      favourite: false,
      ...variantOf(caught),
    });
  }

  /**
   * What the merchant pays for a fish: the game data's price, as every
   * merchant pays, times what its variant is worth, and a little more for a
   * species the player has mastered.
   */
  valueOf(fish: SavedFish): number {
    const species = this.content.fish.find((entry) => entry.id === fish.fishId);
    // A species since taken out of the game still sells for something.
    if (!species) return 1;
    const { rules, book, variants } = this.content;
    return saleValue(species.pricePerKg, fish.grams, rules, [
      ...variantPrices(fish, variants),
      ...masterySale(this.catchesOf(species.id), book),
    ]);
  }

  sell(itemId: string): Sale {
    const fish = this.fish.get(itemId);
    if (!fish) return { ok: false, problem: 'unknown' };
    if (fish.favourite) return { ok: false, problem: 'favourite' };
    return this.take([fish]);
  }

  /** Every fish but the favourites. */
  sellAll(): Sale {
    const selling = [...this.fish.values()].filter((fish) => !fish.favourite);
    if (selling.length === 0) return { ok: false, problem: 'empty' };
    return this.take(selling);
  }

  release(itemId: string): Done {
    const fish = this.fish.get(itemId);
    if (!fish) return { ok: false, problem: 'unknown' };
    if (fish.favourite) return { ok: false, problem: 'favourite' };
    this.fish.delete(itemId);
    return { ok: true };
  }

  favourite(itemId: string, on: boolean): Done {
    const fish = this.fish.get(itemId);
    if (!fish) return { ok: false, problem: 'unknown' };
    fish.favourite = on;
    return { ok: true };
  }

  /** Buys a rod sold in a shop, for a player of this level. */
  buy(rodId: string, level: number): Purchase {
    const rod = this.content.rods.find((entry) => entry.id === rodId);
    if (!rod) return { ok: false, problem: 'unknown' };
    if (this.owns(rod.id)) return { ok: false, problem: 'owned' };
    if (rod.soldIn === null) return { ok: false, problem: 'unknown' };
    if (level < rod.level) return { ok: false, problem: 'level' };
    if (this.coinsHeld < rod.price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= rod.price;
    this.rods.add(rod.id);
    return { ok: true, rodId: rod.id, price: rod.price };
  }

  view(): BagView {
    return {
      coins: this.coinsHeld,
      capacity: this.capacity,
      fish: [...this.fish.values()].map((fish) => ({
        id: fish.id,
        fishId: fish.fishId,
        grams: fish.grams,
        size: fish.size,
        value: this.valueOf(fish),
        favourite: fish.favourite,
        ...variantOf(fish),
      })),
      rods: this.content.rods.filter((rod) => this.owns(rod.id)).map((rod) => rod.id),
    };
  }

  private take(selling: readonly SavedFish[]): Sale {
    let coins = 0;
    for (const fish of selling) {
      coins += this.valueOf(fish);
      this.fish.delete(fish.id);
    }
    this.coinsHeld += coins;
    return { ok: true, itemIds: selling.map((fish) => fish.id), coins };
  }
}
