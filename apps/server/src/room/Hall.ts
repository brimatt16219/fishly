import { randomUUID } from 'node:crypto';
import type { DecorKind, Tank } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  type BookRecord,
  fishLength,
  type HallProblem,
  type HallView,
  hallWalkMap,
  isEarned,
  masteryTier,
  placesIn,
  shutBefore,
  statueFish,
  statueOf,
  type TankPlaces,
  type Thing,
  variantOf,
  type WalkMap,
} from '@fishly/shared';
import type { SavedFish, SavedHall, SavedTank } from '../db/PlayerStore.ts';

export type HallDone = { ok: true } | { ok: false; problem: HallProblem };
/** A purchase the hall would allow, before the coins are looked at. */
export type Offer = { ok: true; id: string; price: number } | { ok: false; problem: HallProblem };

const no = (problem: HallProblem): { ok: false; problem: HallProblem } => ({ ok: false, problem });

/**
 * One player's aquarium hall, as the room keeps it: the tanks they own, what
 * stands in them and which fish live there. It decides what may be bought,
 * set out and put in, and changes itself at once; the room writes the same
 * change to the database. The coins are the bag's.
 */
export class Hall {
  /** Names it to those in the room, afresh each time its owner joins. */
  readonly key = randomUUID();
  private readonly content: Content;
  private readonly tanks = new Map<string, SavedTank>();
  private readonly fish = new Map<string, { tankId: string; fish: SavedFish }>();
  private readonly habitats = new Set<string>();
  /** How many of each decoration the player has bought or been given. */
  private readonly decor = new Map<string, number>();
  private readonly catchesOf: (fishId: string) => number;
  private walkMap: WalkMap | undefined;

  constructor(
    content: Content,
    saved?: SavedHall,
    catchesOf: (fishId: string) => number = () => 0,
  ) {
    this.content = content;
    this.catchesOf = catchesOf;
    for (const id of saved?.habitats ?? []) this.habitats.add(id);
    for (const id of saved?.decor ?? []) this.decor.set(id, (this.decor.get(id) ?? 0) + 1);
    for (const tank of saved?.tanks ?? []) {
      if (this.tankOf(tank.id)) this.tanks.set(tank.id, { ...tank });
    }
    for (const { tankId, fish } of saved?.fish ?? []) this.fish.set(fish.id, { tankId, fish });
  }

  private get rules() {
    return this.content.aquarium;
  }

  /** Nobody has been in it yet: it has not even its first tank. */
  get isNew(): boolean {
    return this.tanks.size === 0;
  }

  /** Where players may walk in it. It changes with the tanks. */
  get walk(): WalkMap {
    this.walkMap ??= hallWalkMap(this.rules, this.tanks.keys());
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

  offerDecor(decorId: string): Offer {
    const decor = this.rules.decor.find((entry) => entry.id === decorId);
    if (!decor || decor.earn) return no('unknown');
    return { ok: true, id: decor.id, price: decor.price };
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

  /** A tank as it is to be saved. */
  saved(tankId: string): SavedTank | undefined {
    const tank = this.tanks.get(tankId);
    return tank && { ...tank, plants: [...tank.plants], ornaments: [...tank.ornaments] };
  }

  /** Gives every decoration this book has earned that the player has not had yet. */
  earn(book: Iterable<BookRecord>, chests = 0): Thing[] {
    const records = [...book];
    const things: Thing[] = [];
    for (const { id, earn } of this.rules.decor) {
      if (!earn || this.decor.has(id) || !isEarned(earn, this.content, records, chests)) continue;
      this.addDecor(id);
      things.push({ kind: 'decor', id });
    }
    return things;
  }

  view(owner: string, mine: boolean, worth: (fish: SavedFish) => number): HallView {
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
            moves: this.content.secrets[fish.fishId]?.fight.behaviours[0] ?? 'drifter',
          })),
        };
      }),
      habitats: mine
        ? this.rules.habitats.filter(({ id }) => this.hasHabitat(id)).map(({ id }) => id)
        : [],
      decor,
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
