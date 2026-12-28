import { type Earn, type GearGives, INSIDE_ROOMS, type PetRules } from '@fishly/content';
import {
  aloneGives,
  type Caller,
  insideAt,
  isWon,
  nearPet,
  newPet,
  type PetKept,
  type PetMessage,
  type PetProblem,
  type PetRequest,
  type PetView,
  petEats,
  petFed,
  petFull,
  petGrown,
  petKind,
  petLevel,
  petSpot,
  petsText,
  petTakesTo,
  petText,
  ROOM,
  readPetName,
  readPetRequest,
  timeOfDay,
} from '@fishly/shared';
import { feedPet, keepAlong, keepPet } from '../db/pets.ts';
import { Often } from '../social/Often.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How much farther than its page thinks a player may be from an animal, in metres. */
const REACH_SLACK = 0.6;
/** Strokes by one player in a stretch of milliseconds, before the room stops passing them on. */
const STROKES = { most: 6, within: 10_000 };
/** What it grows by beside its player is written down every so much, and when they leave. */
const KEPT_EVERY = 5;

/** What the room does for them. */
export interface PetWorld {
  hour: () => number;
  /** Whether a player's boat is under way. */
  isMoving: (ownerId: string) => boolean;
  /** Whether somebody has earned what a hat asks for. */
  hasEarned: (seat: Seat, earn: Earn) => boolean;
  /** Whether somebody has finished a quest. */
  hasDone: (seat: Seat, quest: string) => boolean;
  /** Takes a piece of bait out of the box, and off the hook with the last. */
  takeBait: (seat: Seat, baitId: string) => void;
  /** Shows a player their bag, after something in it was eaten. */
  sendBag: (seat: Seat) => void;
}

interface Owned {
  pets: Map<string, PetKept>;
  /** How far each that leads has led them, on this visit. */
  led: Map<string, number>;
  /** What each has grown by that is not written down yet. */
  unsaved: Map<string, number>;
  /** The hats they have earned, as of their last fish. */
  hats: string[];
  /** When they came, for whoever has not taken a step since. */
  since: number;
  /** What the page was last told, so that it is told again only of news. */
  told?: string;
}

/**
 * Everybody's animals (`packages/shared/src/pets.ts`): whether one lets a player near,
 * what it eats, how it grows, and which goes along. All of it is decided here and saved,
 * and the page is told how things stand.
 */
export class Pets {
  private readonly room: Around;
  private readonly world: PetWorld;
  private readonly owned = new Map<string, Owned>();
  private readonly strokes = new Often(STROKES.most, STROKES.within);
  /** Whose hand has been counted on which animal while this room is open: once each. */
  private readonly counted = new Set<string>();

  constructor(room: Around, world: PetWorld) {
    this.room = room;
    this.world = world;
  }

  private get rules(): PetRules {
    return this.room.content.pets;
  }

  arrived(seat: Seat, saved: readonly PetKept[] = []): void {
    this.owned.set(seat.id, {
      pets: new Map(saved.map((pet) => [pet.kind, { ...pet }])),
      led: new Map(),
      unsaved: new Map(),
      hats: this.hatsOf(seat),
      since: performance.now(),
    });
    this.told(seat, false);
    this.tell(seat);
  }

  /** Tells a page how things stand, after a dropped connection as well. */
  greet(seat: Seat): void {
    const own = this.owned.get(seat.id);
    if (own) delete own.told;
    this.tell(seat);
    for (const [kind, led] of own?.led ?? []) this.send(seat, { type: 'leads', kind, led });
  }

  gone(seat: Seat): void {
    const own = this.owned.get(seat.id);
    if (!own) return;
    for (const kind of own.unsaved.keys()) this.save(seat, own, kind);
    this.owned.delete(seat.id);
  }

  /**
   * One whose tale is told moves aboard, for good, and goes along if nobody else does. Also on
   * coming back, should the server have gone down between the end of the tale and this.
   */
  told(seat: Seat, isNow: boolean): void {
    const own = this.owned.get(seat.id);
    if (!own) return;
    for (const { id, visits, meets } of this.rules.kinds) {
      const { asks } = meets;
      if (asks.by !== 'tale' || own.pets.has(id) || !this.world.hasDone(seat, asks.quest)) continue;
      own.pets.set(id, { ...newPet(id), visits });
      this.save(seat, own, id);
      if (this.of(seat).along.length === 0) this.setAlong(seat, own, id);
      else this.tell(seat);
      if (isNow) this.send(seat, { type: 'fed', kind: id, won: true });
    }
  }

  /** The kinds that go along, and how many are won in all. */
  of(seat: Seat): { along: string[]; won: number } {
    const all = [...(this.owned.get(seat.id)?.pets.values() ?? [])];
    const won = all.filter((pet) => isWon(this.rules, pet));
    return { along: won.filter(({ along }) => along).map(({ kind }) => kind), won: won.length };
  }

  /** What the one that goes along gives, for a cast. */
  gives(seatId: string): GearGives | undefined {
    const own = this.owned.get(seatId);
    return own && aloneGives(this.rules, own.pets.values());
  }

  // ---------------------------------------------------------------- telling

  private send(seat: Seat, message: PetMessage): void {
    this.room.send(seat, ROOM.pets, message);
  }

  private viewOf(pet: PetKept, now: number): PetView {
    const { kind, visits, name, hat, along, grown, strokes } = pet;
    const won = isWon(this.rules, pet);
    const full = petFull(this.rules, pet, now);
    return { kind, visits, won, name, hat, along, grown, strokes, full };
  }

  private hatsOf(seat: Seat): string[] {
    return this.rules.hats.flatMap(({ id, earn }) =>
      !earn || this.world.hasEarned(seat, earn) ? [id] : [],
    );
  }

  /** Tells the page of its animals if anything is new, and everybody what goes along and what lies aboard. */
  private tell(seat: Seat): void {
    const own = this.owned.get(seat.id);
    if (!own) return;
    const all = [...own.pets.values()];
    const won = all.filter((pet) => isWon(this.rules, pet));
    const player = this.room.player(seat.id);
    if (player) {
      const along = won.find((pet) => pet.along);
      const pet = along ? petText(along) : '';
      const pets = petsText(won.filter((one) => !one.along));
      if (player.pet !== pet) player.pet = pet;
      if (player.pets !== pets) player.pets = pets;
    }
    const now = Date.now();
    const pets = all.map((pet) => this.viewOf(pet, now));
    // Nobody without an animal needs to know about hats.
    const hats = pets.length > 0 ? own.hats : [];
    // How long until the next meal goes down by itself on the page.
    const word = JSON.stringify([pets.map((one) => ({ ...one, full: one.full > 0 })), hats]);
    if (word === own.told) return;
    own.told = word;
    this.send(seat, { type: 'pets', pets, hats });
  }

  private save(seat: Seat, own: Owned, kind: string): void {
    const pet = own.pets.get(kind);
    own.unsaved.delete(kind);
    if (!pet) return;
    const kept = { ...pet };
    this.room.write(seat, (store, who) => keepPet(store.db, who, kept));
  }

  // ---------------------------------------------------------------- meeting them

  /** Once a second: whoever stands before an animal as it likes has met it. */
  tick(): void {
    const { kinds } = this.rules;
    const time = timeOfDay(this.world.hour());
    for (const seat of this.room.seats()) {
      const own = this.owned.get(seat.id);
      if (!own) continue;
      // A meal may count again by now.
      this.tell(seat);
      const { x, z } = seat.placed;
      if (seat.inside || insideAt(INSIDE_ROOMS, x, z)) continue;
      for (const kind of kinds) {
        if (own.pets.has(kind.id)) continue;
        const led = own.led.get(kind.id) ?? 0;
        const spot = petSpot(kind, time, led);
        if (!spot || !nearPet(kind, spot, x, z, REACH_SLACK)) continue;
        if (!petTakesTo(kind, spot, this.callerOf(seat, own))) continue;
        if (kind.meets.asks.by === 'leads' && led < kind.meets.spots.length - 1) {
          own.led.set(kind.id, led + 1);
          this.send(seat, { type: 'leads', kind: kind.id, led: led + 1 });
          continue;
        }
        own.pets.set(kind.id, newPet(kind.id));
        this.save(seat, own, kind.id);
        this.tell(seat);
        this.send(seat, { type: 'met', kind: kind.id });
      }
    }
  }

  private callerOf(seat: Seat, own: Owned): Caller {
    const { x, z, facing } = seat.placed;
    const { aboard } = seat;
    return {
      x,
      z,
      facing,
      still: (performance.now() - Math.max(own.since, seat.stillSince ?? 0)) / 1000,
      pose: this.room.player(seat.id)?.pose ?? '',
      ...(aboard && { boat: { moves: this.world.isMoving(aboard.ownerId) } }),
    };
  }

  // ---------------------------------------------------------------- what is asked

  receive(seat: Seat, raw: unknown): void {
    const request = readPetRequest(raw);
    const own = this.owned.get(seat.id);
    if (!request || !own) return;
    const problem = this.room.isTrading(seat) ? 'trading' : this.handle(seat, own, request);
    if (problem) this.send(seat, { type: 'refused', problem });
  }

  private handle(seat: Seat, own: Owned, request: PetRequest): PetProblem | undefined {
    if (request.type === 'stroke') return this.stroke(seat, request);
    if (request.type === 'feed') return this.feed(seat, own, request);
    if (request.type === 'along' && request.kind === null) return this.setAlong(seat, own, null);
    const pet = request.kind === null ? undefined : own.pets.get(request.kind);
    if (!pet || !isWon(this.rules, pet)) return 'unknown';
    switch (request.type) {
      case 'along':
        return this.setAlong(seat, own, pet.kind);
      case 'name':
        return this.callIt(seat, own, pet, request.name);
      case 'hat':
        if (request.hat !== '' && !own.hats.includes(request.hat)) return 'unknown';
        return this.change(seat, own, { ...pet, hat: request.hat });
    }
  }

  private change(seat: Seat, own: Owned, pet: PetKept): undefined {
    own.pets.set(pet.kind, pet);
    this.save(seat, own, pet.kind);
    this.tell(seat);
    return undefined;
  }

  private setAlong(seat: Seat, own: Owned, kind: string | null): undefined {
    for (const pet of own.pets.values()) pet.along = pet.kind === kind;
    this.room.write(seat, (store, who) => keepAlong(store.db, who, kind));
    this.tell(seat);
    return undefined;
  }

  /** A name others will read goes through the filter of the chat, and is not kept with a word crossed out. */
  private callIt(seat: Seat, own: Owned, pet: PetKept, typed: string): PetProblem | undefined {
    const name = readPetName(this.rules, typed);
    if (name === undefined) return 'name';
    if (name === pet.name) return undefined;
    const screened = this.room.screen(seat, name);
    if ('problem' in screened) {
      const { problem } = screened;
      if (problem === 'muted') return 'muted';
      return problem === 'fast' || problem === 'repeated' ? 'fast' : 'name';
    }
    if (screened.text !== name) return 'name';
    return this.change(seat, own, { ...pet, name });
  }

  private feed(
    seat: Seat,
    own: Owned,
    request: Extract<PetRequest, { type: 'feed' }>,
  ): PetProblem | undefined {
    const { rules } = this;
    const kind = petKind(rules, request.kind);
    if (!kind) return 'unknown';
    const pet = own.pets.get(kind.id);
    if (!pet) return 'shy';
    if (!isWon(rules, pet) && !this.isBeside(seat, kind.id)) return 'away';
    const now = Date.now();
    if (petFull(rules, pet, now) > 0) return 'full';
    const { bag } = seat;
    if ('itemId' in request) {
      const fish = bag.fishOf(request.itemId);
      if (!fish) return 'unknown';
      const area = this.room.content.fish.find(({ id }) => id === fish.fishId)?.area ?? '';
      if (!petEats(kind, { fish: { area, grams: fish.grams } })) return 'food';
      if (!bag.release(request.itemId).ok) return 'kept';
    } else {
      if (!petEats(kind, { bait: request.baitId })) return 'food';
      if (bag.baitCount(request.baitId) < 1) return 'unknown';
      this.world.takeBait(seat, request.baitId);
    }
    const before = { won: isWon(rules, pet), level: petLevel(rules, pet.grown).level };
    let fed = petFed(rules, pet, now);
    const won = !before.won && isWon(rules, fed);
    own.unsaved.delete(kind.id);
    const meal = 'itemId' in request ? { itemId: request.itemId } : { baitId: request.baitId };
    const kept = { ...fed };
    this.room.write(seat, (store, who) => feedPet(store.db, who, kept, meal));
    own.pets.set(kind.id, fed);
    // Whoever has none with them has this one from now on.
    if (won && ![...own.pets.values()].some(({ along }) => along)) {
      fed = { ...fed };
      own.pets.set(kind.id, fed);
      this.setAlong(seat, own, kind.id);
    }
    this.world.sendBag(seat);
    this.tell(seat);
    const { level } = petLevel(rules, fed.grown);
    this.send(seat, {
      type: 'fed',
      kind: kind.id,
      won,
      ...(level > before.level && { level }),
    });
    return undefined;
  }

  /** Whether a player is where one that has let them near waits now. */
  private isBeside(seat: Seat, id: string): boolean {
    const kind = petKind(this.rules, id);
    if (!kind || seat.inside) return false;
    if ((seat.aboard !== undefined) !== (kind.meets.asks.by === 'boat')) return false;
    const last = kind.meets.spots.length - 1;
    const spot = petSpot(kind, timeOfDay(this.world.hour()), last);
    return spot !== undefined && nearPet(kind, spot, seat.placed.x, seat.placed.z, REACH_SLACK * 2);
  }

  // ---------------------------------------------------------------- strokes

  /** Anybody near may. Everybody sees it, and it is counted once for each hand but its keeper's. */
  private stroke(
    seat: Seat,
    { of, kind }: Extract<PetRequest, { type: 'stroke' }>,
  ): PetProblem | undefined {
    const owner = this.room.seat(of);
    const theirs = this.owned.get(of);
    const pet = theirs?.pets.get(kind);
    if (!owner || !theirs || !pet || !isWon(this.rules, pet)) return 'unknown';
    if (this.room.apart(seat, owner)) return 'unknown';
    if (!this.isByHand(seat, owner, pet)) return 'away';
    // One stroke more than that is not worth a word.
    if (!this.strokes.did(seat.id)) return undefined;
    const message: PetMessage = { type: 'stroked', of, kind, by: seat.id };
    for (const other of this.room.seats()) {
      if (!this.room.apart(other, seat) && !this.room.apart(other, owner)) {
        this.send(other, message);
      }
    }
    if (owner === seat) return undefined;
    const hand = `${seat.playerId ?? seat.id} ${owner.playerId ?? owner.id} ${kind}`;
    if (this.counted.has(hand)) return undefined;
    this.counted.add(hand);
    return this.change(owner, theirs, { ...pet, strokes: pet.strokes + 1 });
  }

  /** One that goes along is by its player, and the others lie on their boat. */
  private isByHand(seat: Seat, owner: Seat, { along }: PetKept): boolean {
    if (!along) return seat.aboard?.ownerId === owner.id;
    if (seat.aboard?.ownerId !== owner.aboard?.ownerId) return false;
    const [a, b] = [seat.placed, owner.placed];
    return Math.hypot(a.x - b.x, a.z - b.z) <= this.rules.strokeReach + REACH_SLACK;
  }

  // ---------------------------------------------------------------- growing

  /** A fish came in on the line of somebody with an animal beside them. */
  landed(seat: Seat): void {
    const own = this.owned.get(seat.id);
    if (own) own.hats = this.hatsOf(seat);
    const pet = own && [...own.pets.values()].find(({ along }) => along);
    if (!own || !pet || !isWon(this.rules, pet)) return;
    const by = this.rules.grows.fish;
    const grown = petGrown(this.rules, pet, by);
    if (grown.grown === pet.grown) return;
    own.pets.set(pet.kind, grown);
    const { level } = petLevel(this.rules, grown.grown);
    const isNew = level > petLevel(this.rules, pet.grown).level;
    const unsaved = (own.unsaved.get(pet.kind) ?? 0) + by;
    own.unsaved.set(pet.kind, unsaved);
    if (isNew || unsaved >= KEPT_EVERY) this.save(seat, own, pet.kind);
    // The page counts along with the room's word, once a second.
    if (isNew) this.send(seat, { type: 'grew', kind: pet.kind, level });
  }

  // ---------------------------------------------------------------- development

  /** Gives one, grown up to a level, and has it go along. */
  lend(seat: Seat, id: string, level = 1): void {
    const own = this.owned.get(seat.id);
    const kind = petKind(this.rules, id);
    if (!own || !kind) return;
    const grown = this.rules.levels[Math.max(1, Math.min(this.rules.levels.length, level)) - 1];
    const before = own.pets.get(id) ?? newPet(id);
    own.pets.set(id, { ...before, visits: kind.visits, grown: grown ?? 0 });
    this.save(seat, own, id);
    this.setAlong(seat, own, id);
  }

  /** Has every one of them hungry again. */
  hunger(seat: Seat): void {
    const own = this.owned.get(seat.id);
    for (const pet of own?.pets.values() ?? []) pet.fedAt = 0;
    this.tell(seat);
  }
}
