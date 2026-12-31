import { randomUUID } from 'node:crypto';
import type { DecorKind, Earn, Tank } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  type BookRecord,
  bestEarners,
  type ChoiceState,
  choiceState,
  type Deeds,
  type EarnersPlan,
  emptyOut,
  emptyStore,
  fishLength,
  foodNow,
  type HallProblem,
  type HallStore,
  type HallView,
  hallRates,
  hallWalkMap,
  hoursKept,
  type IncomeView,
  isEarned,
  kindOfPiece,
  masteryTier,
  openRooms,
  type PieceSpot,
  type PieceView,
  type PlacedPiece,
  placesIn,
  type Rate,
  settleStore,
  shutBefore,
  statueFish,
  statueOf,
  type TankPlaces,
  type Thing,
  type TrophyView,
  totalRate,
  variantOf,
  type WalkMap,
  whyNotThere,
} from '@fishly/shared';
import {
  GUESTS_SHOWN,
  type SavedFish,
  type SavedHall,
  type SavedSticker,
  type SavedTank,
} from '../db/PlayerStore.ts';

export type HallDone = { ok: true } | { ok: false; problem: HallProblem };
/** A purchase the hall would allow, before the coins are looked at. */
export type Offer = { ok: true; id: string; price: number } | { ok: false; problem: HallProblem };

const HOUR = 3_600_000;

const no = (problem: HallProblem): { ok: false; problem: HallProblem } => ({ ok: false, problem });

/**
 * One player's aquarium hall, as the room keeps it: the tanks they own, what
 * stands in them and which fish live there. It decides what may be bought,
 * set out and put in, and changes itself at once; the room writes the same
 * change to the database. The coins are the bag's.
 */
export class Hall {
  /** Names it to those in the room, afresh each time its owner joins. */
  readonly key: string;
  private readonly content: Content;
  private readonly tanks = new Map<string, SavedTank>();
  private readonly fish = new Map<string, { tankId: string; fish: SavedFish }>();
  private readonly habitats = new Set<string>();
  /** How many of each decoration the player has bought or been given. */
  private readonly decor = new Map<string, number>();
  private readonly catchesOf: (fishId: string) => number;
  /** Their furniture by its id, set out or put away, in the order it was bought. */
  private readonly pieces = new Map<string, PieceView>();
  private walkMap: WalkMap | undefined;
  private store: HallStore;
  /** Newest first. */
  private readonly stickers: SavedSticker[];
  private readonly trophies: readonly TrophyView[];
  /** Whether visitors may come in. */
  open: boolean;

  constructor(
    content: Content,
    saved?: SavedHall,
    catchesOf: (fishId: string) => number = () => 0,
    key: string = randomUUID(),
  ) {
    this.key = key;
    this.content = content;
    this.catchesOf = catchesOf;
    this.open = saved?.open ?? true;
    this.store = saved?.store ?? emptyStore(Date.now());
    this.stickers = [...(saved?.guests ?? [])];
    this.trophies = saved?.trophies ?? [];
    for (const id of saved?.habitats ?? []) this.habitats.add(id);
    for (const id of saved?.decor ?? []) this.decor.set(id, (this.decor.get(id) ?? 0) + 1);
    for (const tank of saved?.tanks ?? []) {
      if (this.tankOf(tank.id)) this.tanks.set(tank.id, { ...tank });
    }
    for (const piece of saved?.pieces ?? []) this.pieces.set(piece.id, piece);
    for (const { tankId, fish } of saved?.fish ?? []) this.fish.set(fish.id, { tankId, fish });
  }

  private get rules() {
    return this.content.aquarium;
  }

  /** Nobody has been in it yet: it has not even its first tank. */
  get isNew(): boolean {
    return this.tanks.size === 0;
  }

  /** Where players may walk in it. It changes with the tanks and the furniture. */
  get walk(): WalkMap {
    this.walkMap ??= hallWalkMap(this.rules, this.tanks.keys(), this.placed);
    return this.walkMap;
  }

  offerTank(tankId: string, level: number): Offer {
    const tank = this.tankOf(tankId);
    if (!tank) return no('unknown');
    if (this.tanks.has(tank.id)) return no('owned');
    if (level < tank.level || shutBefore(this.rules, tank, this.tanks.keys())) return no('level');
    return { ok: true, id: tank.id, price: tank.price };
  }

  offerHabitat(habitatId: string): Offer {
    const habitat = this.rules.habitats.find((entry) => entry.id === habitatId);
    if (!habitat) return no('unknown');
    if (this.hasHabitat(habitat.id)) return no('owned');
    return { ok: true, id: habitat.id, price: habitat.price };
  }

  /** One of two prizes after a quest is given to whoever has done it, and then both are for sale. */
  offerDecor(decorId: string, isDone: (quest: string) => boolean = () => false): Offer {
    const decor = this.rules.decor.find((entry) => entry.id === decorId);
    if (!decor || decor.earn) return no('unknown');
    if (decor.choice) {
      const state = this.choice(decor.choice, isDone);
      if (state === 'waits') return no('unearned');
      if (state === 'choose') return { ok: true, id: decor.id, price: 0 };
    }
    return { ok: true, id: decor.id, price: decor.price };
  }

  private choice(quest: string, isDone: (quest: string) => boolean): ChoiceState {
    return choiceState(this.rules, quest, isDone(quest), (id) => this.owned(id));
  }

  /** The quests after which one of two prizes is still to be chosen. */
  choices(isDone: (quest: string) => boolean): string[] {
    return this.content.prizeChoices
      .map(({ quest }) => quest)
      .filter((quest) => this.choice(quest, isDone) === 'choose');
  }

  /** Which fish would earn the most, of those here and those in the bag. */
  best(bag: readonly SavedFish[], bagRoom: number): EarnersPlan {
    const tanks = this.rules.tanks.flatMap(({ id, holds, fits }) => {
      const tank = this.tanks.get(id);
      return tank ? [{ id, holds, fits, habitat: tank.habitat }] : [];
    });
    return bestEarners(tanks, [...this.fish.values()], bag, bagRoom, this.content, this.catchesOf);
  }

  addTank(tankId: string): void {
    const habitat = this.rules.habitats[0]?.id ?? '';
    this.tanks.set(tankId, { id: tankId, habitat, plants: [], ornaments: [], light: null });
    this.walkMap = undefined;
  }

  addHabitat(habitatId: string): void {
    this.habitats.add(habitatId);
  }

  addDecor(decorId: string): void {
    this.decor.set(decorId, (this.decor.get(decorId) ?? 0) + 1);
  }

  /** The furniture that stands in it. */
  get placed(): PlacedPiece[] {
    return [...this.pieces.values()].filter((piece): piece is PlacedPiece => !!piece.at);
  }

  /** A piece for sale, or a prize for whoever has `earned` it: one, and no more. */
  offerPiece(kindId: string, earned: (earn: Earn) => boolean = () => false): Offer {
    const kind = kindOfPiece(this.rules, kindId);
    if (!kind) return no('unknown');
    if (kind.earn) {
      if (!earned(kind.earn)) return no('unearned');
      if ([...this.pieces.values()].some((one) => one.kind === kindId)) return no('owned');
    }
    if (this.pieces.size >= this.rules.pieces.most) return no('plenty');
    return { ok: true, id: kind.id, price: kind.price };
  }

  /** They own as many pieces as one may. */
  get isFull(): boolean {
    return this.pieces.size >= this.rules.pieces.most;
  }

  /** Gives them a piece, put away. */
  addPiece(
    kindId: string,
    paint = kindOfPiece(this.rules, kindId)?.paint ?? 0,
  ): PieceView {
    const piece: PieceView = { id: randomUUID(), kind: kindId, paint };
    this.pieces.set(piece.id, piece);
    return piece;
  }

  /** Stands a piece somewhere, if it can stand there. `people` is everybody in the hall, in its own metres. */
  setPiece(
    id: string,
    at: PieceSpot,
    paint: number,
    people: readonly { x: number; z: number }[],
  ): HallDone {
    const { rules } = this;
    const piece = this.pieces.get(id);
    const kind = piece && kindOfPiece(rules, piece.kind);
    if (!piece || !kind || !rules.pieces.paints[paint]) return no('unknown');
    const was = piece.at;
    // One that is only painted anew stays, whoever stands by it.
    if (!was || was.x !== at.x || was.z !== at.z || was.turn !== at.turn) {
      const others = this.placed.filter((one) => one !== piece);
      const rooms = openRooms(rules, this.tanks.keys());
      const problem = whyNotThere(rules, rooms, others, kind, at, people);
      if (problem) return no(problem);
    }
    this.pieces.set(id, { ...piece, paint, at: { x: at.x, z: at.z, turn: at.turn } });
    this.walkMap = undefined;
    return { ok: true };
  }

  stowPiece(id: string): HallDone {
    const piece = this.pieces.get(id);
    if (!piece) return no('unknown');
    const { at: _at, ...stored } = piece;
    this.pieces.set(id, stored);
    this.walkMap = undefined;
    return { ok: true };
  }

  /** Hangs a cast of a fish on a piece that holds one, or with nothing takes it off. */
  mount(id: string, fish: PieceView['fish']): HallDone {
    const piece = this.pieces.get(id);
    if (!piece || !kindOfPiece(this.rules, piece.kind)?.mounts) return no('unknown');
    const { fish: _fish, ...bare } = piece;
    this.pieces.set(id, { ...bare, ...(fish && { fish }) });
    return { ok: true };
  }

  piece(id: string): PieceView | undefined {
    return this.pieces.get(id);
  }

  /** Whether a fish may go into a tank. The fish itself is still in the bag. */
  accepts(tankId: string, fish: SavedFish | undefined): HallDone {
    const tank = this.tankOf(tankId);
    const species = this.content.fish.find((entry) => entry.id === fish?.fishId);
    if (!tank || !this.tanks.has(tankId) || !fish || !species) return no('unknown');
    if (this.fishIn(tankId).length >= tank.holds) return no('full');
    if (fishLength(species, fish.grams) > tank.fits) return no('size');
    return { ok: true };
  }

  put(tankId: string, fish: SavedFish): void {
    this.fish.set(fish.id, { tankId, fish });
  }

  holds(itemId: string): boolean {
    return this.fish.has(itemId);
  }

  take(itemId: string): SavedFish | undefined {
    const held = this.fish.get(itemId);
    this.fish.delete(itemId);
    return held?.fish;
  }

  useHabitat(tankId: string, habitatId: string): HallDone {
    const tank = this.tanks.get(tankId);
    if (!tank || !this.hasHabitat(habitatId)) return no('unknown');
    tank.habitat = habitatId;
    return { ok: true };
  }

  /** Sets a decoration in one of a tank's places, or clears it. */
  place(tankId: string, kind: DecorKind, place: number, decorId: string | null): HallDone {
    const tank = this.tanks.get(tankId);
    const rules = this.tankOf(tankId);
    if (!tank || !rules || place >= placesIn(rules)[kind]) return no('unknown');
    if (decorId !== null) {
      if (this.kindOf(decorId) !== kind) return no('unknown');
      const already = this.placesOf(tank, rules)[kind][place] === decorId;
      if (!already && this.owned(decorId) <= this.setOut(decorId)) return no('none');
    }
    if (kind === 'light') tank.light = decorId;
    else {
      const list = this.placesOf(tank, rules)[kind].map((id) => id ?? '');
      list[place] = decorId ?? '';
      if (kind === 'plant') tank.plants = list;
      else tank.ornaments = list;
    }
    return { ok: true };
  }

  /**
   * Works out what the fish have earned up to now. To be called before
   * anything that changes what they earn, so the time before counts as it was.
   */
  settle(now: number): void {
    const most = hoursKept(this.rules, this.tanks.keys());
    this.store = settleStore(this.store, totalRate(this.rates().values()), most, this.rules, now);
  }

  /** What waits, for the database. */
  get waiting(): HallStore {
    return { ...this.store, bait: { ...this.store.bait } };
  }

  /** Takes everything that waits, in whole numbers. */
  collect(now: number): { ok: true; taken: Rate } | { ok: false; problem: HallProblem } {
    this.settle(now);
    const { taken, left } = emptyOut(this.store);
    if (taken.coins <= 0 && taken.xp <= 0 && Object.keys(taken.bait).length === 0) {
      return no('nothing');
    }
    this.store = left;
    return { ok: true, taken };
  }

  /** Food is not sold while the fish have some as good. */
  offerFood(foodId: string, now: number): Offer {
    const food = this.rules.income.foods.find((entry) => entry.id === foodId);
    if (!food) return no('unknown');
    if ((foodNow(this.store, this.rules, now)?.multiplier ?? 0) >= food.multiplier)
      return no('fed');
    return { ok: true, id: food.id, price: food.price };
  }

  feed(foodId: string, now: number): void {
    this.settle(now);
    const hours = this.rules.income.foods.find((entry) => entry.id === foodId)?.hours ?? 0;
    this.store = { ...this.store, food: foodId, fedUntil: now + hours * HOUR };
  }

  /** For development: as though the hall was last seen to this long ago. */
  wait(hours: number): void {
    const { at, fedUntil } = this.store;
    this.store = { ...this.store, at: at - hours * HOUR, fedUntil: fedUntil - hours * HOUR };
  }

  /** Whether a visitor has yet to leave a sticker today. */
  maySign(visitorId: string, day: string): boolean {
    return !this.stickers.some((one) => one.visitorId === visitorId && one.day === day);
  }

  sign(sticker: SavedSticker): void {
    this.stickers.unshift(sticker);
    this.stickers.length = Math.min(this.stickers.length, GUESTS_SHOWN);
  }

  /** The guest book, without those `hidden` picks out. */
  guests(hidden: (visitorId: string) => boolean): SavedSticker[] {
    return this.stickers.filter(({ visitorId }) => !hidden(visitorId));
  }

  get fishCount(): number {
    return this.fish.size;
  }

  /** What each earning fish brings an hour, before any food. */
  private rates(): Map<string, Rate> {
    const fish = [...this.fish.values()].map(({ tankId, fish: one }) => ({
      ...variantOf(one),
      id: one.id,
      fishId: one.fishId,
      grams: one.grams,
      habitat: this.tanks.get(tankId)?.habitat ?? '',
    }));
    return hallRates(fish, this.content, this.catchesOf);
  }

  /** What waits and what comes in, for the owner, as of the last `settle`. */
  private income(): IncomeView {
    const { store, rules } = this;
    const rates = this.rates();
    const food = foodNow(store, rules, store.at);
    const by = food?.multiplier ?? 1;
    const all = totalRate(rates.values());
    const pieces = Object.values(all.bait).reduce((sum, count) => sum + count, 0);
    return {
      coins: Math.floor(store.coins),
      xp: Math.floor(store.xp),
      bait: this.content.baits.flatMap(({ id }) => {
        const count = Math.floor(store.bait[id] ?? 0);
        return count > 0 ? [{ id, count }] : [];
      }),
      hours: store.hours,
      most: hoursKept(rules, this.tanks.keys()),
      hourly: {
        coins: Math.round(all.coins * by),
        xp: Math.round(all.xp * by),
        bait: Math.round(pieces * by),
      },
      food: food ? { id: food.id, hours: (store.fedUntil - store.at) / HOUR } : null,
      each: Object.fromEntries(
        [...rates].map(([id, rate]) => [id, Math.max(1, Math.round(rate.coins * by))]),
      ),
    };
  }

  /** A tank as it is to be saved. */
  saved(tankId: string): SavedTank | undefined {
    const tank = this.tanks.get(tankId);
    return tank && { ...tank, plants: [...tank.plants], ornaments: [...tank.ornaments] };
  }

  /** Gives every decoration this book has earned that the player has not had yet. */
  earn(book: Iterable<BookRecord>, deeds: Deeds = {}): Thing[] {
    const records = [...book];
    const things: Thing[] = [];
    for (const { id, earn } of this.rules.decor) {
      if (!earn || this.decor.has(id) || !isEarned(earn, this.content, records, deeds)) continue;
      this.addDecor(id);
      things.push({ kind: 'decor', id });
    }
    return things;
  }

  view(
    owner: string,
    mine: boolean,
    worth: (fish: SavedFish) => number,
  ): Omit<HallView, 'about' | 'guests' | 'maySign'> {
    const decor: Record<string, number> = {};
    if (mine) {
      for (const [id, count] of this.decor) decor[id] = count;
      for (const { id } of this.content.fish) {
        if (this.owned(statueOf(id)) > 0) decor[statueOf(id)] = 1;
      }
    }
    return {
      key: this.key,
      owner,
      mine,
      tanks: this.rules.tanks.flatMap((rules) => {
        const tank = this.tanks.get(rules.id);
        if (!tank) return [];
        return {
          id: tank.id,
          habitat: tank.habitat,
          places: this.placesOf(tank, rules),
          fish: this.fishIn(tank.id).map((fish) => ({
            id: fish.id,
            fishId: fish.fishId,
            grams: fish.grams,
            size: fish.size,
            value: worth(fish),
            favourite: fish.favourite,
            ...variantOf(fish),
            ...(fish.catcher !== undefined && { catcher: fish.catcher }),
            moves: this.content.secrets[fish.fishId]?.fight.behaviours[0] ?? 'drifter',
          })),
        };
      }),
      pieces: this.placed,
      ...(mine && { stored: [...this.pieces.values()].filter(({ at }) => !at) }),
      habitats: mine
        ? this.rules.habitats.filter(({ id }) => this.hasHabitat(id)).map(({ id }) => id)
        : [],
      decor,
      ...(this.trophies.length > 0 && { trophies: [...this.trophies] }),
      ...(mine && { income: this.income() }),
    };
  }

  private tankOf(tankId: string): Tank | undefined {
    return this.rules.tanks.find((tank) => tank.id === tankId);
  }

  private fishIn(tankId: string): SavedFish[] {
    return [...this.fish.values()].filter((held) => held.tankId === tankId).map(({ fish }) => fish);
  }

  /** The first habitat is every tank's. */
  private hasHabitat(habitatId: string): boolean {
    return habitatId === this.rules.habitats[0]?.id || this.habitats.has(habitatId);
  }

  private kindOf(decorId: string): DecorKind | undefined {
    const fishId = statueFish(decorId);
    if (fishId !== undefined) return 'ornament';
    return this.rules.decor.find((entry) => entry.id === decorId)?.kind;
  }

  /** How many of a decoration are the player's. Mastering a species gives one statue of it. */
  private owned(decorId: string): number {
    const fishId = statueFish(decorId);
    if (fishId === undefined) return this.decor.get(decorId) ?? 0;
    if (!this.content.fish.some((entry) => entry.id === fishId)) return 0;
    const { book } = this.content;
    return masteryTier(this.catchesOf(fishId), book) >= book.title ? 1 : 0;
  }

  private setOut(decorId: string): number {
    let count = 0;
    for (const tank of this.tanks.values()) {
      const all = [...tank.plants, ...tank.ornaments, tank.light];
      count += all.filter((id) => id === decorId).length;
    }
    return count;
  }

  /** What is in each of a tank's places, as many as the game data gives it now. */
  private placesOf(tank: SavedTank, rules: Tank): TankPlaces {
    const counts = placesIn(rules);
    const fill = (list: readonly string[], count: number): (string | null)[] =>
      Array.from({ length: count }, (_, index) => list[index] || null);
    return {
      plant: fill(tank.plants, counts.plant),
      ornament: fill(tank.ornaments, counts.ornament),
      light: [tank.light],
    };
  }
}
