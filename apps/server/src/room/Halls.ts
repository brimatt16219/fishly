import { randomUUID } from 'node:crypto';
import type { Floor, OwnerView } from '@fishly/shared';
import type { Hall } from './Hall.ts';

/** A hall someone is in, and whose it is. */
export interface Inside {
  hall: Hall;
  /** The owner's saved player, when there is one. */
  playerId?: string;
  owner: string;
  about: OwnerView;
}

/** Where somebody indoors is: in a hall, or down in the altar's grotto, the Low Hold or the Bellows, each of which is one for all. */
export type Indoors = Inside | 'grotto' | 'hold' | 'bellows';

/** Whether that floor is a part of the sea's own map, with water to fish. */
export const onSeaMap = (indoors: Indoors | undefined): boolean =>
  indoors === 'hold' || indoors === 'bellows';

export const hallIn = (indoors: Indoors | undefined): Inside | undefined =>
  typeof indoors === 'string' ? undefined : indoors;

/** What the room and `insideOf` call the floor somebody is on. */
export const floorOf = (indoors: Indoors | undefined): Floor | undefined =>
  typeof indoors === 'string' ? indoors : indoors && 'hall';

/** Whether two are on one floor: the same hall, both at the altar, both in the hold, or both out of doors. */
export const sameIndoors = (a: Indoors | undefined, b: Indoors | undefined): boolean =>
  typeof a === 'string' || typeof b === 'string' ? a === b : a?.hall === b?.hall;

/**
 * The halls visitors ask this room for. A page knows a hall only by a
 * reference made up here, never by its owner's id in the database. The hall
 * of an owner who is not in the room is loaded as it was saved, and kept
 * while anyone is inside, so that visitors in one hall see each other.
 */
export class Halls {
  private readonly refs = new Map<string, string>();
  private readonly owners = new Map<string, string>();
  private readonly loaded = new Map<string, Inside>();

  refOf(playerId: string): string {
    const known = this.refs.get(playerId);
    if (known) return known;
    const ref = randomUUID();
    this.refs.set(playerId, ref);
    this.owners.set(ref, playerId);
    return ref;
  }

  ownerOf(ref: string): string | undefined {
    return this.owners.get(ref);
  }

  /** The hall of an owner who is away, if somebody is in it. */
  of(playerId: string): Inside | undefined {
    return this.loaded.get(playerId);
  }

  keep(playerId: string, inside: Inside): void {
    this.loaded.set(playerId, inside);
  }

  /** Lets go of every hall that nobody is in now. */
  tidy(occupied: ReadonlySet<Hall>): void {
    for (const [playerId, { hall }] of this.loaded) {
      if (!occupied.has(hall)) this.loaded.delete(playerId);
    }
  }
}
