import type { Content } from '@fishly/content/secret';
import { type CaughtFish, type LandedIn, ROOM, type RodMessage, turned } from '@fishly/shared';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { RodWorks } from './RodWorks.ts';

/** Seconds after a catch of their own for which somebody still counts as fishing there. */
const FISHES_FOR = 120;
/** Seconds after one gift before the next may be theirs, however many hand them round. */
export const GIFT_REST = 120;

type Landed = Pick<CaughtFish, 'fishId' | 'grams' | 'size'>;

/**
 * Whether a fish may be copied at all: an ordinary one, out of an ordinary cast. Never what there
 * is one of, what came back or was called up, an animal of the sea, a second fish or a wonder.
 */
export function isCopyable(
  content: Pick<Content, 'fish' | 'rarities' | 'once'>,
  fish: CaughtFish,
  rarest: string,
): boolean {
  const species = content.fish.find(({ id }) => id === fish.fishId);
  const rank = (id: string | undefined): number =>
    content.rarities.findIndex((rarity) => rarity.id === id);
  if (!species || rank(species.rarity) < 0 || rank(species.rarity) > rank(rarest)) return false;
  if (content.once.fish.some((one) => one.fish === fish.fishId)) return false;
  return !fish.isNew && fish.letGo === undefined && fish.said === undefined && !fish.back;
}

/**
 * The rod that copies (task 5.136): after so many catches of its own it takes the next fish that
 * somebody near lands in the same water, and they lose nothing. The copy is a plain fish in the
 * bag and nothing else: no XP, not in the book, no record, no errand, no point for a guild. Since
 * it is never landed it cannot be copied in its turn.
 */
export class Copies {
  /** Where each last landed a fish of their own, and when. */
  private readonly fished = new Map<string, { water: string; at: number }>();

  /** When each was last given one. */
  private readonly given = new Map<string, number>();

  private readonly room: Around;
  private readonly works: RodWorks;
  private readonly now: () => number;
  private readonly keep: (seat: Seat, fish: Landed) => void;

  constructor(
    room: Around,
    works: RodWorks,
    now: () => number,
    keep: (seat: Seat, fish: Landed) => void,
  ) {
    this.room = room;
    this.works = works;
    this.now = now;
    this.keep = keep;
  }

  gone(seat: Seat): void {
    this.fished.delete(seat.id);
    this.given.delete(seat.id);
  }

  /** Somebody has landed a fish, and it is in their book by now. */
  landed(by: Seat, fish: CaughtFish, water: LandedIn): void {
    const here = `${water.area} ${water.habitat}`;
    this.fished.set(by.id, { water: here, at: this.now() });
    if (by.inside) return;
    this.gives(by, fish, here);
    // Nobody's record, and nothing that an errand has asked its catcher for.
    if ((by.book.get(fish.fishId)?.heaviestGrams ?? 0) <= fish.grams) return;
    if (by.quests.wanted.includes(fish.fishId)) return;
    for (const seat of this.room.seats()) if (seat !== by) this.offer(seat, by, fish, here);
  }

  /**
   * The rod that hands round (task 5.137): once it is full, its player's next ordinary fish is for
   * everybody who fishes there, the nearest first. It is theirs as a copy is, by the same rules.
   */
  private gives(by: Seat, fish: CaughtFish, water: string): void {
    const { id: rodId, gives } = by.host.working;
    const gifts = gives?.gifts;
    if (!gifts || this.works.of(by.id, rodId).turns < gifts.every) return;
    if (!isCopyable(this.room.content, fish, gifts.rarest)) return;
    const away = ({ placed }: Seat): number =>
      Math.hypot(placed.x - by.placed.x, placed.z - by.placed.z);
    const near = [...this.room.seats()]
      .filter((seat) => {
        if (seat === by || seat.inside || away(seat) > gifts.radius) return false;
        if (this.now() - (this.given.get(seat.id) ?? Number.NEGATIVE_INFINITY) < GIFT_REST) {
          return false;
        }
        return !this.room.apart(seat, by) && this.takes(seat, fish, water);
      })
      .sort((a, b) => away(a) - away(b))
      .slice(0, gifts.most);
    // It waits for company for as long as it takes.
    if (near.length === 0) return;
    this.works.keep(by.id, rodId, turned(this.works.of(by.id, rodId)));
    by.host.showKept();
    const { fishId, grams, size } = fish;
    for (const seat of near) {
      this.given.set(seat.id, this.now());
      this.keep(seat, { fishId, grams, size });
      const message: RodMessage = { type: 'gifted', from: by.id, fishId, grams };
      this.room.send(seat, ROOM.rods, message);
    }
    const message: RodMessage = { type: 'gave', to: near.length, fishId };
    this.room.send(by, ROOM.rods, message);
    this.works.showMoment(by.id, 'gift', near.length, true);
  }

  /** Whether a fish that somebody else landed in a water may go into a bag: only what their own line would have held. */
  private takes(seat: Seat, fish: CaughtFish, water: string): boolean {
    const own = this.fished.get(seat.id);
    if (own?.water !== water || this.now() - own.at > FISHES_FOR) return false;
    if (this.room.isTrading(seat)) return false;
    if (fish.grams > seat.host.working.stats.strength * 1000 || seat.bag.full) return false;
    return !seat.quests.wanted.includes(fish.fishId);
  }

  private offer(seat: Seat, by: Seat, fish: CaughtFish, water: string): void {
    const { id: rodId, gives } = seat.host.working;
    const copies = gives?.copies;
    if (!copies || seat.inside || this.room.apart(seat, by)) return;
    if (this.works.of(seat.id, rodId).turns < copies.every) return;
    const { x, z } = by.placed;
    if (Math.hypot(seat.placed.x - x, seat.placed.z - z) > copies.radius) return;
    // Only for whoever fishes there as well, and only what their own line would have held.
    if (!this.takes(seat, fish, water)) return;
    if (!isCopyable(this.room.content, fish, copies.rarest)) return;
    this.works.keep(seat.id, rodId, turned(this.works.of(seat.id, rodId)));
    seat.host.showKept();
    const { fishId, grams, size } = fish;
    this.keep(seat, { fishId, grams, size });
    const message: RodMessage = { type: 'copied', from: by.id, fishId, grams };
    this.room.send(seat, ROOM.rods, message);
    this.works.showMoment(seat.id, 'copy');
  }
}
