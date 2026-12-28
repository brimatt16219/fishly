import type { BiteRules } from './fleetingTypes.ts';
import type { AreaId } from './types.ts';
import type { Note } from './undertowTypes.ts';

/** The first five books of the Lending Rocks, in the order of their shelves. */
export const BOOK_IDS = ['tunes', 'bang', 'fingers', 'window', 'errata'] as const;
export type BookId = (typeof BOOK_IDS)[number];

/** A spot of a room, round the room's own middle. */
interface Spot {
  x: number;
  z: number;
}

export interface LentBook {
  id: BookId;
  title: string;
  /** For a button, which has little room. */
  short: string;
  /** The room that its picture is, and the water in it. */
  room: string;
  habitat: string;
  /** Said as it is lent. */
  lent: string;
}

export interface LendingWords {
  /** At the lectern, to whoever has no book. */
  bare: string;
  /** Another book is out: `{book}`. */
  one: string;
  /** Brought back on the day, or late by `{days}`, and with nothing to bring back. */
  back: string;
  late: string;
  none: string;
}

/**
 * The library on a sea stack (task 5.12): one book at a time is borrowed and laid on the lectern,
 * and one steps into its picture. What each book does to its water is a rule of its own.
 */
export interface LendingRules {
  place: string;
  /** The reading room. */
  room: string;
  area: AreaId;
  books: readonly LentBook[];
  /** Where each book stands, and from how near one takes it down. */
  shelves: Readonly<Record<BookId, Spot>>;
  reach: number;
  lectern: Spot & { reach: number };
  /** Where books are brought back. */
  box: Spot & { reach: number };
  /** In every book somebody has written in the margin, by hand. */
  margin: Spot & { reach: number };
  words: LendingWords;
  /** *Forty Tunes for One Hand*: play back what the pool plays, and its fish come sooner for a while. */
  tunes: {
    stones: readonly (Spot & { note: Note })[];
    reach: number;
    /** Notes in a tune beside the one that asked for it. */
    more: number;
    /** What is left of the wait once it has been answered, and for how many seconds. */
    wait: number;
    lasts: number;
    /** Seconds after which a tune that nobody plays back is forgotten. */
    forgets: number;
    margin: string;
    words: Readonly<Record<'asks' | 'wrong' | 'answers' | 'over', string>>;
  };
  /**
   * *A Short History of Bang*: a flash, and so many seconds later a bang. Whoever says how many
   * fills their own pool, and a full one has their next catch surely wear the coat of the place.
   */
  bang: {
    /** Seconds from one flash to the next, and the most from a flash to its bang. The least is one. */
    every: number;
    most: number;
    /** One stone for each number, the first for one. */
    stones: readonly Spot[];
    reach: number;
    /** Points until it is full, for a fish, and for a strike that was counted right. */
    full: number;
    fish: number;
    right: number;
    coat: string;
    /** Lamps round the pool that show how full it is. */
    beads: number;
    margin: string;
    words: Readonly<
      Record<'flash' | 'bang' | 'right' | 'wrong' | 'full' | 'worn' | 'early' | 'said', string>
    >;
  };
  /** *Mind Your Fingers*: a fish outside the bar takes pieces out of it. */
  fingers: { bites: BiteRules; margin: string };
  /** *Read by a Window*: there are fish only where the light lies, which goes round over the page. */
  light: {
    /** Hours of the clock for once round, which a day has a whole number of. */
    round: number;
    /** The middle of its way, how far to either side it goes, and half of what it covers. */
    middle: Spot;
    wide: number;
    deep: number;
    half: Spot;
    wait: number;
    margin: string;
    dark: string;
  };
  /** *Errata*: rings rise where no fish is. It is as far on the other side of the middle. */
  errata: {
    /** Hours of the clock that they rise in one place, and for how many more that place still counts. */
    every: number;
    grace: number;
    middle: Spot;
    /** Round the middle, one after another. */
    spots: readonly Spot[];
    reach: number;
    /** What is left of the wait there. */
    wait: number;
    margin: string;
    /** Said of a bobber that lies where the fish is, and of one among the rings. */
    found: string;
    fib: string;
  };
}
