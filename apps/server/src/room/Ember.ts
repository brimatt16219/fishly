import type { BedFlower } from '@fishly/content';
import type { Content } from '@fishly/content/secret';
import {
  type BedView,
  bedWater,
  blow,
  type EmberMessage,
  type EmberProblem,
  type EmberRequest,
  fliesFrom,
  flowerFor,
  isSpecial,
  kilnPrice,
  kiteSpot,
  kiteWater,
  type Planted,
  readEmberRequest,
  untilFlower,
} from '@fishly/shared';
import type { SeatKey } from '../db/moving.ts';
import type { PlayerStore, SavedFish } from '../db/PlayerStore.ts';
import type { Price } from './Bag.ts';
import type { Seat } from './IslandRoom.ts';

/** One player's bed at Cinderbloom Beds, as the room keeps it while they play. */
export class Bed {
  private readonly content: Pick<Content, 'beds' | 'fish'>;
  private planted: Planted | null;

  constructor(content: Pick<Content, 'beds' | 'fish'>, saved?: Planted | null) {
    this.content = content;
    this.planted = saved ?? null;
  }

  get in(): Planted | null {
    return this.planted;
  }

  /** What the scale in it grows into. One of a fish no longer in the game grows into the first flower. */
  private get flower(): BedFlower | undefined {
    const { beds, fish } = this.content;
    if (!this.planted) return undefined;
    const species = fish.find(({ id }) => id === this.planted?.fishId);
    return flowerFor(beds, species?.rarity) ?? beds.flowers[0];
  }

  /** The flower that is out now, if one is. */
  flowering(now: number): BedFlower | undefined {
    const { flower, planted } = this;
    return flower && planted && untilFlower(flower, planted.at, now) === 0 ? flower : undefined;
  }

  plant(fishId: string, now: number): Planted {
    this.planted = { fishId, at: now };
    return this.planted;
  }

  /** Empties it, and gives what was in it. */
  clear(): Planted | null {
    const { planted } = this;
    this.planted = null;
    return planted;
  }

  view(now: number): BedView | null {
    const { flower, planted } = this;
    if (!flower || !planted) return null;
    const left = Math.round(untilFlower(flower, planted.at, now));
    return { fishId: planted.fishId, flower: flower.id, left };
  }

  /** Development tools: lets so many hours go by. */
  wait(hours: number): Planted | null {
    if (this.planted) {
      this.planted = { ...this.planted, at: this.planted.at - hours * 3_600_000 };
    }
    return this.planted;
  }
}

/** What the places of the Ember Isles need of the room they are in. */
export interface EmberRoom {
  content(): Content;
  stands(seat: Seat, spot: { x: number; z: number }, reach: number): boolean;
  isTrading(seat: Seat): boolean;
  send(seat: Seat, message: EmberMessage): void;
  write(seat: Seat, run: (store: PlayerStore, who: SeatKey) => Promise<void>): void;
  deed<P extends Price>(
    seat: Seat,
    deed: {
      check: () => { ok: true; price: P } | { ok: false; why: string };
      run: (store: PlayerStore, who: SeatKey, price: P) => Promise<void>;
      done: (price: P) => void;
      refused: (why: string) => void;
    },
  ): void;
  /** A bobber is new in the bag: it goes on the line, and the page is sent the bag. */
  wear(seat: Seat, bobberId: string): void;
  sendBag(seat: Seat): void;
}

/** How much farther than its page thinks a player may be from the kiln or the bed, in metres. */
const SLACK = 0.5;

/**
 * The kiln of Glasswrack, the beds of Cinderbloom and the kite of Kitehook
 * Bluff, as far as the room decides them. What a player may do is asked again
 * here, whatever their page showed.
 */
export class Ember {
  private readonly room: EmberRoom;

  constructor(room: EmberRoom) {
    this.room = room;
  }

  receive(seat: Seat, raw: unknown): void {
    const request = readEmberRequest(raw);
    if (!request) return;
    // What lies in a trade stays as it is until that is over.
    if (this.room.isTrading(seat)) {
      this.refuse(seat, 'trading');
      return;
    }
    if (request.type === 'blow') {
      this.blow(seat, request);
      return;
    }
    const problem = request.type === 'plant' ? this.plant(seat, request.fish) : this.dig(seat);
    if (problem) this.refuse(seat, problem);
    this.tell(seat);
  }

  /** What is in a player's bed, for their page. */
  tell(seat: Seat): void {
    this.room.send(seat, { type: 'bed', bed: seat.bed.view(Date.now()) });
  }

  /** Where a line goes that is cast from the top of the bluff: up on a kite, always as far out. */
  lands(x: number, z: number, facing: number): { x: number; z: number } | undefined {
    const { kite } = this.room.content();
    return fliesFrom(kite, x, z) ? kiteSpot(kite, x, z, facing) : undefined;
  }

  /** The water of a cast, by how high its bait hangs, and by the caster's own flower. */
  water<W extends { area: Parameters<typeof kiteWater>[1]['area']; habitat: string }>(
    seat: Seat | undefined,
    water: W,
    from: { x: number; z: number },
    power: number,
  ): (W & { lone?: true }) | undefined {
    const { kite, beds } = this.room.content();
    if (water.area === kite.area && water.habitat === kite.habitat) {
      return fliesFrom(kite, from.x, from.z) ? kiteWater(kite, water, power) : undefined;
    }
    const flowering = seat?.bed.flowering(Date.now());
    const here = bedWater(beds, water, flowering);
    // The one visitor comes alone, whatever the rod would bring up beside it.
    return here === water ? water : { ...here, lone: true };
  }

  /** What others are shown of a cast on a kite: how much string is out, and whose kite it is (`PlayerState.kite`). */
  kiteShown(seat: Seat | undefined, out: number | undefined): number {
    if (out === undefined) return 0;
    const own = seat?.quests.done.includes(this.room.content().kite.own) === true;
    return 1 + Math.round(Math.min(1, Math.max(0, out)) * 100) + (own ? 101 : 0);
  }

  /** Development tools: lets so many hours go by in a bed. */
  wait(seat: Seat, hours: number): void {
    const planted = seat.bed.wait(hours);
    if (planted) this.room.write(seat, (store, who) => store.replant(who, planted));
    this.tell(seat);
  }

  /** A fish landed from this water was the visitor of the player's flower: the bed is free, and this was in it. */
  visited(seat: Seat, water: { area: string; habitat: string } | undefined): Planted | undefined {
    const { beds } = this.room.content();
    if (!water || water.area !== beds.area) return undefined;
    if (!beds.flowers.some(({ habitat }) => habitat === water.habitat)) return undefined;
    return seat.bed.clear() ?? undefined;
  }

  private refuse(seat: Seat, problem: EmberProblem): void {
    this.room.send(seat, { type: 'refused', problem });
  }

  // ------------------------------------------------------------ the kiln

  private blow(seat: Seat, load: Extract<EmberRequest, { type: 'blow' }>): void {
    const { room } = this;
    const { bag } = seat;
    /** What comes out, worked out when the turn comes. */
    let bobberId = '';
    room.deed(seat, {
      check: () => {
        const { kiln, fish, bobbers } = room.content();
        const no = (why: EmberProblem) => ({ ok: false, why }) as const;
        if (room.isTrading(seat)) return no('trading');
        if (!seat.host.idle) return no('busy');
        if (!room.stands(seat, kiln.spot, kiln.spot.reach + SLACK)) return no('away');
        const held: SavedFish | undefined = bag.fishOf(load.fish);
        const species = fish.find(({ id }) => id === held?.fishId);
        if (!held || !species) return no('fish');
        if (held.favourite || isSpecial(held)) return no('kept');
        const { partId, baitId } = load;
        if (bag.pouch.count(partId) < 1 || bag.baitCount(baitId) < 1) return no('stuff');
        const made = blow({ kiln, bobbers }, { fish: species, partId, baitId });
        if (!made) return no('stuff');
        if (bag.ownsMade('bobber', made.id)) return no('owned');
        const coins = kilnPrice(kiln, seat.quests.done);
        if (bag.coins < coins) return no('coins');
        bobberId = made.id;
        const price: Price = {
          coins,
          stock: { [partId]: 1 },
          fish: [held],
          bait: { id: baitId, count: 1 },
        };
        return { ok: true, price };
      },
      run: (store, who, price) => store.blow(who, { ...load, bobberId, coins: price.coins ?? 0 }),
      done: () => {
        bag.made('bobber', bobberId, 1);
        room.wear(seat, bobberId);
        room.send(seat, { type: 'blown', bobberId });
      },
      refused: (why) => {
        this.refuse(seat, why as EmberProblem);
        room.sendBag(seat);
      },
    });
  }

  // ------------------------------------------------------------ the bed

  /** Why nobody can see to their bed now. */
  private barred(seat: Seat): EmberProblem | undefined {
    const { beds } = this.room.content();
    if (!this.room.stands(seat, beds.spot, beds.spot.reach + SLACK)) return 'away';
    if (!seat.host.idle) return 'busy';
    return seat.quests.done.includes(beds.quest) ? undefined : 'shut';
  }

  private plant(seat: Seat, itemId: string): EmberProblem | undefined {
    const barred = this.barred(seat);
    if (barred) return barred;
    if (seat.bed.in) return 'full';
    const { fish, beds } = this.room.content();
    // Its scale was loose: the fish stays where it is, a favourite as well.
    const held = seat.bag.fishOf(itemId);
    const species = fish.find(({ id }) => id === held?.fishId);
    if (!species || !flowerFor(beds, species.rarity)) return 'fish';
    const planted = seat.bed.plant(species.id, Date.now());
    this.room.write(seat, (store, who) => store.plant(who, planted));
    return undefined;
  }

  private dig(seat: Seat): EmberProblem | undefined {
    const barred = this.barred(seat);
    if (barred) return barred;
    const gone = seat.bed.clear();
    if (!gone) return 'empty';
    this.room.write(seat, (store, who) => store.clearBed(who));
    return undefined;
  }
}
