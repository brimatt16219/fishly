import type { Content } from '@fishly/content/secret';
import { ROOM, type RodMessage } from '@fishly/shared';
import type { SavedFish } from '../db/PlayerStore.ts';
import type { Around } from './around.ts';
import type { Seat } from './IslandRoom.ts';
import type { RodWorks } from './RodWorks.ts';

/** The heaviest that such a rod takes, in grams. */
export const SHOT_GRAMS = 2_500;

/**
 * Whether a fish out of the bag may be fired: a small, plain one. Never a favourite, nor one that
 * is rare or rarer, one of a kind, Shiny, Blessed, in a coat or of another size than its kind, and
 * never one that somebody has asked its player for.
 */
export function isShot(
  content: Pick<Content, 'fish' | 'rarities' | 'once'>,
  fish: Pick<SavedFish, 'fishId' | 'grams' | 'favourite' | 'shiny' | 'blessed' | 'coat' | 'size'>,
  wanted: readonly string[],
): boolean {
  const species = content.fish.find(({ id }) => id === fish.fishId);
  const rank = (id: string): number => content.rarities.findIndex((rarity) => rarity.id === id);
  if (!species || rank(species.rarity) < 0 || rank(species.rarity) >= rank('rare')) return false;
  if (content.once.fish.some((one) => one.fish === fish.fishId)) return false;
  if (fish.favourite || fish.shiny || fish.blessed || fish.coat || fish.size !== 'normal')
    return false;
  return fish.grams <= SHOT_GRAMS && !wanted.includes(fish.fishId);
}

/**
 * The rod that fires small fish at the big one (task 5.137). They are chosen as the line goes out,
 * the cheapest first, and the page is told which. What the replay says was fired is gone, whether
 * the big one was landed or not.
 */
export class Shots {
  /** What lies ready for each player's next fight, by item id. */
  private readonly ready = new Map<string, string[]>();
  private readonly room: Around;
  private readonly works: RodWorks;

  constructor(room: Around, works: RodWorks) {
    this.room = room;
    this.works = works;
  }

  gone(seat: Seat): void {
    this.ready.delete(seat.id);
  }

  /** Loads up to so many, and says how many there are. */
  load(seat: Seat, most: number): number {
    const chosen = this.fit(seat).slice(0, most);
    this.ready.set(
      seat.id,
      chosen.map(({ id }) => id),
    );
    this.tell(seat, { type: 'loaded', fish: chosen.map(({ fishId }) => fishId) });
    return chosen.length;
  }

  /** So many of them were fired in the fight that is over. */
  fired(seat: Seat, count: number): void {
    const ready = this.ready.get(seat.id) ?? [];
    this.ready.delete(seat.id);
    // One that was sold or marked since then is spared, and the next takes its place.
    const fit = this.fit(seat);
    const all = [
      ...ready.flatMap((id) => fit.find((fish) => fish.id === id) ?? []),
      ...fit.filter(({ id }) => !ready.includes(id)),
    ].slice(0, count);
    if (all.length === 0) return;
    this.works.spend(
      seat,
      seat.host.working.id,
      all.map(({ id }) => id),
    );
    this.tell(seat, { type: 'fired', fish: all.map(({ fishId }) => fishId) });
  }

  /** What of the bag may be fired, the cheapest first. */
  private fit(seat: Seat): SavedFish[] {
    const { content } = this.room;
    const price = (id: string): number =>
      content.fish.find((one) => one.id === id)?.pricePerKg ?? 0;
    return seat.bag.carried
      .filter((fish) => isShot(content, fish, seat.quests.wanted))
      .sort((a, b) => a.grams * price(a.fishId) - b.grams * price(b.fishId));
  }

  private tell(seat: Seat, message: RodMessage): void {
    this.room.send(seat, ROOM.rods, message);
  }
}
