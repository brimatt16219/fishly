import { randomUUID } from 'node:crypto';
import {
  FIRSTS,
  type First,
  type FirstCount,
  type FirstDeed,
  PENNANT,
  pageOf,
} from '@fishly/content';
import {
  type CaughtFish,
  type Deeds,
  dayOf,
  districtAt,
  FIRSTS_RECORD,
  type FirstsKept,
  type FirstsMessage,
  type FirstsNow,
  isDid,
  isKept,
  isLanded,
  isPennantWorthy,
  isStood,
  LONG_KNOWN,
  type Pennant,
  placeAt,
  placesFound,
  type QuestRecord,
  ROOM,
  readFirsts,
  takesIn,
  writeFirsts,
} from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';

/** How often it is looked how things are about everybody, and what their saves tell. */
export const FIRSTS_MS = 1000;
const KEPT_EVERY = 5;
/** Others so near are about, in metres. */
const NEAR = 14;

export interface FirstsWorld {
  /** Milliseconds since 1970. */
  now(): number;
  deeds(seat: Seat): Deeds;
  /** They have one more: that may earn them something. */
  got(seat: Seat): void;
  /** Whether a player is under the sky, and not in a room of any kind. */
  isOut(seat: Seat): boolean;
  /** The kinds of the animals that go along with them, and how many they have won. */
  pets(seat: Seat): { along: readonly string[]; won: number };
  friends(seat: Seat): number;
  sky(): Pick<FirstsNow, 'weather' | 'season' | 'hour'>;
}

interface Member {
  has: Map<string, number>;
  /** The bait that the last bite took. */
  bait?: string;
  /** The pennants as last sent, so the same are not sent twice. */
  sent?: string;
  /** The species last landed, and how often in a row. */
  row?: { fishId: string; times: number };
}

/**
 * The page of Firsts as the room keeps it (`packages/shared/src/firsts.ts`): it looks at how
 * things are once a second, hears of what is landed and lost, and writes down what is new.
 * A page asks for nothing here. The pennants of great catches are in the room's memory alone.
 */
export class Firsts {
  private readonly members = new Map<string, Member>();
  private fly: (Pennant & { of: Seat })[] = [];
  private ticks = 0;

  private readonly room: Around;
  private readonly world: FirstsWorld;

  constructor(room: Around, world: FirstsWorld) {
    this.room = room;
    this.world = world;
  }

  arrived(seat: Seat, quests: readonly QuestRecord[] = []): void {
    const record = quests.find(({ quest }) => quest === FIRSTS_RECORD);
    this.members.set(seat.id, { has: readFirsts(record) });
    this.greet(seat);
    // What was done before there was a page counts at once, for no day in particular.
    this.look(seat, record === undefined);
  }

  greet(seat: Seat): void {
    const member = this.memberOf(seat);
    delete member.sent;
    this.tell(seat, { type: 'firsts', has: [...member.has] });
    this.tellPennants(seat);
  }

  gone(seat: Seat): void {
    this.members.delete(seat.id);
    if (!this.fly.some(({ of }) => of === seat)) return;
    this.fly = this.fly.filter(({ of }) => of !== seat);
    this.showPennants();
  }

  count(seat: Seat): number {
    return this.memberOf(seat).has.size;
  }

  // ---------------------------------------------------------------- what comes

  tick(): void {
    this.ticks++;
    let turn = 0;
    for (const seat of this.room.seats()) {
      this.stand(seat);
      if ((this.ticks + turn++) % KEPT_EVERY !== 0) continue;
      this.look(seat);
      // Somebody may have blocked somebody since, or chosen anew who sees theirs.
      this.tellPennants(seat);
    }
  }

  /** A bite took a piece of bait. */
  baited(seat: Seat, bait: string): void {
    this.memberOf(seat).bait = bait;
  }

  did(seat: Seat, did: FirstDeed): void {
    this.gain(seat, (first) => isDid(first, did));
  }

  /** A fish is landed and has been shown to its player. */
  landed(seat: Seat, fish: CaughtFish, water: Seat['water'], lava: boolean): void {
    const member = this.memberOf(seat);
    const species = this.room.content.fish.find(({ id }) => id === fish.fishId);
    const times = member.row?.fishId === fish.fishId ? member.row.times + 1 : 1;
    member.row = { fishId: fish.fishId, times };
    const { bag } = seat;
    const bait = water?.baited ? (member.bait ?? bag.gear.bait ?? undefined) : undefined;
    delete member.bait;
    if (!species || !water) return;
    const landed = {
      rarity: species.rarity,
      grams: fish.grams,
      clean: fish.clean,
      lava,
      shoal: water.shoal,
      second: fish.second !== undefined,
      weather: water.weather,
      boat: this.boatOf(seat),
      rod: water.rod,
      bait,
      bobber: bag.gear.bobber,
      pets: this.world.pets(seat).along,
      inARow: times,
    };
    this.gain(seat, (first) => isLanded(first, landed));
    if (isPennantWorthy(PENNANT, species.rarity)) this.raise(seat, fish);
  }

  /** What is so about them at this moment. */
  private stand(seat: Seat): void {
    if (!this.world.isOut(seat)) return;
    const player = this.room.player(seat.id);
    const { x, z } = seat.placed;
    let others = 0;
    for (const other of this.room.seats()) {
      if (other === seat || !this.world.isOut(other)) continue;
      if (Math.hypot(other.placed.x - x, other.placed.z - z) <= NEAR) others++;
    }
    const pose = player?.pose.split(':')[0];
    const { stillSince } = seat;
    const now: FirstsNow = {
      ...this.world.sky(),
      place: placeAt(this.room.content.sea, x, z)?.id,
      district: districtAt(this.room.content.sea, x, z)?.id,
      boat: this.boatOf(seat),
      own: seat.aboard?.ownerId === seat.id,
      helm: this.room.isAtHelm(seat),
      pose: pose === '' ? undefined : pose,
      others,
      still: stillSince === undefined ? 0 : (performance.now() - stillSince) / 1000,
    };
    this.gain(seat, (first) => isStood(first, now));
  }

  /** What their save tells. Not between a landing and its reveal: it would tell of the fish. */
  private look(seat: Seat, before = false): void {
    if (seat.water && !before) return;
    const { content } = this.room;
    const kept = this.keptOf(seat);
    this.gain(seat, (first) => isKept(first, content, kept), before);
  }

  private keptOf(seat: Seat): FirstsKept {
    const { quests, bag, visited, bosses } = seat;
    const book = [...seat.book.values()];
    const caught = (what: 'tiny' | 'blessed'): number => book.filter((one) => one[what]).length;
    const { areas, fish, sea } = this.room.content;
    const deeds = this.world.deeds(seat);
    const pages = areas.filter(({ id }) => {
      const page = pageOf(fish, id);
      return page.length > 0 && page.every((one) => seat.book.has(one.id));
    }).length;
    const counts: Record<FirstCount, number> = {
      quests: quests.done.length,
      people: quests.people.size,
      rods: bag.rodIds.length,
      bosses: bosses.filter(({ wins }) => wins > 0).length,
      places: placesFound(sea, visited),
      pets: this.world.pets(seat).won,
      pages,
      tiny: caught('tiny'),
      blessed: caught('blessed'),
      friends: this.world.friends(seat),
    };
    return { deeds, book, visited, people: quests.people, counts };
  }

  private gain(seat: Seat, is: (first: First) => boolean, before = false): void {
    const { has } = this.memberOf(seat);
    const fresh = FIRSTS.filter((first) => !has.has(first.id) && is(first)).map(({ id }) => id);
    if (fresh.length === 0) return;
    const day = before ? LONG_KNOWN : dayOf(this.world.now());
    for (const id of fresh) has.set(id, day);
    const record = writeFirsts(has);
    this.room.write(seat, (store, who) => store.setQuest(who, record));
    this.tell(seat, { type: 'firsts', has: [...has] });
    this.tell(seat, { type: 'got', ids: fresh, ...(before && { before: true as const }) });
    this.world.got(seat);
  }

  private boatOf({ aboard }: Seat): string | undefined {
    return aboard && this.room.fleet.of(aboard.ownerId)?.boat.id;
  }

  // ---------------------------------------------------------------- pennants

  /** One goes up where the bobber lay, in place of the one its player had. */
  private raise(seat: Seat, { fishId, grams }: CaughtFish): void {
    const player = this.room.player(seat.id);
    if (!player || !this.world.isOut(seat)) return;
    const { name, bobberX: x, bobberZ: z } = player;
    this.fly = [
      ...this.fly.filter(({ of }) => of !== seat),
      { id: randomUUID(), of: seat, name, fishId, grams, x, z },
    ].slice(-PENNANT.most);
    this.showPennants();
  }

  /** The clock went on. At dawn and at dusk all of them are taken in. */
  turned(from: number, to: number): void {
    if (this.fly.length === 0 || !takesIn(PENNANT, from, to)) return;
    this.fly = [];
    this.showPennants();
  }

  private showPennants(): void {
    for (const seat of this.room.seats()) this.tellPennants(seat);
  }

  private tellPennants(seat: Seat): void {
    const seen = this.fly.filter(
      ({ of }) => of === seat || (this.room.privacyOf(of).pennants && !this.room.apart(seat, of)),
    );
    const fly = seen.map(({ of: _, ...pennant }) => pennant);
    const member = this.memberOf(seat);
    const sent = fly.map(({ id }) => id).join();
    if (sent === member.sent) return;
    member.sent = sent;
    this.tell(seat, { type: 'pennants', fly });
  }

  // ---------------------------------------------------------------- the rest

  /** Development tools: some of them at once, or a pennant where the player's bobber last lay. */
  choose(seat: Seat | undefined, ids: unknown): void {
    if (!seat || !Array.isArray(ids)) return;
    this.gain(seat, ({ id }) => ids.includes(id));
  }

  private memberOf({ id }: Seat): Member {
    const known = this.members.get(id);
    if (known) return known;
    const fresh: Member = { has: new Map() };
    this.members.set(id, fresh);
    return fresh;
  }

  private tell(seat: Seat, message: FirstsMessage): void {
    this.room.send(seat, ROOM.firsts, message);
  }
}
