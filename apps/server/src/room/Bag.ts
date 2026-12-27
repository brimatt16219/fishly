import type { BagSize, Bait, Boat, Bobber, MadeKind } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  type BagFish,
  type BagProblem,
  type BagView,
  type BookRecord,
  type CaughtFish,
  charmSlots,
  type Deeds,
  deedFor,
  type Findings,
  isEarned,
  type Loadout,
  type Maker,
  MOST_BAIT,
  masterySale,
  type Rate,
  type RodRecord,
  saleValue,
  sellable,
  type Thing,
  toHandOver,
  variantOf,
  variantPrices,
  withLanded,
} from '@fishly/shared';
import type { SavedFish } from '../db/PlayerStore.ts';
import { Pouch, type SavedStock, type Stock } from './Pouch.ts';

/** What a player brings to the room: from the database, or nothing for a new stand-in. */
export interface Carried {
  coins: number;
  fish: readonly SavedFish[];
  rods: readonly string[];
  /** What came in on each of them. */
  landedWith?: Readonly<Record<string, RodRecord>>;
  /** Gear besides the rod. Left out for a player who has none. */
  baits?: Readonly<Record<string, number>>;
  bobbers?: readonly string[];
  bags?: readonly string[];
  boats?: readonly string[];
  charms?: readonly string[];
  /** What was in use, unchecked: whatever is no longer theirs is dropped. */
  bait?: string | null;
  bobber?: string | null;
  worn?: readonly string[];
  /** Parts and relics, by id. */
  stock?: Readonly<Record<string, SavedStock>>;
  /** Trap kinds, nets and key things made, and the recipe followed, unchecked. */
  traps?: readonly string[];
  nets?: readonly string[];
  keys?: readonly string[];
  recipe?: string | null;
}

/** What a deed costs: coins, parts or relics by id, and fish out of the bag. */
export interface Price {
  coins?: number;
  stock?: Stock;
  fish?: readonly SavedFish[];
  bait?: { id: string; count: number };
}

/** A sale the bag agreed to: these fish go, for these coins. */
export type Sale =
  | {
      ok: true;
      itemIds: string[];
      coins: number;
      /** Of those, the coins for fish that came on the player's own line and never changed hands. */
      onLine: number;
    }
  | { ok: false; problem: BagProblem };

export type Purchase =
  { ok: true; id: string; count: number; price: number } | { ok: false; problem: BagProblem };

/** What one side of a trade hands over. */
export interface Handed {
  fish: readonly SavedFish[];
  bobbers: readonly string[];
  bait: Readonly<Record<string, number>>;
  parts: Stock;
}

/** What goes into the shrine's bowl: these fish and these coins. */
export type Offering =
  { ok: true; itemIds: string[]; coins: number } | { ok: false; problem: 'fish' | 'coins' };

export type Done = { ok: true } | { ok: false; problem: BagProblem };

/**
 * One player's fish bag, coins and gear, as the room keeps them while they
 * play. It decides whether a sale, a release or a purchase may happen and
 * changes itself at once; the room writes the same change to the database,
 * in order. Where a player must stand is the room's to check.
 */
export class Bag {
  /** Crafting parts and relics, which take no room among the fish. */
  readonly pouch: Pouch;
  private readonly content: Content;
  private readonly fish = new Map<string, SavedFish>();
  private readonly rods = new Set<string>();
  private readonly landedWith: Map<string, RodRecord>;
  private readonly baits = new Map<string, number>();
  private readonly bobbers = new Set<string>();
  private readonly charms = new Set<string>();
  private readonly boats = new Set<string>();
  /** What the workbench made that is neither worn nor held: traps, nets and key things. */
  private readonly traps = new Set<string>();
  private readonly nets = new Set<string>();
  private readonly keys = new Set<string>();
  /** The recipe whose parts are counted under the player panel, if any. */
  private recipeId: string | null = null;
  /** The place of the largest bag owned in the game data's list. */
  private bagStep = 0;
  /** In use: the bait for the next cast, the bobber, and the charms in the order put on. */
  private baitId: string | null = null;
  private bobberId: string;
  private worn: string[] = [];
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
    this.pouch = new Pouch(content, carried?.stock);
    this.coinsHeld = carried?.coins ?? 0;
    this.landedWith = new Map(Object.entries(carried?.landedWith ?? {}));
    for (const fish of carried?.fish ?? []) this.fish.set(fish.id, { ...fish });
    for (const rodId of carried?.rods ?? []) this.rods.add(rodId);
    for (const [id, count] of Object.entries(carried?.baits ?? {})) this.baits.set(id, count);
    for (const id of carried?.bobbers ?? []) this.bobbers.add(id);
    for (const id of carried?.charms ?? []) this.charms.add(id);
    for (const id of carried?.boats ?? []) this.boats.add(id);
    for (const id of carried?.traps ?? []) this.traps.add(id);
    for (const id of carried?.nets ?? []) this.nets.add(id);
    for (const id of carried?.keys ?? []) this.keys.add(id);
    for (const id of carried?.bags ?? []) {
      this.bagStep = Math.max(
        this.bagStep,
        content.bags.findIndex((bag) => bag.id === id),
      );
    }
    const first = content.bobbers[0];
    if (!first) throw new Error('The game data has no bobbers');
    this.bobberId = first.id;
    if (carried?.recipe) this.follow(carried.recipe);
    if (carried?.bobber) this.useBobber(carried.bobber);
    if (carried?.bait) this.useBait(carried.bait);
    // Slots only ever open, so what was worn may still be, if it is still in the game.
    this.worn = (carried?.worn ?? []).filter((id) => this.charmOf(id) && this.charms.has(id));
  }

  get coins(): number {
    return this.coinsHeld;
  }

  get capacity(): number {
    return this.size.holds;
  }

  /** The bag in use: the largest one owned. */
  private get size(): BagSize {
    const size = this.content.bags[this.bagStep];
    if (!size) throw new Error('The game data has no bags');
    return size;
  }

  /** No room for another fish: casting waits until one is sold or let go. */
  get full(): boolean {
    return this.fish.size >= this.capacity;
  }

  get list(): SavedFish[] {
    return [...this.fish.values()];
  }

  /** How many more fish there is room for. */
  get room(): number {
    return Math.max(0, this.capacity - this.fish.size);
  }

  /** Every rod the player owns, by id. */
  get rodIds(): string[] {
    return this.content.rods.filter(({ id }) => this.owns(id)).map(({ id }) => id);
  }

  /** Every player owns the first rod of the main path, and those they bought, made or won. */
  owns(rodId: string): boolean {
    const rod = this.content.rods.find((entry) => entry.id === rodId);
    if (!rod) return false;
    // A rod that is made or won has no price either, and is nobody's until then.
    return this.rods.has(rod.id) || (rod.path === 'main' && rod.price === 0);
  }

  /** A landed fish, under the item id the room gave it. */
  add(itemId: string, caught: CaughtFish, onLine = true): void {
    this.fish.set(itemId, {
      id: itemId,
      fishId: caught.fishId,
      grams: caught.grams,
      size: caught.size,
      clean: caught.clean,
      favourite: false,
      landedAt: Date.now(),
      ...(!onLine && { offLine: true as const }),
      ...variantOf(caught),
    });
  }

  /**
   * What the merchant pays for a fish: the game data's price, as every
   * merchant pays, times what its variant is worth, and a little more for a
   * species the player has mastered.
   */
  valueOf(fish: SavedFish): number {
    return this.priceOf(fish, masterySale(this.catchesOf(fish.fishId), this.content.book));
  }

  /** What the merchant pays anybody for a fish: what it counts as in a trade. */
  worthOf(fish: SavedFish): number {
    return this.priceOf(fish, []);
  }

  private priceOf(fish: SavedFish, more: readonly number[]): number {
    const species = this.content.fish.find((entry) => entry.id === fish.fishId);
    // A species since taken out of the game still sells for something.
    if (!species) return 1;
    const { rules, variants } = this.content;
    return saleValue(species.pricePerKg, fish.grams, rules, [
      ...variantPrices(fish, variants),
      ...more,
    ]);
  }

  /** A fish as the page is shown it, at this price. */
  fishView(fish: SavedFish, value = this.valueOf(fish)): BagFish {
    const { tradedAt, catcher } = fish;
    const keeps = this.content.social.trading.keepHours * 60 * 60_000;
    const rests = tradedAt === undefined ? 0 : tradedAt + keeps - Date.now();
    return {
      id: fish.id,
      fishId: fish.fishId,
      grams: fish.grams,
      size: fish.size,
      value,
      favourite: fish.favourite,
      ...variantOf(fish),
      ...(catcher !== undefined && { catcher }),
      ...(rests > 0 && { rests }),
    };
  }

  /** How many pieces of a bait there are. */
  baitCount(baitId: string): number {
    return this.baits.get(baitId) ?? 0;
  }

  hasBobber(bobberId: string): boolean {
    const bobber = this.bobberOf(bobberId);
    return bobber !== undefined && this.ownsBobber(bobber);
  }

  /** Whether a fish with this coat on is in the bag. */
  hasCoat(coat: string): boolean {
    return [...this.fish.values()].some((fish) => fish.coat === coat);
  }

  get fishCount(): number {
    return this.fish.size;
  }

  /** Lets go of what was given away in a trade, once the database has moved it. Says whether the hook is bare now. */
  gave({ fish, bobbers, bait, parts }: Handed): boolean {
    this.pouch.take(parts);
    for (const { id } of fish) this.fish.delete(id);
    for (const id of bobbers) this.bobbers.delete(id);
    for (const [id, count] of Object.entries(bait)) {
      this.baits.set(id, Math.max(0, this.baitCount(id) - count));
    }
    const bare = this.baitId !== null && this.baitCount(this.baitId) === 0;
    if (bare) this.baitId = null;
    return bare;
  }

  /** Takes in what a trade brought. */
  got({ fish, bobbers, bait, parts }: Handed): void {
    this.pouch.add(parts);
    for (const one of fish) this.fish.set(one.id, one);
    for (const id of bobbers) this.bobbers.add(id);
    for (const [id, count] of Object.entries(bait)) this.baits.set(id, this.baitCount(id) + count);
  }

  /** A rod or a bobber from somewhere other than a shop, already saved. */
  gotGear(kind: 'rod' | 'bobber', id: string): void {
    (kind === 'rod' ? this.rods : this.bobbers).add(id);
  }

  sell(itemId: string): Sale {
    const fish = this.fish.get(itemId);
    if (!fish) return { ok: false, problem: 'unknown' };
    if (fish.favourite) return { ok: false, problem: 'favourite' };
    return this.take([fish]);
  }

  /** Every fish but the favourites, or only those up to a rarity. */
  sellAll(upTo?: string): Sale {
    const selling = sellable(this.fish.values(), upTo, this.content);
    if (selling.length === 0) return { ok: false, problem: 'empty' };
    return this.take(selling);
  }

  /** Pays for something the bag does not hold, such as a tank. Says whether the coins were there. */
  spend(price: number): boolean {
    if (this.coinsHeld < price) return false;
    this.coinsHeld -= price;
    return true;
  }

  /** Coins that came back: what they were for could not be had. */
  refund(coins: number): void {
    this.coinsHeld += coins;
  }

  /**
   * Takes what a deed costs out of memory before the database is asked, so that
   * nothing else can spend it in the meantime. `putBack` undoes it if the answer is no.
   */
  setAside({ coins = 0, stock = {}, fish = [], bait }: Price): void {
    this.coinsHeld -= coins;
    if (bait) this.takeBait(bait.id, bait.count);
    this.pouch.take(stock);
    for (const { id } of fish) this.fish.delete(id);
  }

  putBack({ coins = 0, stock = {}, fish = [], bait }: Price): void {
    this.coinsHeld += coins;
    if (bait) this.baits.set(bait.id, this.baitCount(bait.id) + bait.count);
    this.pouch.add(stock);
    for (const one of fish) this.fish.set(one.id, one);
  }

  /**
   * Lays fish in the shrine's bowl for something that costs `price`, each
   * worth `times` what a stall pays for it, and coins for what they do not
   * cover. Nothing goes unless all of it can.
   */
  offer(itemIds: readonly string[], price: number, times: number): Offering {
    const laid: SavedFish[] = [];
    for (const id of itemIds) {
      const fish = this.fish.get(id);
      if (!fish || fish.favourite) return { ok: false, problem: 'fish' };
      laid.push(fish);
    }
    const worth = laid.reduce((sum, fish) => sum + this.valueOf(fish) * times, 0);
    const coins = Math.max(0, price - worth);
    if (coins > this.coinsHeld) return { ok: false, problem: 'coins' };
    for (const { id } of laid) this.fish.delete(id);
    this.coinsHeld -= coins;
    return { ok: true, itemIds: laid.map(({ id }) => id), coins };
  }

  /** Every fish in the bag. */
  get carried(): SavedFish[] {
    return [...this.fish.values()];
  }

  /** A fish in the bag, by its item id. */
  fishOf(itemId: string): SavedFish | undefined {
    return this.fish.get(itemId);
  }

  /** Takes a fish out to live in a tank, and puts one back. */
  moveOut(itemId: string): void {
    this.fish.delete(itemId);
  }

  moveIn(fish: SavedFish): void {
    this.fish.set(fish.id, fish);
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

  /**
   * Buys a rod sold in a shop, for a player of this level. `book` is what
   * they have caught, for a rod that asks for part of a page, and `done` the
   * quests they have finished, for one that asks for its deed.
   */
  buy(
    rodId: string,
    level: number,
    book: Iterable<BookRecord> = [],
    done: readonly string[] = [],
  ): Purchase {
    const rod = this.content.rods.find((entry) => entry.id === rodId);
    if (!rod) return { ok: false, problem: 'unknown' };
    if (this.owns(rod.id)) return { ok: false, problem: 'owned' };
    if (rod.soldIn === null) return { ok: false, problem: 'unknown' };
    if (level < rod.level) return { ok: false, problem: 'level' };
    if (rod.needs && !isEarned(rod.needs, this.content, book)) {
      return { ok: false, problem: 'needs' };
    }
    const deed = deedFor(rod.id, this.content.quests);
    if (deed && !done.includes(deed.id)) return { ok: false, problem: 'deed' };
    if (this.coinsHeld < rod.price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= rod.price;
    this.rods.add(rod.id);
    return { ok: true, id: rod.id, count: 1, price: rod.price };
  }

  buyBait(baitId: string, count: number, level: number): Purchase {
    const bait = this.baitOf(baitId);
    if (!bait || bait.soldIn === null) return { ok: false, problem: 'unknown' };
    if (level < bait.level) return { ok: false, problem: 'level' };
    const held = this.baits.get(bait.id) ?? 0;
    if (held + count > MOST_BAIT) return { ok: false, problem: 'full' };
    const price = bait.price * count;
    if (this.coinsHeld < price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= price;
    this.baits.set(bait.id, held + count);
    return { ok: true, id: bait.id, count, price };
  }

  buyBobber(bobberId: string): Purchase {
    const bobber = this.bobberOf(bobberId);
    if (!bobber) return { ok: false, problem: 'unknown' };
    if (this.ownsBobber(bobber)) return { ok: false, problem: 'owned' };
    if (bobber.soldIn === null) return { ok: false, problem: 'unknown' };
    if (this.coinsHeld < bobber.price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= bobber.price;
    this.bobbers.add(bobber.id);
    return { ok: true, id: bobber.id, count: 1, price: bobber.price };
  }

  /** Buys the next larger bag. They are sold in order, each once. */
  buyBag(bagId: string, level: number): Purchase {
    const step = this.content.bags.findIndex((bag) => bag.id === bagId);
    const bag = this.content.bags[step];
    if (!bag) return { ok: false, problem: 'unknown' };
    if (step <= this.bagStep) return { ok: false, problem: 'owned' };
    if (step > this.bagStep + 1) return { ok: false, problem: 'order' };
    if (level < bag.level) return { ok: false, problem: 'level' };
    if (this.coinsHeld < bag.price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= bag.price;
    this.bagStep = step;
    return { ok: true, id: bag.id, count: 1, price: bag.price };
  }

  get ownsBoat(): boolean {
    return this.boats.size > 0;
  }

  /** A boat of the player's, or nothing if they do not own it. */
  boat(boatId: string): Boat | undefined {
    return this.boats.has(boatId) ? this.boatOf(boatId) : undefined;
  }

  buyBoat(boatId: string, level: number): Purchase {
    const boat = this.boatOf(boatId);
    if (!boat || boat.soldIn === null) return { ok: false, problem: 'unknown' };
    if (this.boats.has(boat.id)) return { ok: false, problem: 'owned' };
    if (level < boat.level) return { ok: false, problem: 'level' };
    if (this.coinsHeld < boat.price) return { ok: false, problem: 'coins' };
    this.coinsHeld -= boat.price;
    this.boats.add(boat.id);
    return { ok: true, id: boat.id, count: 1, price: boat.price };
  }

  /** Pays for a key thing, and it is theirs for good. Says whether they had the coins. */
  buyKey(id: string, price: number): boolean {
    if (this.coinsHeld < price) return false;
    this.coinsHeld -= price;
    this.keys.add(id);
    return true;
  }

  /** Puts a bait on the hook from the next cast, or none. */
  useBait(baitId: string | null): Done {
    if (baitId !== null && !(this.baitOf(baitId) && (this.baits.get(baitId) ?? 0) > 0)) {
      return { ok: false, problem: 'unknown' };
    }
    this.baitId = baitId;
    return { ok: true };
  }

  useBobber(bobberId: string): Done {
    const bobber = this.bobberOf(bobberId);
    if (!bobber || !this.ownsBobber(bobber)) return { ok: false, problem: 'unknown' };
    this.bobberId = bobber.id;
    return { ok: true };
  }

  /** Puts a charm on, if a slot is free at this level, or takes it off. */
  wearCharm(charmId: string, on: boolean, level: number): Done {
    if (!this.charmOf(charmId) || !this.charms.has(charmId)) {
      return { ok: false, problem: 'unknown' };
    }
    const others = this.worn.filter((id) => id !== charmId);
    if (on && others.length >= charmSlots(level, this.content.levels)) {
      return { ok: false, problem: 'slots' };
    }
    this.worn = on ? [...others, charmId] : others;
    return { ok: true };
  }

  /** What the next cast is made with, besides the rod. */
  get loadout(): Loadout {
    const bait = this.baitId === null ? undefined : this.baitOf(this.baitId);
    return {
      ...(bait && { bait }),
      charms: this.worn.flatMap((id) => this.charmOf(id) ?? []),
    };
  }

  /** What is in use, for the database. */
  get gear(): { bait: string | null; bobber: string; worn: readonly string[] } {
    return { bait: this.baitId, bobber: this.bobberId, worn: this.worn };
  }

  /** Takes so many pieces out of the bait box, or as many as there are, and says how many. */
  takeBait(baitId: string, most: number): number {
    const held = this.baits.get(baitId) ?? 0;
    const count = Math.min(held, most);
    this.baits.set(baitId, held - count);
    if (count === held && this.baitId === baitId) this.baitId = null;
    return count;
  }

  /**
   * A bite took a piece of this bait. With the last one gone the hook is
   * bare from the next cast. Says whether the gear in use changed.
   */
  spendBait(baitId: string): { spent: boolean; bare: boolean } {
    const held = this.baits.get(baitId) ?? 0;
    if (held === 0) return { spent: false, bare: false };
    this.baits.set(baitId, held - 1);
    const bare = held === 1 && this.baitId === baitId;
    if (bare) this.baitId = null;
    return { spent: true, bare };
  }

  /**
   * Gives every charm, bobber and boat this book has earned that the player does
   * not have yet, and says which. They are then the player's for good, even
   * if more fish are added to a page they finished.
   */
  earn(book: Iterable<BookRecord>, deeds: Deeds = {}): Thing[] {
    const records = [...book];
    const rods = this.content.rods.filter(({ id }) => this.owns(id)).length;
    const { charms, bobbers, boats } = this.content;
    const things: Thing[] = [];
    for (const charm of charms) {
      if (this.charms.has(charm.id) || !isEarned(charm.earn, this.content, records, deeds))
        continue;
      this.charms.add(charm.id);
      things.push({ kind: 'charm', id: charm.id });
    }
    for (const bobber of bobbers) {
      // None of the hundreds from the kiln is ever earned, so none is asked about at every catch.
      if (!bobber.earn || bobber.blown || this.bobbers.has(bobber.id)) continue;
      if (!isEarned(bobber.earn, this.content, records, deeds)) continue;
      this.bobbers.add(bobber.id);
      things.push({ kind: 'bobber', id: bobber.id });
    }
    for (const rod of this.content.rods) {
      if (!rod.earn || this.rods.has(rod.id)) continue;
      if (!isEarned(rod.earn, this.content, records, { ...deeds, rods })) continue;
      this.rods.add(rod.id);
      things.push({ kind: 'rod', id: rod.id });
    }
    for (const boat of boats) {
      if (!boat.earn || this.boats.has(boat.id)) continue;
      if (!isEarned(boat.earn, this.content, records, deeds)) continue;
      this.boats.add(boat.id);
      things.push({ kind: 'boat', id: boat.id });
    }
    return things;
  }

  /** Puts in coins and bait found at sea. Gives what went in: a full bait box takes no more. */
  keep({ coins, bait }: Findings): Findings {
    const held = this.baits.get(bait.id) ?? 0;
    const count = Math.max(0, Math.min(bait.count, MOST_BAIT - held));
    this.coinsHeld += coins;
    if (count > 0) this.baits.set(bait.id, held + count);
    return { coins, bait: { id: bait.id, count } };
  }

  /** How many more of a bait, or of a crafting part, there is room for. */
  roomForBait(id: string): number {
    return MOST_BAIT - (this.baits.get(id) ?? 0);
  }
  roomForPart(id: string): number {
    return this.content.stock.most - this.pouch.count(id);
  }

  /** Fish of a species that may be handed over to somebody, the lightest first. */
  toGive(fishId: string): SavedFish[] {
    return toHandOver(this.fish.values(), fishId);
  }

  /** Takes out fish handed over to somebody. */
  handOver(itemIds: readonly string[]): void {
    for (const id of itemIds) this.fish.delete(id);
  }

  /** Whether the player has a thing that is made once. */
  ownsMade(kind: MadeKind, id: string): boolean {
    switch (kind) {
      case 'rod':
        return this.owns(id);
      case 'bobber':
        return this.bobbers.has(id);
      case 'charm':
        return this.charms.has(id);
      case 'trap':
        return this.traps.has(id);
      case 'net':
        return this.nets.has(id);
      case 'key':
        return this.keys.has(id);
      default:
        return false;
    }
  }

  /** What the bench may ask after, but for what the player has done. */
  get asMaker(): Omit<Maker<SavedFish>, 'level' | 'hasDone'> {
    return {
      coins: this.coinsHeld,
      pouch: this.pouch.held,
      fish: this.fish.values(),
      owns: (kind, id) => this.ownsMade(kind, id),
      roomFor: (kind, id) => {
        if (kind === 'bait') return MOST_BAIT - (this.baits.get(id) ?? 0);
        if (kind === 'relic') return this.content.stock.most - this.pouch.count(id);
        return Number.POSITIVE_INFINITY;
      },
    };
  }

  /** Puts in what the bench made. A decoration goes to the aquarium instead, which is the room's to do. */
  made(kind: MadeKind, id: string, count: number): void {
    switch (kind) {
      case 'rod':
        this.rods.add(id);
        break;
      case 'bobber':
        this.bobbers.add(id);
        break;
      case 'charm':
        this.charms.add(id);
        break;
      case 'trap':
        this.traps.add(id);
        break;
      case 'net':
        this.nets.add(id);
        break;
      case 'key':
        this.keys.add(id);
        break;
      case 'bait':
        this.baits.set(id, (this.baits.get(id) ?? 0) + count);
        break;
      case 'relic':
        this.pouch.add({ [id]: count });
        break;
      case 'decor':
        break;
    }
  }

  /** Counts a recipe's parts under the player panel, or with null none. */
  follow(recipeId: string | null): boolean {
    if (recipeId !== null && !this.content.recipes.some(({ id }) => id === recipeId)) return false;
    this.recipeId = recipeId;
    return true;
  }

  get following(): string | null {
    return this.recipeId;
  }

  /** The largest fish that any rod owned can hold, in kilograms. */
  get strongest(): number {
    return Math.max(
      ...this.content.rods.filter(({ id }) => this.owns(id)).map(({ stats }) => stats.strength),
    );
  }

  /** Whether they own a rod that can be cast into lava. */
  get hasHeatproof(): boolean {
    return this.content.rods.some(({ id, heatproof }) => heatproof === true && this.owns(id));
  }

  /** Puts in what a quest or a person paid. Gives what went in: a full bait box takes no more. */
  paid({ coins, bait }: { coins: number; bait?: { id: string; count: number } | undefined }): {
    coins: number;
    bait?: { id: string; count: number };
  } {
    if (bait) return this.keep({ coins, bait });
    this.coinsHeld += coins;
    return { coins };
  }

  /** A rod that nothing else gives. */
  win(rodId: string): void {
    this.rods.add(rodId);
  }

  /** Puts in what the aquarium earned. Gives what went in: a full bait box takes no more. */
  collect({ coins, xp, bait }: Rate): Rate {
    const kept: Record<string, number> = {};
    for (const [id, count] of Object.entries(bait)) {
      kept[id] = this.keep({ coins: 0, bait: { id, count } }).bait.count;
    }
    this.coinsHeld += coins;
    return { coins, xp, bait: kept };
  }

  /** Gives a bobber found at sea, if the player has not got it. */
  findBobber(bobberId: string): Thing[] {
    const bobber = this.bobberOf(bobberId);
    if (!bobber || this.ownsBobber(bobber)) return [];
    this.bobbers.add(bobber.id);
    return [{ kind: 'bobber', id: bobber.id }];
  }

  /** Counts fish that came in on a rod. */
  landedOn(rodId: string, fish: readonly CaughtFish[]): void {
    const record = withLanded(this.landedWith.get(rodId), fish);
    if (record) this.landedWith.set(rodId, record);
  }

  /** What a page shows of it. `fresh` are the items that somebody has asked for. */
  view(fresh: ReadonlySet<string> = new Set()): BagView {
    return {
      coins: this.coinsHeld,
      bagId: this.size.id,
      capacity: this.capacity,
      fish: [...this.fish.values()].map((fish) => ({
        ...this.fishView(fish),
        ...(fresh.has(fish.id) && { fresh: true as const }),
      })),
      rods: this.content.rods.filter((rod) => this.owns(rod.id)).map((rod) => rod.id),
      landedWith: Object.fromEntries(this.landedWith),
      baits: this.content.baits
        .map(({ id }) => ({ id, count: this.baits.get(id) ?? 0 }))
        .filter(({ count }) => count > 0),
      bait: this.baitId,
      bobbers: this.content.bobbers
        .filter((bobber) => this.ownsBobber(bobber))
        .map((bobber) => bobber.id),
      bobber: this.bobberId,
      charms: this.content.charms.map(({ id }) => id).filter((id) => this.charms.has(id)),
      worn: [...this.worn],
      boats: this.content.boats.map(({ id }) => id).filter((id) => this.boats.has(id)),
      ...this.pouch.view(),
      traps: this.content.traps.kinds.map(({ id }) => id).filter((id) => this.traps.has(id)),
      nets: this.content.nets.kinds.map(({ id }) => id).filter((id) => this.nets.has(id)),
      keys: this.content.keyThings.map(({ id }) => id).filter((id) => this.keys.has(id)),
      recipe: this.recipeId,
      net: null,
      enchants: {},
      candle: 0,
    };
  }

  private baitOf(id: string): Bait | undefined {
    return this.content.baits.find((entry) => entry.id === id);
  }

  private bobberOf(id: string): Bobber | undefined {
    return this.content.bobbers.find((entry) => entry.id === id);
  }

  private boatOf(id: string): Boat | undefined {
    return this.content.boats.find((entry) => entry.id === id);
  }

  private charmOf(id: string) {
    return this.content.charms.find((entry) => entry.id === id);
  }

  /** Everyone has the bobbers that are neither sold nor earned. */
  private ownsBobber(bobber: Bobber): boolean {
    return (bobber.soldIn === null && !bobber.earn) || this.bobbers.has(bobber.id);
  }

  private take(selling: readonly SavedFish[]): Sale {
    let coins = 0;
    let onLine = 0;
    for (const fish of selling) {
      const value = this.valueOf(fish);
      coins += value;
      if (!fish.offLine && fish.tradedAt === undefined) onLine += value;
      this.fish.delete(fish.id);
    }
    this.coinsHeld += coins;
    return { ok: true, itemIds: selling.map((fish) => fish.id), coins, onLine };
  }
}
