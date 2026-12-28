import { type ActId, type BookId, INSIDE_ROOMS, inRoom, LENDING } from '@fishly/content';

/** What the page of the Lending Rocks works out without a picture. */
interface Spot {
  x: number;
  z: number;
}

const { tunes, bang } = LENDING;

/** Where a quest that asks for a tune played back, or a strike counted, leads. */
export function bookSpot(act: ActId): (Spot & { reach: number }) | undefined {
  const lead = (book: BookId, at: Spot | undefined, reach: number) => {
    const room = LENDING.books.find(({ id }) => id === book)?.room;
    if (!room || !at) return undefined;
    const { x, z } = inRoom(room, at.x, at.z);
    return { x, z, reach };
  };
  if (act === 'answer') return lead('tunes', tunes.stones[1], tunes.reach);
  if (act === 'count') return lead('bang', bang.stones[2], bang.reach);
  return undefined;
}

/** A book, by the room that somebody stands in. */
export const bookAt = ({ x, z }: Spot): BookId | undefined => {
  const at = INSIDE_ROOMS.find(({ sea }) => Math.hypot(sea.x - x, sea.z - z) <= sea.radius);
  return LENDING.books.find(({ room }) => room === at?.room.id)?.id;
};

export const lateBy = (days: number): string => (days === 1 ? 'one day' : `${days} days`);
export const inSeconds = (gap: number): string => (gap === 1 ? 'one second' : `${gap} seconds`);

/** A frame that took longer than this was a standstill: nobody saw or heard what lay in it. */
const STANDSTILL = 0.5;
/** The most of a frame that counts for what is played one after another. */
const MOST = 0.2;

export type StrikeStep = 'flash' | 'bang' | undefined;

/**
 * A strike as the page plays it: a flash, so many seconds, and a bang. If the page stood still in
 * between, nobody could have counted it right, so the same strike is shown again from its flash.
 */
export class StrikeClock {
  private strike: { id: number; gap: number; since: number; hasFlashed: boolean } | undefined;
  /** The last strike whose bang was heard, which is the one a number is given for. */
  heard: number | undefined;

  begin(id: number, gap: number): void {
    this.strike = { id, gap, since: 0, hasFlashed: false };
  }

  clear(): void {
    this.strike = undefined;
    this.heard = undefined;
  }

  get isWaiting(): boolean {
    return this.strike !== undefined;
  }

  step(delta: number): StrikeStep {
    const { strike } = this;
    if (!strike) return undefined;
    if (strike.hasFlashed && delta > STANDSTILL) strike.hasFlashed = false;
    if (!strike.hasFlashed) {
      strike.hasFlashed = true;
      strike.since = 0;
      return 'flash';
    }
    strike.since += delta;
    if (strike.since < strike.gap) return undefined;
    this.heard = strike.id;
    this.strike = undefined;
    return 'bang';
  }
}

/** Time for what is played one after another: a page that stood still goes on where it was, and leaves out nothing. */
export const played = (delta: number): number => Math.min(delta, MOST);
